export type CameraVisualState = 'inactive' | 'pending_integration' | 'paused';

export type ExperimentalSignLabel = 'A' | 'E' | 'I' | 'O' | 'U' | 'L';

export type GeometricClassificationStatus =
  'no_hands' | 'invalid_input' | 'matched' | 'unknown' | 'ambiguous';

export type GeometricRejectionReason =
  | 'INVALID_FEATURE_VECTOR'
  | 'NO_HANDS_DETECTED'
  | 'TWO_HANDS_NOT_SUPPORTED'
  | 'HAND_NOT_UPRIGHT'
  | 'NO_RULE_MATCHED'
  | 'AMBIGUOUS_CONFIGURATION';

export interface GeometricClassificationResult {
  status: GeometricClassificationStatus;
  label: ExperimentalSignLabel | null;
  handUsed: 'left' | 'right' | null;
  competingLabels: ExperimentalSignLabel[];
  reason: GeometricRejectionReason | null;
}

export type RecognitionVisualState =
  | 'camera_off'
  | 'waiting_hands'
  | 'stabilizing'
  | 'ready'
  | 'unknown'
  | 'ambiguous'
  | 'invalid_input';

export type ConfidenceLevel = 'none' | 'low' | 'medium' | 'high';

export interface RecognitionDisplayState {
  status: RecognitionVisualState;
  /** Letra candidata confirmable (solo cuando se alcanzó estabilidad temporal). */
  candidateLabel: ExperimentalSignLabel | null;
  /** Letra observada en el fotograma actual durante estabilización (aún no confirmable). */
  pendingLabel: ExperimentalSignLabel | null;
  /** Progreso de estabilidad temporal en [0, 100] (no representa probabilidad ni precisión). */
  stabilityProgress: number;
  /** Cuántos fotogramas consecutivos consistentes lleva la letra actual. */
  consistentFrames: number;
  /** Mano detectada en el reconocimiento actual. */
  handUsed: 'left' | 'right' | null;
  /** Clases en conflicto cuando el estado es ambiguo. */
  competingLabels: ExperimentalSignLabel[];
  /** Mensaje descriptivo claro y honesto del estado actual. */
  helperText: string;
}
