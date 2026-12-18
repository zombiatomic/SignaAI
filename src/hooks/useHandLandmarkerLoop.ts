import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  extractHandFeatures,
  FEATURE_SCHEMA_VERSION,
} from '@/features/recognition/vision/featureExtractor';
import { HandLandmarkerService } from '@/features/recognition/vision/handLandmarkerService';
import {
  clearLandmarkCanvas,
  drawDetectedHandsOnCanvas,
} from '@/features/recognition/vision/landmarkRenderer';
import type { FeatureExtractionTelemetry } from '@/types/features';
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

const EMPTY_FEATURE_TELEMETRY: FeatureExtractionTelemetry = {
  status: 'idle',
  schemaVersion: FEATURE_SCHEMA_VERSION,
  dimension: null,
  hasLeft: false,
  hasRight: false,
  rejectionReason: null,
  lastExtractionTimeMs: null,
};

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
  const [featureTelemetry, setFeatureTelemetry] =
    useState<FeatureExtractionTelemetry>(EMPTY_FEATURE_TELEMETRY);

  const serviceRef = useRef<HandLandmarkerService | null>(null);
  // Vector volátil en memoria únicamente para la futura inferencia local (sin persistencia ni logs)
  const latestFeatureVectorRef = useRef<Float32Array | null>(null);
  const mirroredRef = useRef(mirrored);
  mirroredRef.current = mirrored;

  // Liberación definitiva del detector y del vector temporal al desmontar la pantalla
  useEffect(() => {
    return () => {
      latestFeatureVectorRef.current = null;
      if (serviceRef.current) {
        serviceRef.current.close();
        serviceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const isActive = cameraStatus === 'active' && stream !== null;
    const canvasSnapshot = canvasRef.current;

    if (!isActive) {
      latestFeatureVectorRef.current = null;
      clearLandmarkCanvas(canvasSnapshot);
      setLatestFrame(null);
      setMetrics(EMPTY_METRICS);
      setFeatureTelemetry(EMPTY_FEATURE_TELEMETRY);
      if (cameraStatus === 'idle' || cameraStatus === 'paused') {
        setDetectorError(null);
        setDetectorStatus(serviceRef.current?.isReady() ? 'ready' : 'idle');
      }
      return undefined;
    }

    let cancelled = false;
    let rafId: number | null = null;
    let vfcHandle: number | null = null;
    let lastProcessedVideoTime = -1;

    // Ventanas deslizantes de 1 segundo para FPS de video y FPS efectivos de procesamiento
    const videoFrameTimestamps: number[] = [];
    const processedFrameTimestamps: number[] = [];
    let lastUiUpdateAt = 0;
    let lastHandCount: number = -1;
    let lastFeatureStatus: string = 'idle';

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

        // Extracción y normalización volátil de características únicamente cuando hay manos detectadas
        let nextFeatureTelemetry: FeatureExtractionTelemetry = EMPTY_FEATURE_TELEMETRY;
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
            nextFeatureTelemetry = {
              status: 'valid',
              schemaVersion: extracted.schemaVersion,
              dimension: extracted.dimension,
              hasLeft: extracted.presenceMask.hasLeft === 1,
              hasRight: extracted.presenceMask.hasRight === 1,
              rejectionReason: null,
              lastExtractionTimeMs: extractionMs,
            };
          } else {
            latestFeatureVectorRef.current = null;
            nextFeatureTelemetry = {
              status: 'rejected',
              schemaVersion: extracted.schemaVersion,
              dimension: null,
              hasLeft: extracted.presenceMask.hasLeft === 1,
              hasRight: extracted.presenceMask.hasRight === 1,
              rejectionReason: extracted.reason,
              lastExtractionTimeMs: extractionMs,
            };
          }
        } else {
          latestFeatureVectorRef.current = null;
        }

        // Actualiza estado React inmediatamente ante cambios de estado o cada ~200 ms para evitar re-renders innecesarios
        if (
          frame.handCount !== lastHandCount ||
          nextFeatureTelemetry.status !== lastFeatureStatus ||
          now - lastUiUpdateAt >= 200
        ) {
          lastHandCount = frame.handCount;
          lastFeatureStatus = nextFeatureTelemetry.status;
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
        clearLandmarkCanvas(canvasEl);
        setFeatureTelemetry(EMPTY_FEATURE_TELEMETRY);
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
  };
}
