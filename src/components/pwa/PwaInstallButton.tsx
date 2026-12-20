import { useState } from 'react';
import { Download, Share, Smartphone } from 'lucide-react';
import { Button, Modal } from '@/components/ui';
import { usePwaInstall } from '@/hooks/usePwaInstall';

export interface PwaInstallButtonProps {
  /** Ocupa todo el ancho cuando se renderiza dentro del menú móvil. */
  fullWidth?: boolean;
  onActionComplete?: () => void;
}

/**
 * Botón de instalación PWA discreto y accesible:
 * - En Android/Chromium (cuando el navegador emite beforeinstallprompt) dispara el diálogo nativo.
 * - En iOS Safari muestra un modal accesible con instrucciones claras paso a paso.
 * - Se oculta automáticamente si la aplicación ya está instalada (modo standalone) o si no aplica.
 */
export function PwaInstallButton({ fullWidth = false, onActionComplete }: PwaInstallButtonProps) {
  const { canPromptInstall, isIosSafari, promptInstall } = usePwaInstall();
  const [isIosModalOpen, setIsIosModalOpen] = useState(false);

  if (!canPromptInstall && !isIosSafari) {
    return null;
  }

  const handleClick = async () => {
    if (canPromptInstall) {
      await promptInstall();
      onActionComplete?.();
      return;
    }
    if (isIosSafari) {
      setIsIosModalOpen(true);
    }
  };

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        fullWidth={fullWidth}
        onClick={() => void handleClick()}
        leftIcon={
          canPromptInstall ? <Download className="h-4 w-4" /> : <Smartphone className="h-4 w-4" />
        }
        aria-label={
          canPromptInstall ? 'Instalar Signa AI en tu dispositivo' : 'Cómo instalar Signa AI en iOS'
        }
      >
        Instalar app
      </Button>

      <Modal
        isOpen={isIosModalOpen}
        onClose={() => setIsIosModalOpen(false)}
        title="Instalar Signa AI en iPhone o iPad"
        description="Safari en iOS permite instalar aplicaciones web directamente en tu pantalla de inicio."
        closeOnBackdropClick
        footer={
          <Button
            variant="primary"
            onClick={() => {
              setIsIosModalOpen(false);
              onActionComplete?.();
            }}
          >
            Entendido
          </Button>
        }
      >
        <ol className="list-decimal space-y-3 pl-5 text-sm text-[var(--signa-text-secondary)]">
          <li>
            Toca el botón{' '}
            <strong className="inline-flex items-center gap-1 text-[var(--signa-text-primary)]">
              <Share className="h-3.5 w-3.5" aria-hidden="true" />
              Compartir
            </strong>{' '}
            en la barra de Safari.
          </li>
          <li>
            Desliza hacia abajo y selecciona{' '}
            <strong className="text-[var(--signa-text-primary)]">
              «Añadir a pantalla de inicio»
            </strong>
            .
          </li>
          <li>
            Pulsa <strong className="text-[var(--signa-text-primary)]">«Añadir»</strong> para abrir
            Signa AI como aplicación independiente en pantalla completa.
          </li>
        </ol>
      </Modal>
    </>
  );
}
