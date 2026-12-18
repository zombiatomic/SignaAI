import type { DetectedHand, HandednessLabel } from '@/types/vision';

export type FeatureSchemaVersion = 'signa_lsec_features_v1';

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
  dimension: 133;
  /** Vector determinista float32 de 133 dimensiones (126 intra-mano + 2 máscara + 5 inter-manual). */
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
  dimension: 133;
  vector: null;
  presenceMask: HandPresenceMask;
  reason: FeatureRejectionReason;
  detail: string;
}

export type FeatureExtractionResult =
  ValidFeatureExtractionResult | RejectedFeatureExtractionResult;

export interface FeatureExtractionTelemetry {
  status: FeatureExtractionStatus;
  schemaVersion: FeatureSchemaVersion;
  dimension: number | null;
  hasLeft: boolean;
  hasRight: boolean;
  rejectionReason: FeatureRejectionReason | null;
  lastExtractionTimeMs: number | null;
}
