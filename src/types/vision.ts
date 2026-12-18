/**
 * Contratos TypeScript para cámara local y detección de manos con MediaPipe Hand Landmarker.
 *
 * PRIVACIDAD Y ALCANCE (Entregas 1.3 reducida, 2.1 y 2.2):
 * - Todos los resultados se mantienen exclusivamente en memoria volátil durante la sesión activa.
 * - No se persisten imágenes, fotogramas, videos ni landmarks en disco, IndexedDB ni Supabase.
 * - Relación futura con ADR-004: cada mano expone 21 puntos 3D normalizados (x, y, z) y lateralidad
 *   orientativa de MediaPipe; en la siguiente entrega de visión (2.3) se evaluará su transformación
 *   al vector preliminar de 133 características (intra-mano + presencia + relación inter-manual)
 *   una vez validados orden de manos, invariancias y paridad Python/TypeScript.
 */

export type CameraStatus =
  'idle' | 'requesting' | 'active' | 'paused' | 'denied' | 'not_found' | 'error';

export type CameraFacingMode = 'user' | 'environment';

export type CameraErrorCode =
  | 'PERMISSION_DENIED'
  | 'NOT_FOUND'
  | 'DEVICE_IN_USE'
  | 'INSECURE_CONTEXT'
  | 'UNSUPPORTED_BROWSER'
  | 'OVERCONSTRAINED'
  | 'UNKNOWN_ERROR';

export interface CameraErrorInfo {
  code: CameraErrorCode;
  message: string;
}

export interface LandmarkPoint3D {
  /** Coordenada horizontal normalizada [0, 1] en el espacio original del detector (sin espejado UI). */
  x: number;
  /** Coordenada vertical normalizada [0, 1] en el espacio original del detector. */
  y: number;
  /** Profundidad relativa estimada respecto a la muñeca (landmark 0). */
  z: number;
}

export type HandednessLabel = 'Left' | 'Right' | 'Unknown';

export interface DetectedHand {
  /** Índice de detección en el fotograma actual (0 o 1). */
  handIndex: number;
  /** Etiqueta de lateralidad reportada por MediaPipe (orientativa, no lingüística). */
  handedness: HandednessLabel;
  /** Puntaje técnico de lateralidad reportado por MediaPipe (0–1), distinto de confianza lingüística. */
  handednessScore: number;
  /** 21 puntos 3D en coordenadas normalizadas de imagen sin alterar por el espejo visual. */
  landmarks: readonly LandmarkPoint3D[];
  /** 21 puntos 3D en coordenadas de mundo (metros aproximados) cuando MediaPipe los provee. */
  worldLandmarks?: readonly LandmarkPoint3D[];
}

export type HandLandmarkerStatus = 'idle' | 'loading' | 'ready' | 'error';

export type HandLandmarkerDelegate = 'GPU' | 'CPU';

export interface HandLandmarkerTechnicalConfig {
  /** Ruta local del fileset WASM (sin CDN en ejecución). */
  wasmRootPath: string;
  /** Ruta local del modelo oficial hand_landmarker.task. */
  modelAssetPath: string;
  /** Máximo de manos detectadas simultáneamente (soporte para señas de 1 o 2 manos). */
  numHands: 1 | 2;
  /** Parámetro técnico ajustable de MediaPipe (no umbral de clasificación lingüística). */
  minHandDetectionConfidence: number;
  /** Parámetro técnico ajustable de MediaPipe (no umbral de clasificación lingüística). */
  minHandPresenceConfidence: number;
  /** Parámetro técnico ajustable de MediaPipe (no umbral de clasificación lingüística). */
  minTrackingConfidence: number;
}

export interface VisionPerformanceMetrics {
  /** FPS reales de fotogramas nuevos observados en el elemento <video>. */
  videoFps: number | null;
  /** FPS efectivos de fotogramas procesados por HandLandmarker. */
  processingFps: number | null;
  /** Duración de la última llamada detectForVideo de MediaPipe en milisegundos. */
  lastProcessingTimeMs: number | null;
  /** Duración de la última extracción y normalización de características en milisegundos. */
  lastFeatureExtractionTimeMs: number | null;
}

export interface HandDetectionFrame {
  /** Marca temporal monotónica en milisegundos usada en detectForVideo. */
  timestampMs: number;
  /** Número real de manos detectadas en el fotograma (0, 1 o 2). */
  handCount: 0 | 1 | 2;
  /** Manos detectadas con sus 21 landmarks crudos (sin espejar). */
  hands: readonly DetectedHand[];
  /** Estado actual del detector MediaPipe. */
  detectorStatus: HandLandmarkerStatus;
  /** Delegate activo realmente inicializado (GPU o fallback CPU). */
  activeDelegate: HandLandmarkerDelegate | null;
}
