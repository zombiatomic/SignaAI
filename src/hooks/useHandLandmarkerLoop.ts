import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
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
  /** Devuelve únicamente el vector técnicamente válido del fotograma actual o null si fue inválido/limpiado. */
  getLatestValidVector: () => Float32Array | null;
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
 * Hook que conecta el flujo de video activo con MediaPipe HandLandmarker y el Canvas superpuesto.
 * - Inicializa MediaPipe únicamente cuando la cámara está activa (nunca al cargar la página).
 * - Evita reprocesar fotogramas repetidos y evita ciclos duplicados.
 * - Mide por separado FPS reales del video, FPS efectivos de procesamiento y tiempo por fotograma.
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

  const serviceRef = useRef<HandLandmarkerService | null>(null);
  // Vector volátil instantáneo en memoria (null inmediatamente ante cualquier fotograma inválido o pausa/detención)
  const latestFeatureVectorRef = useRef<Float32Array | null>(null);
  const stabilizerRef = useRef<ExtractionVisualStabilizer>(new ExtractionVisualStabilizer());
  const mirroredRef = useRef(mirrored);
  mirroredRef.current = mirrored;

  const getLatestValidVector = useCallback(() => latestFeatureVectorRef.current, []);

  // Liberación definitiva del detector, estabilizador y vector temporal al desmontar la pantalla
  useEffect(() => {
    const stabilizer = stabilizerRef.current;
    return () => {
      latestFeatureVectorRef.current = null;
      stabilizer.reset();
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

    if (!isActive) {
      latestFeatureVectorRef.current = null;
      stabilizer.reset();
      clearLandmarkCanvas(canvasSnapshot);
      setLatestFrame(null);
      setMetrics(EMPTY_METRICS);
      setFeatureTelemetry(createIdleFeatureTelemetry('camera_off'));
      if (cameraStatus === 'idle' || cameraStatus === 'paused') {
        setDetectorError(null);
        setDetectorStatus(serviceRef.current?.isReady() ? 'ready' : 'idle');
      }
      return undefined;
    }

    // Cámara recién activada: estado visual inicial en espera de manos y contadores limpios
    latestFeatureVectorRef.current = null;
    stabilizer.reset();
    setFeatureTelemetry(createIdleFeatureTelemetry('waiting_hands'));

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
          } else {
            // Invalidación inmediata del vector técnico: nunca se reutiliza el fotograma previo
            latestFeatureVectorRef.current = null;
            instantStatus = 'rejected';
            rejectionReason = extracted.reason;
            hasLeft = extracted.presenceMask.hasLeft === 1;
            hasRight = extracted.presenceMask.hasRight === 1;
          }
        } else {
          latestFeatureVectorRef.current = null;
          instantStatus = 'idle';
          rejectionReason = 'NO_HANDS_DETECTED';
        }

        // Estabilización estrictamente visual + contadores agregados en memoria
        const stabilized = stabilizer.update({
          cameraActive: true,
          instantStatus,
          rejectionReason,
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

        // Actualiza React solo cuando cambia el estado visual estabilizado, la cantidad de manos o cada ~200 ms
        if (
          frame.handCount !== lastHandCount ||
          stabilized.visualStatus !== lastVisualStatus ||
          now - lastUiUpdateAt >= 200
        ) {
          lastHandCount = frame.handCount;
          lastVisualStatus = stabilized.visualStatus;
          lastUiUpdateAt = now;
          setLatestFrame(frame);
          setFeatureTelemetry(nextFeatureTelemetry);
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
        clearLandmarkCanvas(canvasEl);
        setFeatureTelemetry(createIdleFeatureTelemetry('camera_off'));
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
    getLatestValidVector,
  };
}
