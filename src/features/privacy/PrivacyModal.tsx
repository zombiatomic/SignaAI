import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { Button, Modal } from '@/components/ui';
import { PUBLIC_ROUTES } from '@/config/routes';
import { PrivacyNoticeContent } from './PrivacyNoticeContent';

export interface PrivacyModalProps {
  isOpen: boolean;
  onAccept: () => void;
  onReject: () => void;
  onClose?: () => void;
}

/**
 * Modal accesible del aviso de privacidad previo a las funcionalidades de reconocimiento.
 * Aceptarlo únicamente habilita el acceso visual a la interfaz; nunca activa la cámara.
 */
export function PrivacyModal({ isOpen, onAccept, onReject, onClose }: PrivacyModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose ?? onReject}
      title="Aviso de privacidad preliminar – Signa AI"
      description="Lee esta información antes de continuar al área de reconocimiento. Aceptar no enciende tu cámara."
      closeOnBackdropClick={false}
      footer={
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link
            to={PUBLIC_ROUTES.privacy}
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[var(--signa-primary-text)] underline-offset-4 hover:underline"
          >
            <span>Información de privacidad</span>
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>

          <div className="flex flex-wrap items-center justify-end gap-2.5 shrink-0">
            <Button variant="outline" size="sm" onClick={onReject}>
              Rechazar y volver
            </Button>
            <Button variant="primary" size="sm" onClick={onAccept}>
              Entiendo y continuar
            </Button>
          </div>
        </div>
      }
    >
      <PrivacyNoticeContent />
    </Modal>
  );
}
