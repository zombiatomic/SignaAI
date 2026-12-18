import type { DetectedHand, HandednessLabel } from '@/types/vision';

export type FeatureSchemaVersion = 'signa_lsec_features_v2';

export type FeatureRejectionReason =
  | 'NO_HANDS_DETECTED'
  | 'TOO_MANY_HANDS'
  | 'INCOMPLETE_LANDMARKS'
  | 'NON_FINITE_COORDINATE'
  | 'DEGENERATE_SCALE'
  | 'AMBIGUOUS_HANDEDNESS'
  | 'DUPLICATE_HANDEDNESS'
  | 'INVALID_FRAME_DIMENSIONS';

export type FeatureExtractionStatus = 'idle' | 'valid' | 'rejected';

export type FeatureVisualStatus =
  'camera_off' | 'waiting_hands' | 'valid' | 'unstable' | 'temporarily_invalid';

export interface FeatureDiagnosticCounters {
  /** Total de fotogramas evaluados durante la sesión activa de cámara (solo conteo agregado). */
  framesProcessed: number;
  /** Cantidad de fotogramas que produjeron un vector técnicamente válido. */
  validVectors: number;
  /** Cantidad de fotogramas rechazados (excluyendo ausencia total de manos o incluyendo según motivo). */
  rejectedVectors: number;
  /** Conteo agregado por motivo técnico de rechazo (sin coordenadas ni datos personales). */
  rejectionCounts: Partial<Record<FeatureRejectionReason, number>>;
}

export interface FrameDimensions {
  width: number;
  height: number;
}

export interface FeatureExtractionInput {
  /** Manos detectadas por MediaPipe (en espacio original sin espejado visual). */
  hands: readonly DetectedHand[];
  /** Dimensiones intrínsecas del fotograma de video para corrección de relación de aspecto. */
  frameDimensions?: FrameDimensions;
}

export interface FeatureNormalizationConfig {
  /** Escala mínima admisible de palma para rechazar geometrías degeneradas / división por cero. */
  minPalmScale: number;
  /** Épsilon numérico para razón de escalas inter-manuales. */
  epsilon: number;
  /** Puntaje técnico mínimo de lateralidad reportado por MediaPipe para aceptar una ranura. */
  minHandednessScore: number;
}

export interface HandPresenceMask {
  hasLeft: 0 | 1;
  hasRight: 0 | 1;
}

export interface HandScaleSummary {
  leftScale: number | null;
  rightScale: number | null;
}

export interface ValidFeatureExtractionResult {
  valid: true;
  status: 'valid';
  schemaVersion: FeatureSchemaVersion;
  dimension: 132;
  /** Vector determinista float32 de 132 dimensiones (126 intra-mano + 2 máscara + 4 inter-manual X-Y). */
  vector: Float32Array;
  presenceMask: HandPresenceMask;
  handCount: 1 | 2;
  /** Ranuras asignadas en orden determinista. */
  assignedSlots: readonly Extract<HandednessLabel, 'Left' | 'Right'>[];
  scales: HandScaleSummary;
  aspectRatioApplied: number;
}

export interface RejectedFeatureExtractionResult {
  valid: false;
  status: 'rejected';
  schemaVersion: FeatureSchemaVersion;
  dimension: 132;
  vector: null;
  presenceMask: HandPresenceMask;
  reason: FeatureRejectionReason;
  detail: string;
}

export type FeatureExtractionResult =
  ValidFeatureExtractionResult | RejectedFeatureExtractionResult;

export interface FeatureExtractionTelemetry {
  /** Estado técnico instantáneo del último fotograma (sin suavizado ni reutilización). */
  status: FeatureExtractionStatus;
  /** Estado visual estabilizado para evitar parpadeo en la interfaz. */
  visualStatus: FeatureVisualStatus;
  /** Indica en tiempo real si existe un vector técnicamente válido en memoria ahora mismo. */
  hasValidVectorNow: boolean;
  schemaVersion: FeatureSchemaVersion;
  /** Dimensión fija definida por el contrato versionado activo (permanente, independiente de la validez instantánea). */
  contractDimension: 132;
  hasLeft: boolean;
  hasRight: boolean;
  rejectionReason: FeatureRejectionReason | null;
  lastExtractionTimeMs: number | null;
  /** Contadores agregados en memoria para diagnosticar causas reales de rechazo sin almacenar datos personales. */
  diagnostics: FeatureDiagnosticCounters;
}
