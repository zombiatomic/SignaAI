import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { classifyGeometricSignFromVector } from '@/features/recognition/classifier/geometricSignClassifier';
import {
  createIdleRecognitionDisplayState,
  RecognitionStabilizer,
} from '@/features/recognition/classifier/recognitionStabilizer';
import {
  createEmptyDiagnosticCounters,
  ExtractionVisualStabilizer,
} from '@/features/recognition/vision/extractionVisualStabilizer';
import {
  extractHandFeatures,
  FEATURE_SCHEMA_VERSION,
  FEATURE_VECTOR_DIMENSION,
} from '@/features/recognition/vision/featureExtractor';
import { HandLandmarkerService } from '@/features/recognition/vision/handLandmarkerService';
import {
  clearLandmarkCanvas,
  drawDetectedHandsOnCanvas,
} from '@/features/recognition/vision/landmarkRenderer';
import type {
  FeatureExtractionStatus,
  FeatureExtractionTelemetry,
  FeatureRejectionReason,
  FeatureVisualStatus,
} from '@/types/features';
import type { GeometricClassificationResult, RecognitionDisplayState } from '@/types/recognition';
import type {
  CameraStatus,
  HandDetectionFrame,
  HandLandmarkerDelegate,
  HandLandmarkerStatus,
  VisionPerformanceMetrics,
} from '@/types/vision';

export interface UseHandLandmarkerLoopOptions {
  cameraStatus: CameraStatus;
  stream: MediaStream | null;
  videoRef: RefObject<HTMLVideoElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  mirrored: boolean;
  /** Permite inyectar un servicio personalizado en pruebas unitarias sin alterar el flujo real. */
  serviceFactory?: () => HandLandmarkerService;
}

export interface UseHandLandmarkerLoopReturn {
  detectorStatus: HandLandmarkerStatus;
  detectorError: string | null;
  activeDelegate: HandLandmarkerDelegate | null;
  usedCpuFallback: boolean;
  latestFrame: HandDetectionFrame | null;
  metrics: VisionPerformanceMetrics;
  featureTelemetry: FeatureExtractionTelemetry;
  recognitionState: RecognitionDisplayState;
  /** Devuelve únicamente el vector técnicamente válido del fotograma actual o null si fue inválido/limpiado. */
  getLatestValidVector: () => Float32Array | null;
  /** Descarta la letra candidata actual exigiendo soltar/cambiar de gesto antes de volver a proponerla. */
  discardRecognitionCandidate: () => void;
}

type VideoWithFrameCallback = HTMLVideoElement & {
  requestVideoFrameCallback?: (
    cb: (now: number, metadata: { mediaTime: number }) => void,
  ) => number;
  cancelVideoFrameCallback?: (handle: number) => void;
};

const EMPTY_METRICS: VisionPerformanceMetrics = {
  videoFps: null,
  processingFps: null,
  lastProcessingTimeMs: null,
  lastFeatureExtractionTimeMs: null,
};

function createIdleFeatureTelemetry(
  visualStatus: FeatureVisualStatus = 'camera_off',
): FeatureExtractionTelemetry {
  return {
    status: 'idle',
    visualStatus,
    hasValidVectorNow: false,
    schemaVersion: FEATURE_SCHEMA_VERSION,
    contractDimension: FEATURE_VECTOR_DIMENSION,
    hasLeft: false,
    hasRight: false,
    rejectionReason: null,
    lastExtractionTimeMs: null,
    diagnostics: createEmptyDiagnosticCounters(),
  };
}

/**
 * Hook que conecta el flujo de video activo con MediaPipe HandLandmarker, el Canvas superpuesto,
 * el extractor de características `v2` (132 float32) y el clasificador geométrico experimental.
 * - Inicializa MediaPipe únicamente cuando la cámara está activa (nunca al cargar la página).
 * - Invalida inmediatamente el vector y la predicción ante entradas inválidas, pausa, parada o desmontaje.
 */
export function useHandLandmarkerLoop({
  cameraStatus,
  stream,
  videoRef,
  canvasRef,
  mirrored,
  serviceFactory,
}: UseHandLandmarkerLoopOptions): UseHandLandmarkerLoopReturn {
  const [detectorStatus, setDetectorStatus] = useState<HandLandmarkerStatus>('idle');
  const [detectorError, setDetectorError] = useState<string | null>(null);
  const [activeDelegate, setActiveDelegate] = useState<HandLandmarkerDelegate | null>(null);
  const [usedCpuFallback, setUsedCpuFallback] = useState(false);
  const [latestFrame, setLatestFrame] = useState<HandDetectionFrame | null>(null);
  const [metrics, setMetrics] = useState<VisionPerformanceMetrics>(EMPTY_METRICS);
  const [featureTelemetry, setFeatureTelemetry] = useState<FeatureExtractionTelemetry>(() =>
    createIdleFeatureTelemetry('camera_off'),
  );
  const [recognitionState, setRecognitionState] = useState<RecognitionDisplayState>(() =>
    createIdleRecognitionDisplayState(false),
  );

  const serviceRef = useRef<HandLandmarkerService | null>(null);
  // Vector volátil instantáneo en memoria (null inmediatamente ante cualquier fotograma inválido o pausa/detención)
  const latestFeatureVectorRef = useRef<Float32Array | null>(null);
  const stabilizerRef = useRef<ExtractionVisualStabilizer>(new ExtractionVisualStabilizer());
  const recognitionStabilizerRef = useRef<RecognitionStabilizer>(new RecognitionStabilizer());
  const mirroredRef = useRef(mirrored);
  mirroredRef.current = mirrored;

  const getLatestValidVector = useCallback(() => latestFeatureVectorRef.current, []);

  const discardRecognitionCandidate = useCallback(() => {
    recognitionStabilizerRef.current.discardCurrentCandidate();
    setRecognitionState((prev) =>
      prev.status === 'camera_off'
        ? prev
        : {
            ...createIdleRecognitionDisplayState(true),
            helperText:
              'Letra descartada o confirmada. Retira brevemente la mano o cambia de postura para detectar la siguiente seña.',
          },
    );
  }, []);

  // Liberación definitiva del detector, estabilizadores y vector temporal al desmontar la pantalla
  useEffect(() => {
    const stabilizer = stabilizerRef.current;
    const recognitionStabilizer = recognitionStabilizerRef.current;
    return () => {
      latestFeatureVectorRef.current = null;
      stabilizer.reset();
      recognitionStabilizer.reset();
      if (serviceRef.current) {
        serviceRef.current.close();
        serviceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const isActive = cameraStatus === 'active' && stream !== null;
    const canvasSnapshot = canvasRef.current;
    const stabilizer = stabilizerRef.current;
    const recognitionStabilizer = recognitionStabilizerRef.current;

    if (!isActive) {
      latestFeatureVectorRef.current = null;
      stabilizer.reset();
      recognitionStabilizer.reset();
      clearLandmarkCanvas(canvasSnapshot);
      setLatestFrame(null);
      setMetrics(EMPTY_METRICS);
      setFeatureTelemetry(createIdleFeatureTelemetry('camera_off'));
      setRecognitionState(createIdleRecognitionDisplayState(false));
      if (cameraStatus === 'idle' || cameraStatus === 'paused') {
        setDetectorError(null);
        setDetectorStatus(serviceRef.current?.isReady() ? 'ready' : 'idle');
      }
      return undefined;
    }

    // Cámara recién activada: estado visual inicial en espera de manos y contadores limpios
    latestFeatureVectorRef.current = null;
    stabilizer.reset();
    recognitionStabilizer.reset();
    setFeatureTelemetry(createIdleFeatureTelemetry('waiting_hands'));
    setRecognitionState(createIdleRecognitionDisplayState(true));

    let cancelled = false;
    let rafId: number | null = null;
    let vfcHandle: number | null = null;
    let lastProcessedVideoTime = -1;

    // Ventanas deslizantes de 1 segundo para FPS de video y FPS efectivos de procesamiento
    const videoFrameTimestamps: number[] = [];
    const processedFrameTimestamps: number[] = [];
    let lastUiUpdateAt = 0;
    let lastHandCount: number = -1;
    let lastVisualStatus: FeatureVisualStatus = 'waiting_hands';
    let lastRecognitionKey = 'waiting_hands||';

    const cancelPendingSchedule = () => {
      if (rafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      const videoEl = videoRef.current as VideoWithFrameCallback | null;
      if (vfcHandle !== null && videoEl && typeof videoEl.cancelVideoFrameCallback === 'function') {
        try {
          videoEl.cancelVideoFrameCallback(vfcHandle);
        } catch {
          // Ignorar si el elemento ya se liberó
        }
        vfcHandle = null;
      }
    };

    const pruneWindow = (bucket: number[], now: number) => {
      while (bucket.length > 0 && now - (bucket[0] ?? 0) > 1000) {
        bucket.shift();
      }
    };

    const processCurrentFrame = (now: number) => {
      if (cancelled) return;
      const videoEl = videoRef.current;
      const canvasEl = canvasRef.current;
      const service = serviceRef.current;

      if (!videoEl || !canvasEl || !service || !service.isReady()) {
        return;
      }

      if (
        videoEl.readyState < 2 ||
        videoEl.paused ||
        videoEl.ended ||
        videoEl.videoWidth <= 0 ||
        videoEl.videoHeight <= 0
      ) {
        return;
      }

      const currentVideoTime = videoEl.currentTime;
      if (currentVideoTime === lastProcessedVideoTime) {
        return;
      }
      lastProcessedVideoTime = currentVideoTime;

      videoFrameTimestamps.push(now);
      pruneWindow(videoFrameTimestamps, now);

      const startMs = performance.now();
      try {
        const frame = service.detectForVideo(videoEl, startMs);
        const elapsedMs = Math.max(0, performance.now() - startMs);

        processedFrameTimestamps.push(now);
        pruneWindow(processedFrameTimestamps, now);

        const rect = canvasEl.getBoundingClientRect();
        const canvasWidth = rect.width > 0 ? rect.width : videoEl.clientWidth || videoEl.videoWidth;
        const canvasHeight =
          rect.height > 0 ? rect.height : videoEl.clientHeight || videoEl.videoHeight;

        drawDetectedHandsOnCanvas(canvasEl, frame.hands, {
          videoWidth: videoEl.videoWidth,
          videoHeight: videoEl.videoHeight,
          canvasWidth,
          canvasHeight,
          objectFit: 'cover',
          mirrored: mirroredRef.current,
        });

        // Extracción y normalización volátil instantánea (cero reutilización de vectores obsoletos)
        let instantStatus: FeatureExtractionStatus = 'idle';
        let rejectionReason: FeatureRejectionReason | null = null;
        let hasLeft = false;
        let hasRight = false;
        let extractionMs: number | null = null;
        let classification: GeometricClassificationResult;

        if (frame.handCount > 0) {
          const extractStart = performance.now();
          const extracted = extractHandFeatures({
            hands: frame.hands,
            frameDimensions: {
              width: videoEl.videoWidth,
              height: videoEl.videoHeight,
            },
          });
          extractionMs = Math.round((performance.now() - extractStart) * 100) / 100;

          if (extracted.valid) {
            latestFeatureVectorRef.current = extracted.vector;
            instantStatus = 'valid';
            hasLeft = extracted.presenceMask.hasLeft === 1;
            hasRight = extracted.presenceMask.hasRight === 1;
            classification = classifyGeometricSignFromVector(extracted.vector);
          } else {
            // Invalidación inmediata del vector técnico: nunca se reutiliza el fotograma previo
            latestFeatureVectorRef.current = null;
            instantStatus = 'rejected';
            rejectionReason = extracted.reason;
            hasLeft = extracted.presenceMask.hasLeft === 1;
            hasRight = extracted.presenceMask.hasRight === 1;
            classification = {
              status: 'invalid_input',
              label: null,
              handUsed: null,
              competingLabels: [],
              reason: 'INVALID_FEATURE_VECTOR',
            };
          }
        } else {
          latestFeatureVectorRef.current = null;
          instantStatus = 'idle';
          rejectionReason = 'NO_HANDS_DETECTED';
          classification = {
            status: 'no_hands',
            label: null,
            handUsed: null,
            competingLabels: [],
            reason: 'NO_HANDS_DETECTED',
          };
        }

        // Estabilización estrictamente visual de extracción + estabilización temporal del clasificador geométrico
        const stabilized = stabilizer.update({
          cameraActive: true,
          instantStatus,
          rejectionReason,
          timestampMs: now,
        });

        const nextRecognitionState = recognitionStabilizer.update({
          cameraActive: true,
          classification,
          timestampMs: now,
        });

        const nextFeatureTelemetry: FeatureExtractionTelemetry = {
          status: instantStatus,
          visualStatus: stabilized.visualStatus,
          hasValidVectorNow: latestFeatureVectorRef.current !== null,
          schemaVersion: FEATURE_SCHEMA_VERSION,
          contractDimension: FEATURE_VECTOR_DIMENSION,
          hasLeft,
          hasRight,
          rejectionReason: instantStatus === 'rejected' ? rejectionReason : null,
          lastExtractionTimeMs: extractionMs,
          diagnostics: stabilized.diagnostics,
        };

        const recognitionKey = `${nextRecognitionState.status}|${nextRecognitionState.candidateLabel ?? ''}|${nextRecognitionState.pendingLabel ?? ''}`;

        // Actualiza React ante cambios de estado de manos/extracción/reconocimiento o cada ~120 ms
        if (
          frame.handCount !== lastHandCount ||
          stabilized.visualStatus !== lastVisualStatus ||
          recognitionKey !== lastRecognitionKey ||
          now - lastUiUpdateAt >= 120
        ) {
          lastHandCount = frame.handCount;
          lastVisualStatus = stabilized.visualStatus;
          lastRecognitionKey = recognitionKey;
          lastUiUpdateAt = now;
          setLatestFrame(frame);
          setFeatureTelemetry(nextFeatureTelemetry);
          setRecognitionState(nextRecognitionState);
          setMetrics({
            videoFps: videoFrameTimestamps.length,
            processingFps: processedFrameTimestamps.length,
            lastProcessingTimeMs: Math.round(elapsedMs * 10) / 10,
            lastFeatureExtractionTimeMs: extractionMs,
          });
        }
      } catch (err) {
        if (cancelled) return;
        const message =
          err instanceof Error
            ? err.message
            : 'Ocurrió un error inesperado al procesar el fotograma de video.';
        latestFeatureVectorRef.current = null;
        stabilizer.reset();
        recognitionStabilizer.reset();
        clearLandmarkCanvas(canvasEl);
        setFeatureTelemetry(createIdleFeatureTelemetry('camera_off'));
        setRecognitionState(createIdleRecognitionDisplayState(false));
        setDetectorError(message);
        setDetectorStatus('error');
        cancelled = true;
        cancelPendingSchedule();
      }
    };

    const scheduleNextFrame = () => {
      if (cancelled) return;
      const videoEl = videoRef.current as VideoWithFrameCallback | null;
      if (videoEl && typeof videoEl.requestVideoFrameCallback === 'function') {
        vfcHandle = videoEl.requestVideoFrameCallback((now) => {
          vfcHandle = null;
          processCurrentFrame(now);
          scheduleNextFrame();
        });
      } else if (typeof requestAnimationFrame === 'function') {
        rafId = requestAnimationFrame((now) => {
          rafId = null;
          processCurrentFrame(now);
          scheduleNextFrame();
        });
      }
    };

    const startDetection = async () => {
      setDetectorError(null);
      setDetectorStatus('loading');

      if (!serviceRef.current) {
        serviceRef.current = serviceFactory ? serviceFactory() : new HandLandmarkerService();
      }

      try {
        const result = await serviceRef.current.initialize();
        if (cancelled) return;
        setActiveDelegate(result.delegate);
        setUsedCpuFallback(result.usedCpuFallback);
        setDetectorStatus('ready');
        scheduleNextFrame();
      } catch (err) {
        if (cancelled) return;
        const message =
          err instanceof Error
            ? err.message
            : 'No se pudo cargar el detector local de manos MediaPipe.';
        clearLandmarkCanvas(canvasRef.current);
        setDetectorError(message);
        setDetectorStatus('error');
      }
    };

    void startDetection();

    return () => {
      cancelled = true;
      latestFeatureVectorRef.current = null;
      stabilizer.reset();
      recognitionStabilizer.reset();
      cancelPendingSchedule();
      clearLandmarkCanvas(canvasSnapshot);
    };
  }, [cameraStatus, stream, videoRef, canvasRef, serviceFactory]);

  return {
    detectorStatus,
    detectorError,
    activeDelegate,
    usedCpuFallback,
    latestFrame,
    metrics,
    featureTelemetry,
    recognitionState,
    getLatestValidVector,
    discardRecognitionCandidate,
  };
}
