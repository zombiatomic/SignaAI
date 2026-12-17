import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cpu, ShieldAlert, ShieldCheck } from 'lucide-react';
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
    'No existe un modelo entrenado ni cámara activa en la Entrega 1.1. No se muestran predicciones simuladas.',
};

export function RecognitionPage() {
  const { decision, isModalOpen, openModal, closeModal, acceptNoticeDraft, rejectNoticeDraft } =
    usePrivacyNotice();
  const [infoNotice, setInfoNotice] = useState<string | null>(null);

  // Muestra el aviso de privacidad antes de acceder a las funcionalidades de reconocimiento
  useEffect(() => {
    if (decision === 'pending') {
      openModal();
    }
  }, [decision, openModal]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        title="Reconocimiento de señas estáticas (LSEC)"
        description="Interfaz principal del módulo de reconocimiento local. En la Entrega 1.1 los controles de cámara, inferencia ONNX y voz están deshabilitados por diseño mientras se preparan las Fases 2 a 5."
        badge={
          <>
            <Badge variant="primary" icon={<Cpu className="h-3.5 w-3.5" />}>
              Diseño local-first (sin envío de video)
            </Badge>
            <Badge variant="warning">Entrega 1.1 – Solo interfaz visual</Badge>
          </>
        }
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={openModal}
            leftIcon={<ShieldCheck className="h-4 w-4" />}
          >
            Revisar aviso de privacidad
          </Button>
        }
      />

      {infoNotice && (
        <Alert variant="info" title="Información de integración planificada">
          {infoNotice}
        </Alert>
      )}

      {decision !== 'accepted_draft' ? (
        <EmptyState
          icon={<ShieldAlert className="h-6 w-6" />}
          title={
            decision === 'rejected'
              ? 'Acceso al área de reconocimiento en pausa'
              : 'Aviso de privacidad pendiente de confirmación'
          }
          description={
            decision === 'rejected'
              ? 'Has decidido no aceptar el borrador del aviso de privacidad en esta sesión. Tu cámara permanece completamente inactiva. Puedes revisar nuevamente el aviso cuando lo desees o continuar explorando otras secciones públicas.'
              : 'Cerraste el aviso sin registrar aceptación. Para acceder al área visual de reconocimiento debes confirmar la lectura del borrador preliminar. Ningún permiso de cámara ha sido solicitado.'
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
          <Alert variant="success" title="Aviso preliminar confirmado (cámara inactiva)">
            Confirmaste la lectura del borrador del aviso de privacidad en esta sesión (no
            constituye consentimiento jurídico definitivo). Tal como exige la regla RN02, aceptar el
            aviso nunca activa la cámara automáticamente.
          </Alert>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <CameraPlaceholder onPendingActionInfo={setInfoNotice} />
            </div>

            <div className="space-y-6 lg:col-span-5">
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
