import { useEffect, useRef } from 'react';
import {
  Activity,
  AlertCircle,
  Camera,
  CameraOff,
  Cpu,
  Hand,
  Loader2,
  Pause,
  Play,
  RefreshCw,
  ShieldCheck,
  Square,
} from 'lucide-react';
import { Alert, Badge, Button, Card } from '@/components/ui';
import type {
  CameraErrorInfo,
  CameraFacingMode,
  CameraStatus,
  HandDetectionFrame,
  HandLandmarkerDelegate,
  HandLandmarkerStatus,
  VisionPerformanceMetrics,
} from '@/types/vision';

export interface CameraVisionPanelProps {
  cameraStatus: CameraStatus;
  stream: MediaStream | null;
  cameraError: CameraErrorInfo | null;
  facingMode: CameraFacingMode;
  canSwitchCamera: boolean;
  detectorStatus: HandLandmarkerStatus;
  detectorError: string | null;
  activeDelegate: HandLandmarkerDelegate | null;
  usedCpuFallback: boolean;
  latestFrame: HandDetectionFrame | null;
  metrics: VisionPerformanceMetrics;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onSwitchCamera: () => void;
}

function getCameraStatusLabel(status: CameraStatus): string {
  switch (status) {
    case 'requesting':
      return 'Solicitando permiso';
    case 'active':
      return 'Cámara activa';
    case 'paused':
      return 'Cámara en pausa';
    case 'denied':
      return 'Permiso rechazado';
    case 'not_found':
      return 'Cámara no disponible';
    case 'error':
      return 'Error de cámara';
    case 'idle':
    default:
      return 'Cámara desactivada';
  }
}

function getHandsDetectionMessage(
  cameraStatus: CameraStatus,
  detectorStatus: HandLandmarkerStatus,
  detectorError: string | null,
  handCount: 0 | 1 | 2,
): string {
  if (cameraStatus === 'requesting') return 'Solicitando permiso de cámara…';
  if (cameraStatus === 'paused') return 'Procesamiento en pausa · Cámara liberada';
  if (cameraStatus === 'denied') return 'Permiso rechazado';
  if (cameraStatus === 'not_found') return 'Cámara no disponible';
  if (cameraStatus === 'error') return 'Error de inicialización de cámara';
  if (cameraStatus !== 'active') return 'Cámara desactivada';

  if (detectorError || detectorStatus === 'error') return 'Error de procesamiento';
  if (detectorStatus === 'loading' || detectorStatus === 'idle') {
    return 'Cargando detector de manos…';
  }

  if (handCount === 1) return 'Una mano detectada';
  if (handCount === 2) return 'Dos manos detectadas';
  return 'No se detectan manos';
}

function getDetectorBadgeLabel(
  status: HandLandmarkerStatus,
  delegate: HandLandmarkerDelegate | null,
  usedCpuFallback: boolean,
): string {
  if (status === 'loading') return 'Cargando detector de manos';
  if (status === 'error') return 'Error de procesamiento';
  if (status === 'ready') {
    if (delegate === 'CPU' && usedCpuFallback) return 'Detector activo · CPU (respaldo)';
    if (delegate) return `Detector activo · ${delegate}`;
    return 'Detector activo';
  }
  return 'Detector en espera';
}

/**
 * Panel principal de cámara local y visualización de landmarks MediaPipe (Entregas 2.1 y 2.2).
 * - Solicita acceso únicamente por acción explícita del usuario.
 * - Mantiene orientación coherente (espejo visual solo en cámara frontal sin mutar datos crudos).
 * - Muestra métricas reales medidas (manos, landmarks, FPS de video, FPS efectivos y ms).
 */
export function CameraVisionPanel({
  cameraStatus,
  stream,
  cameraError,
  facingMode,
  canSwitchCamera,
  detectorStatus,
  detectorError,
  activeDelegate,
  usedCpuFallback,
  latestFrame,
  metrics,
  videoRef,
  canvasRef,
  onStart,
  onPause,
  onResume,
  onStop,
  onSwitchCamera,
}: CameraVisionPanelProps) {
  const isMirrored = facingMode === 'user';
  const isCameraActive = cameraStatus === 'active' && stream !== null;
  const handCount: 0 | 1 | 2 = isCameraActive ? (latestFrame?.handCount ?? 0) : 0;
  const totalLandmarks = isCameraActive
    ? (latestFrame?.hands.reduce((acc, hand) => acc + hand.landmarks.length, 0) ?? 0)
    : 0;

  // Vincula y desvincula de forma segura el MediaStream del elemento <video>
  const prevStreamRef = useRef<MediaStream | null>(null);
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    if (stream && cameraStatus === 'active') {
      if (prevStreamRef.current !== stream) {
        videoEl.srcObject = stream;
        prevStreamRef.current = stream;
      }
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Algunos navegadores o jsdom no resuelven play() en entorno sin decodificador
        });
      }
    } else {
      if (videoEl.srcObject) {
        try {
          videoEl.pause();
        } catch {
          // Ignorar entornos sin decodificador multimedia
        }
        videoEl.srcObject = null;
      }
      prevStreamRef.current = null;
    }
  }, [stream, cameraStatus, videoRef]);

  const detectionStatusText = getHandsDetectionMessage(
    cameraStatus,
    detectorStatus,
    detectorError,
    handCount,
  );

  const cameraBadgeVariant =
    cameraStatus === 'active'
      ? 'success'
      : cameraStatus === 'denied' || cameraStatus === 'not_found' || cameraStatus === 'error'
        ? 'error'
        : cameraStatus === 'paused' || cameraStatus === 'requesting'
          ? 'warning'
          : 'neutral';

  const detectorBadgeVariant =
    detectorStatus === 'ready'
      ? 'success'
      : detectorStatus === 'error'
        ? 'error'
        : detectorStatus === 'loading'
          ? 'warning'
          : 'neutral';

  return (
    <Card padding="none" className="overflow-hidden shadow-[var(--signa-shadow-md)]">
      {/* Barra superior de estado real */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--signa-border)] bg-[var(--signa-surface-muted)] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant={cameraBadgeVariant}
            icon={
              cameraStatus === 'active' ? (
                <Camera className="h-3.5 w-3.5" />
              ) : cameraStatus === 'requesting' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" />
              ) : (
                <CameraOff className="h-3.5 w-3.5" />
              )
            }
          >
            {getCameraStatusLabel(cameraStatus)}
          </Badge>

          <Badge variant="primary" icon={<Cpu className="h-3.5 w-3.5" />}>
            Procesamiento local
          </Badge>
        </div>

        <Badge variant={detectorBadgeVariant}>
          {getDetectorBadgeLabel(detectorStatus, activeDelegate, usedCpuFallback)}
        </Badge>
      </div>

      {/* Visor de video + Canvas de landmarks superpuesto (vertical 3:4 en móvil, 16:9 en escritorio) */}
      <div className="relative aspect-[3/4] max-h-[60vh] w-full overflow-hidden bg-slate-950 text-slate-100 sm:aspect-video sm:max-h-none">
        {/* Video local (nunca audio, playsInline + muted) */}
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          aria-label="Vista en tiempo real de la cámara local"
          className={`h-full w-full object-cover transition-opacity duration-200 ${
            isMirrored ? '-scale-x-100' : ''
          } ${isCameraActive ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        />

        {/* Canvas superpuesto para los 21 landmarks y conexiones oficiales de MediaPipe */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          data-testid="hand-landmarks-canvas"
          className={`pointer-events-none absolute inset-0 h-full w-full ${
            isCameraActive ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Overlay informativo cuando la cámara no está activa */}
        {!isCameraActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 py-8 text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 right-1/4 h-56 w-56 rounded-full bg-violet-600/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 sm:inset-6 rounded-2xl border border-dashed border-violet-400/30"
            />

            <div className="relative z-10 flex max-w-md flex-col items-center space-y-3">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600/30 to-indigo-600/25 text-violet-200 ring-1 ring-violet-400/40">
                {cameraStatus === 'requesting' ? (
                  <Loader2
                    className="h-8 w-8 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                ) : cameraStatus === 'denied' ||
                  cameraStatus === 'not_found' ||
                  cameraStatus === 'error' ? (
                  <AlertCircle className="h-8 w-8 text-rose-300" aria-hidden="true" />
                ) : (
                  <CameraOff className="h-8 w-8" aria-hidden="true" />
                )}
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-white">
                {cameraStatus === 'requesting'
                  ? 'Solicitando permiso de cámara'
                  : cameraStatus === 'paused'
                    ? 'Cámara en pausa'
                    : cameraStatus === 'denied'
                      ? 'Permiso rechazado'
                      : cameraStatus === 'not_found'
                        ? 'Cámara no disponible'
                        : cameraStatus === 'error'
                          ? 'No se pudo iniciar la cámara'
                          : 'Cámara inactiva'}
              </h2>

              <p className="text-sm text-slate-300 leading-relaxed">
                {cameraError
                  ? cameraError.message
                  : cameraStatus === 'requesting'
                    ? 'Confirma el permiso de video en tu navegador. Nunca se solicitará acceso al micrófono.'
                    : cameraStatus === 'paused'
                      ? 'El procesamiento se detuvo y las pistas de cámara fueron liberadas. Pulsa Reanudar para volver a activar la detección.'
                      : 'Activa la cámara voluntariamente para detectar los 21 puntos de referencia de una o dos manos localmente en tu navegador.'}
              </p>
            </div>
          </div>
        )}

        {/* Indicador superior sobre el visor en vivo */}
        {isCameraActive && (
          <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-950/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
              <Hand className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
              <span>{detectionStatusText}</span>
            </span>
          </div>
        )}
      </div>

      {/* Controles reales, estado accesible, telemetría medida y aviso de privacidad */}
      <div className="space-y-4 border-t border-[var(--signa-border)] bg-[var(--signa-surface)] p-4">
        {/* Región viva accesible para lectores de pantalla */}
        <div
          role="status"
          aria-live="polite"
          data-testid="vision-status-live"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--signa-border)] bg-[var(--signa-surface-muted)] px-3.5 py-2.5 text-xs sm:text-sm"
        >
          <span className="inline-flex items-center gap-2 font-semibold text-[var(--signa-text-primary)]">
            <Hand className="h-4 w-4 text-[var(--signa-primary-text)]" aria-hidden="true" />
            <span>{detectionStatusText}</span>
          </span>
          <span className="text-xs text-[var(--signa-text-muted)]">
            Manos: <strong>{handCount}</strong> · Landmarks: <strong>{totalLandmarks}</strong>
          </span>
        </div>

        {/* Alertas de error de cámara o detector */}
        {cameraError && (
          <Alert variant="error" title={getCameraStatusLabel(cameraStatus)}>
            {cameraError.message}
          </Alert>
        )}

        {detectorError && isCameraActive && (
          <Alert variant="error" title="Error de procesamiento">
            {detectorError}
          </Alert>
        )}

        {/* Controles reales del ciclo de vida de cámara */}
        <div className="flex flex-wrap items-center gap-2.5">
          {(cameraStatus === 'idle' ||
            cameraStatus === 'denied' ||
            cameraStatus === 'not_found' ||
            cameraStatus === 'error') && (
            <Button
              variant="primary"
              onClick={onStart}
              leftIcon={<Play className="h-4 w-4" />}
              aria-describedby="local-privacy-assurance"
            >
              Activar cámara
            </Button>
          )}

          {cameraStatus === 'requesting' && (
            <Button
              variant="primary"
              disabled
              leftIcon={<Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />}
            >
              Solicitando permiso…
            </Button>
          )}

          {cameraStatus === 'paused' && (
            <Button
              variant="primary"
              onClick={onResume}
              leftIcon={<Play className="h-4 w-4" />}
              aria-describedby="local-privacy-assurance"
            >
              Reanudar
            </Button>
          )}

          <Button
            variant="outline"
            onClick={onPause}
            disabled={cameraStatus !== 'active'}
            leftIcon={<Pause className="h-4 w-4" />}
          >
            Pausar
          </Button>

          <Button
            variant="outline"
            onClick={onStop}
            disabled={
              cameraStatus !== 'active' &&
              cameraStatus !== 'paused' &&
              cameraStatus !== 'requesting'
            }
            leftIcon={<Square className="h-4 w-4" />}
          >
            Detener
          </Button>

          {canSwitchCamera && cameraStatus === 'active' && (
            <Button
              variant="outline"
              onClick={onSwitchCamera}
              leftIcon={<RefreshCw className="h-4 w-4" />}
              className="w-full sm:w-auto"
            >
              Cambiar cámara ({facingMode === 'user' ? 'trasera' : 'frontal'})
            </Button>
          )}
        </div>

        {/* Métricas técnicas reales medidas (sin valores inventados) */}
        <div
          aria-label="Métricas técnicas de detección de manos"
          className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
        >
          <div className="rounded-lg border border-[var(--signa-border)] bg-[var(--signa-surface-muted)] px-3 py-2">
            <p className="text-[11px] font-medium text-[var(--signa-text-muted)]">
              Manos detectadas
            </p>
            <p
              data-testid="metric-hand-count"
              className="mt-0.5 text-sm font-bold text-[var(--signa-text-primary)]"
            >
              {isCameraActive ? `${handCount} / 2` : '—'}
            </p>
          </div>

          <div className="rounded-lg border border-[var(--signa-border)] bg-[var(--signa-surface-muted)] px-3 py-2">
            <p className="text-[11px] font-medium text-[var(--signa-text-muted)]">FPS video</p>
            <p
              data-testid="metric-video-fps"
              className="mt-0.5 text-sm font-bold text-[var(--signa-text-primary)]"
            >
              {metrics.videoFps !== null ? `${metrics.videoFps} fps` : '—'}
            </p>
          </div>

          <div className="rounded-lg border border-[var(--signa-border)] bg-[var(--signa-surface-muted)] px-3 py-2">
            <p className="text-[11px] font-medium text-[var(--signa-text-muted)]">
              FPS procesamiento
            </p>
            <p
              data-testid="metric-processing-fps"
              className="mt-0.5 text-sm font-bold text-[var(--signa-text-primary)]"
            >
              {metrics.processingFps !== null ? `${metrics.processingFps} fps` : '—'}
            </p>
          </div>

          <div className="rounded-lg border border-[var(--signa-border)] bg-[var(--signa-surface-muted)] px-3 py-2">
            <p className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--signa-text-muted)]">
              <Activity className="h-3 w-3" aria-hidden="true" />
              <span>Latencia frame</span>
            </p>
            <p
              data-testid="metric-processing-ms"
              className="mt-0.5 text-sm font-bold text-[var(--signa-text-primary)]"
            >
              {metrics.lastProcessingTimeMs !== null ? `${metrics.lastProcessingTimeMs} ms` : '—'}
            </p>
          </div>
        </div>

        {/* Aviso obligatorio visible de procesamiento local */}
        <p
          id="local-privacy-assurance"
          className="inline-flex items-start gap-2 text-xs text-[var(--signa-text-muted)] leading-relaxed"
        >
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--signa-primary-text)]"
            aria-hidden="true"
          />
          <span>
            <strong className="text-[var(--signa-text-primary)]">
              Procesamiento de video local. Signa AI no graba ni envía las imágenes de tu cámara.
            </strong>{' '}
            Los puntos de referencia se mantienen únicamente en memoria temporal.
          </span>
        </p>
      </div>
    </Card>
  );
}
