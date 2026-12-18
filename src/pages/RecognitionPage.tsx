import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Cpu, ShieldAlert, ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge, Button, EmptyState } from '@/components/ui';
import { PUBLIC_ROUTES } from '@/config/routes';
import { useCameraController } from '@/hooks/useCameraController';
import { useHandLandmarkerLoop } from '@/hooks/useHandLandmarkerLoop';
import { usePrivacyNotice } from '@/hooks/usePrivacyNotice';
import { PrivacyModal } from '@/features/privacy/PrivacyModal';
import { CameraVisionPanel } from '@/features/recognition/CameraVisionPanel';
import { MessageComposer } from '@/features/recognition/MessageComposer';
import { RecognitionResult } from '@/features/recognition/RecognitionResult';
import type { RecognitionDisplayState } from '@/types/recognition';

function buildRecognitionDisplayState(
  cameraStatus: string,
  handCount: number,
): RecognitionDisplayState {
  let helperText =
    'La detección de manos funciona correctamente. El modelo de reconocimiento de señas todavía no está integrado.';

  if (cameraStatus !== 'active') {
    helperText =
      'Cámara apagada. Actívala para detectar manos localmente. La detección de manos funciona correctamente. El modelo de reconocimiento de señas todavía no está integrado.';
  } else if (handCount === 0) {
    helperText =
      'Cámara activa sin manos en encuadre. La detección de manos funciona correctamente. El modelo de reconocimiento de señas todavía no está integrado.';
  }

  return {
    status: 'pending_model',
    label: null,
    confidencePercent: null,
    confidenceLevel: 'none',
    helperText,
  };
}

export function RecognitionPage() {
  const { decision, isModalOpen, openModal, closeModal, acceptNoticeDraft, rejectNoticeDraft } =
    usePrivacyNotice();

  const isPrivacyAccepted = decision === 'accepted_draft';
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const camera = useCameraController({ isPrivacyAccepted });
  const vision = useHandLandmarkerLoop({
    cameraStatus: camera.status,
    stream: camera.stream,
    videoRef,
    canvasRef,
    mirrored: camera.facingMode === 'user',
  });

  useEffect(() => {
    if (decision === 'pending') {
      openModal();
    }
  }, [decision, openModal]);

  const handleRejectPrivacy = () => {
    camera.stopCamera();
    rejectNoticeDraft();
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <PageHeader
        title="Reconocimiento de señas"
        description="Espacio de visión artificial local para la Lengua de Señas Ecuatoriana (LSEC) y construcción manual de mensajes."
        badge={
          <>
            <Badge variant="primary" icon={<Cpu className="h-3.5 w-3.5" />}>
              Procesamiento local en tu dispositivo
            </Badge>
            {isPrivacyAccepted && (
              <Badge
                variant={camera.status === 'active' ? 'success' : 'neutral'}
                icon={<CheckCircle2 className="h-3.5 w-3.5" />}
              >
                {camera.status === 'active'
                  ? 'Aviso revisado · Cámara activa'
                  : 'Aviso revisado · Cámara apagada'}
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

      {!isPrivacyAccepted ? (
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
              <CameraVisionPanel
                cameraStatus={camera.status}
                stream={camera.stream}
                cameraError={camera.error}
                facingMode={camera.facingMode}
                canSwitchCamera={camera.canSwitchCamera}
                detectorStatus={vision.detectorStatus}
                detectorError={vision.detectorError}
                activeDelegate={vision.activeDelegate}
                usedCpuFallback={vision.usedCpuFallback}
                latestFrame={vision.latestFrame}
                metrics={vision.metrics}
                videoRef={videoRef}
                canvasRef={canvasRef}
                onStart={() => void camera.startCamera()}
                onPause={camera.pauseCamera}
                onResume={() => void camera.resumeCamera()}
                onStop={camera.stopCamera}
                onSwitchCamera={() => void camera.switchCamera()}
              />
            </div>

            <div className="lg:col-span-5">
              <RecognitionResult
                state={buildRecognitionDisplayState(
                  camera.status,
                  vision.latestFrame?.handCount ?? 0,
                )}
                featureTelemetry={vision.featureTelemetry}
              />
            </div>
          </div>

          <MessageComposer />
        </div>
      )}

      <PrivacyModal
        isOpen={isModalOpen}
        onAccept={acceptNoticeDraft}
        onReject={handleRejectPrivacy}
        onClose={closeModal}
      />
    </div>
  );
}
