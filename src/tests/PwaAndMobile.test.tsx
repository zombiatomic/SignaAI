import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import manifestRaw from '../../public/manifest.webmanifest?raw';
import swSource from '../../public/sw.js?raw';
import vercelConfig from '../../vercel.json';
import { PwaInstallButton } from '@/components/pwa/PwaInstallButton';
import { useCameraController } from '@/hooks/useCameraController';
import { detectIosSafari, type BeforeInstallPromptEvent } from '@/hooks/usePwaInstall';
import { registerSignaServiceWorker } from '@/services/pwa';

/**
 * PRUEBAS AUTOMATIZADAS DE PWA, INSTALACIÓN Y COMPORTAMIENTO MÓVIL (PROMPT 14).
 *
 * NOTA METODOLÓGICA:
 * Estas pruebas verifican manifiesto, configuración de Vercel, manejo de eventos
 * `beforeinstallprompt`, guía iOS Safari, registro seguro de Service Worker y ciclo
 * de vida de cámara móvil mediante mocks en jsdom. NO sustituyen las comprobaciones
 * en teléfonos físicos Android e iOS sobre HTTPS.
 */

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('PROMPT 14 – Manifiesto PWA, Service Worker y configuración Vercel', () => {
  it('declara manifest.webmanifest válido para Android e iOS con iconos PNG 192 y 512 y modo standalone', () => {
    const manifest = JSON.parse(manifestRaw) as {
      display: string;
      start_url: string;
      lang: string;
      icons: Array<{ src: string; sizes: string; type: string; purpose?: string }>;
    };

    expect(manifest.display).toBe('standalone');
    expect(manifest.start_url).toBe('/');
    expect(manifest.lang).toBe('es-EC');

    expect(
      manifest.icons.some(
        (icon) =>
          icon.src === '/icons/icon-192.png' &&
          icon.sizes === '192x192' &&
          icon.type === 'image/png',
      ),
    ).toBe(true);
    expect(
      manifest.icons.some(
        (icon) =>
          icon.src === '/icons/icon-512.png' &&
          icon.sizes === '512x512' &&
          icon.type === 'image/png',
      ),
    ).toBe(true);
    expect(
      manifest.icons.some(
        (icon) =>
          icon.src === '/icons/icon-512-maskable.png' &&
          icon.sizes === '512x512' &&
          icon.purpose === 'maskable',
      ),
    ).toBe(true);

    expect(swSource).toContain("const CACHE_VERSION = 'signa-ai-shell-v1'");
    expect(swSource).toContain("request.headers.has('authorization')");
    expect(swSource).toContain('url.origin !== self.location.origin');
  });

  it('configura vercel.json para Vite, rutas SPA, activos MediaPipe y bloqueo de micrófono', () => {
    const vercel = vercelConfig as {
      framework: string;
      buildCommand: string;
      outputDirectory: string;
      rewrites: Array<{ source: string; destination: string }>;
      headers: Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
    };

    expect(vercel.framework).toBe('vite');
    expect(vercel.buildCommand).toBe('npm run build');
    expect(vercel.outputDirectory).toBe('dist');
    expect(vercel.rewrites[0]?.destination).toBe('/index.html');
    expect(vercel.rewrites[0]?.source).toContain('mediapipe');
    expect(vercel.rewrites[0]?.source).toContain('manifest');

    const wasmHeader = vercel.headers.find((h) => h.source.includes('wasm'));
    expect(wasmHeader?.headers.some((h) => h.value === 'application/wasm')).toBe(true);

    const taskHeader = vercel.headers.find((h) => h.source.includes('task'));
    expect(taskHeader?.headers.some((h) => h.value === 'application/octet-stream')).toBe(true);

    const globalHeaders = vercel.headers.find((h) => h.source === '/(.*)');
    expect(
      globalHeaders?.headers.some(
        (h) => h.key === 'Permissions-Policy' && h.value.includes('microphone=()'),
      ),
    ).toBe(true);
  });
});

describe('PROMPT 14 – Botón de instalación PWA (Android/Chromium e iOS Safari)', () => {
  it('muestra el botón Instalar app ante beforeinstallprompt y dispara prompt() al pulsar', async () => {
    const user = userEvent.setup();
    render(<PwaInstallButton />);

    // Sin evento ni iOS Safari, permanece oculto
    expect(screen.queryByRole('button', { name: /Instalar/i })).not.toBeInTheDocument();

    const promptMock = vi.fn().mockResolvedValue(undefined);
    const installEvent = new Event('beforeinstallprompt') as BeforeInstallPromptEvent;
    Object.defineProperty(installEvent, 'prompt', { value: promptMock });
    Object.defineProperty(installEvent, 'userChoice', {
      value: Promise.resolve({ outcome: 'accepted', platform: 'web' }),
    });

    act(() => {
      window.dispatchEvent(installEvent);
    });

    const installBtn = screen.getByRole('button', {
      name: /Instalar Signa AI en tu dispositivo/i,
    });
    expect(installBtn).toBeInTheDocument();

    await user.click(installBtn);
    expect(promptMock).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: /Instalar/i })).not.toBeInTheDocument();
  });

  it('detecta iOS Safari y abre instrucciones accesibles para instalar en pantalla de inicio', async () => {
    expect(
      detectIosSafari(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
      ),
    ).toBe(true);
    expect(
      detectIosSafari(
        'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
      ),
    ).toBe(false);

    Object.defineProperty(navigator, 'userAgent', {
      configurable: true,
      value:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
    });

    const user = userEvent.setup();
    render(<PwaInstallButton />);

    await user.click(screen.getByRole('button', { name: /Cómo instalar Signa AI en iOS/i }));
    expect(
      screen.getByRole('dialog', { name: /Instalar Signa AI en iPhone o iPad/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Añadir a pantalla de inicio/i)).toBeInTheDocument();
  });

  it('registra /sw.js de forma segura cuando serviceWorker está disponible', async () => {
    const registerMock = vi.fn().mockResolvedValue({ scope: '/' });
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: { register: registerMock },
    });

    const reg = await registerSignaServiceWorker();
    expect(registerMock).toHaveBeenCalledWith('/sw.js', { scope: '/' });
    expect(reg).toEqual({ scope: '/' });
  });
});

describe('PROMPT 14 – Prioridad de cámara frontal móvil, respaldo OverconstrainedError y pagehide', () => {
  it('prioriza cámara frontal, realiza respaldo si OverconstrainedError, permite cambiar cámara y libera pistas en pagehide', async () => {
    const makeStream = () => {
      const track = {
        kind: 'video',
        readyState: 'live',
        onended: null as (() => void) | null,
        stop: vi.fn(),
      } as unknown as MediaStreamTrack;
      return {
        track,
        stream: {
          getTracks: () => [track],
          getVideoTracks: () => [track],
          getAudioTracks: () => [],
          removeTrack: vi.fn(),
        } as unknown as MediaStream,
      };
    };

    const first = makeStream();
    const rear = makeStream();
    const overconstrained = new Error('Overconstrained');
    overconstrained.name = 'OverconstrainedError';

    const getUserMedia = vi
      .fn()
      .mockRejectedValueOnce(overconstrained)
      .mockResolvedValueOnce(first.stream)
      .mockResolvedValueOnce(rear.stream);

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia,
        enumerateDevices: vi
          .fn()
          .mockResolvedValue([{ kind: 'videoinput' }, { kind: 'videoinput' }]),
      },
    });

    const { result } = renderHook(() => useCameraController({ isPrivacyAccepted: true }));

    // 1. Intenta frontal ('user'), cae a respaldo { video: true, audio: false } ante OverconstrainedError
    await act(async () => {
      const ok = await result.current.startCamera();
      expect(ok).toBe(true);
    });
    expect(getUserMedia).toHaveBeenNthCalledWith(1, {
      video: { facingMode: { ideal: 'user' } },
      audio: false,
    });
    expect(getUserMedia).toHaveBeenNthCalledWith(2, { video: true, audio: false });
    expect(result.current.canSwitchCamera).toBe(true);

    // 2. Cambiar a cámara trasera
    await act(async () => {
      const switched = await result.current.switchCamera();
      expect(switched).toBe(true);
    });
    expect(getUserMedia).toHaveBeenNthCalledWith(3, {
      video: { facingMode: { ideal: 'environment' } },
      audio: false,
    });
    expect(first.track.stop).toHaveBeenCalledTimes(1);

    // 3. Evento pagehide libera inmediatamente las pistas activas
    act(() => {
      window.dispatchEvent(new Event('pagehide'));
    });
    expect(rear.track.stop).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe('idle');
  });
});
