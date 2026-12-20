import { useCallback, useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms?: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt: () => Promise<void>;
}

export interface UsePwaInstallReturn {
  /** Verdadero si el navegador disparó beforeinstallprompt (Android Chrome/Edge, escritorio). */
  canPromptInstall: boolean;
  /** Verdadero si se detecta Safari en iOS/iPadOS donde no existe beforeinstallprompt. */
  isIosSafari: boolean;
  /** Verdadero si la app ya corre instalada en modo standalone. */
  isStandalone: boolean;
  /** Resultado de la última interacción de instalación nativa. */
  installOutcome: 'idle' | 'accepted' | 'dismissed';
  /** Dispara el diálogo nativo de instalación cuando está disponible. */
  promptInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
}

export function detectStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  const mediaStandalone =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone)').matches;
  const navWithStandalone = navigator as Navigator & { standalone?: boolean };
  return Boolean(mediaStandalone || navWithStandalone.standalone);
}

export function detectIosSafari(userAgent?: string): boolean {
  const ua = userAgent ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
  const isIosDevice = /iPhone|iPad|iPod/i.test(ua);
  const isSafariEngine = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
  return isIosDevice && isSafariEngine;
}

/**
 * Hook de instalación PWA compatible con Android/Chromium (beforeinstallprompt)
 * y detección limpia de Safari en iOS para mostrar instrucciones manuales.
 */
export function usePwaInstall(): UsePwaInstallReturn {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(() => detectStandaloneMode());
  const [isIosSafari] = useState<boolean>(() => detectIosSafari());
  const [installOutcome, setInstallOutcome] = useState<'idle' | 'accepted' | 'dismissed'>('idle');

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
      setInstallOutcome('accepted');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const promptInstall = useCallback(async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    if (!deferredPrompt) {
      return 'unavailable';
    }
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      setInstallOutcome(choice.outcome);
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(null);
      }
      return choice.outcome;
    } catch {
      return 'unavailable';
    }
  }, [deferredPrompt]);

  return {
    canPromptInstall: deferredPrompt !== null && !isStandalone,
    isIosSafari: isIosSafari && !isStandalone,
    isStandalone,
    installOutcome,
    promptInstall,
  };
}
