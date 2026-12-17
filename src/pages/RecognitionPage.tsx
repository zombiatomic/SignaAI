import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Cpu, ShieldAlert, ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Alert, Badge, Button, EmptyState } from '@/components/ui';
import { PUBLIC_ROUTES } from '@/config/routes';
import { usePrivacyNotice } from '@/hooks/usePrivacyNotice';
import { PrivacyModal } from '@/features/privacy/PrivacyModal';
import { CameraPlaceholder } from '@/features/recognition/CameraPlaceholder';
import { MessageComposer } from '@/features/recognition/MessageComposer';
import { RecognitionResult } from '@/features/recognition/RecognitionResult';
import type { RecognitionDisplayState } from '@/types/recognition';

const INITIAL_RECOGNITION_STATE: RecognitionDisplayState = {
  status: 'pending_model',
  label: null,
  confidencePercent: null,
  confidenceLevel: 'none',
  helperText:
    'El motor de reconocimiento estará disponible próximamente. No se simulan resultados.',
};

export function RecognitionPage() {
  const { decision, isModalOpen, openModal, closeModal, acceptNoticeDraft, rejectNoticeDraft } =
    usePrivacyNotice();
  const [infoNotice, setInfoNotice] = useState<string | null>(null);

  useEffect(() => {
    if (decision === 'pending') {
      openModal();
    }
  }, [decision, openModal]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <PageHeader
        title="Reconocimiento de señas"
        description="Espacio de reconocimiento local para señas estáticas de la Lengua de Señas Ecuatoriana (LSEC) y construcción de mensajes."
        badge={
          <>
            <Badge variant="primary" icon={<Cpu className="h-3.5 w-3.5" />}>
              Procesamiento local en tu dispositivo
            </Badge>
            {decision === 'accepted_draft' && (
              <Badge variant="success" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                Aviso revisado · Cámara apagada
              </Badge>
            )}
          </>
        }
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={openModal}
            leftIcon={<ShieldCheck className="h-4 w-4" />}
          >
            Aviso de privacidad
          </Button>
        }
      />

      {infoNotice && (
        <Alert variant="info" title="Estado de disponibilidad">
          {infoNotice}
        </Alert>
      )}

      {decision !== 'accepted_draft' ? (
        <EmptyState
          icon={<ShieldAlert className="h-6 w-6" />}
          title={
            decision === 'rejected'
              ? 'Área de reconocimiento en pausa'
              : 'Aviso de privacidad pendiente de confirmación'
          }
          description={
            decision === 'rejected'
              ? 'Has decidido no continuar tras leer el borrador del aviso de privacidad. Tu cámara permanece completamente inactiva y puedes explorar las demás secciones públicas.'
              : 'Cerraste el aviso sin registrar confirmación. Para ver el espacio de reconocimiento debes confirmar la lectura del borrador preliminar. No se ha solicitado ningún permiso de cámara.'
          }
          action={
            <>
              <Button variant="primary" onClick={openModal}>
                {decision === 'rejected'
                  ? 'Volver a leer aviso de privacidad'
                  : 'Abrir aviso de privacidad'}
              </Button>
              <Link
                to={PUBLIC_ROUTES.library}
                className="inline-flex min-h-[44px] items-center rounded-[var(--signa-radius-md)] border border-[var(--signa-border-strong)] bg-[var(--signa-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--signa-text-primary)] hover:bg-[var(--signa-surface-muted)]"
              >
                Ir a biblioteca
              </Link>
              <Link
                to={PUBLIC_ROUTES.home}
                className="inline-flex min-h-[44px] items-center rounded-[var(--signa-radius-md)] border border-[var(--signa-border-strong)] bg-[var(--signa-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--signa-text-primary)] hover:bg-[var(--signa-surface-muted)]"
              >
                Volver al inicio
              </Link>
            </>
          }
        />
      ) : (
        <div className="space-y-6">
          {/* Prioridad visual: Cámara + Resultado lado a lado */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <CameraPlaceholder onPendingActionInfo={setInfoNotice} />
            </div>

            <div className="lg:col-span-5">
              <RecognitionResult state={INITIAL_RECOGNITION_STATE} />
            </div>
          </div>

          <MessageComposer />
        </div>
      )}

      <PrivacyModal
        isOpen={isModalOpen}
        onAccept={acceptNoticeDraft}
        onReject={rejectNoticeDraft}
        onClose={closeModal}
      />
    </div>
  );
}
