export type CameraVisualState = 'inactive' | 'pending_integration' | 'paused';

export type RecognitionVisualState = 'idle' | 'pending_model' | 'unknown_or_uncertain';

export type ConfidenceLevel = 'none' | 'low' | 'medium' | 'high';

export interface RecognitionDisplayState {
  status: RecognitionVisualState;
  label: string | null;
  confidencePercent: number | null;
  confidenceLevel: ConfidenceLevel;
  helperText: string;
}
