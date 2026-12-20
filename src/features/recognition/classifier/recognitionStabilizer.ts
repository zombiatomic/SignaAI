import type {
  ExperimentalSignLabel,
  GeometricClassificationResult,
  RecognitionDisplayState,
} from '@/types/recognition';

export interface RecognitionStabilizerConfig {
  /** Tiempo mínimo continuo (ms) que debe sostenerse la misma letra antes de habilitar confirmación. */
  holdDurationMs: number;
  /** Número mínimo de fotogramas consecutivos consistentes antes de habilitar confirmación. */
  minConsistentFrames: number;
}

export const DEFAULT_RECOGNITION_STABILIZER_CONFIG: RecognitionStabilizerConfig = {
  holdDurationMs: 500,
  minConsistentFrames: 4,
};

export function createIdleRecognitionDisplayState(cameraActive: boolean): RecognitionDisplayState {
  return {
    status: cameraActive ? 'waiting_hands' : 'camera_off',
    candidateLabel: null,
    pendingLabel: null,
    stabilityProgress: 0,
    consistentFrames: 0,
    handUsed: null,
    competingLabels: [],
    helperText: cameraActive
      ? 'Coloca una mano frente a la cámara y sostén brevemente una seña experimental (A, E, I, O, U o L).'
      : 'Cámara apagada. Actívala voluntariamente para iniciar el reconocimiento experimental local.',
  };
}

/**
 * Estabilizador temporal del reconocimiento geométrico.
 * - Exige sostener una misma configuración durante un intervalo corto configurable antes de habilitar confirmación.
 * - Nunca retiene predicciones obsoletas cuando la entrada deja de ser válida, se pausa o se detiene la cámara.
 * - Soporta descarte explícito exigiendo volver a sostener limpiamente la seña (o cambiar de gesto).
 */
export class RecognitionStabilizer {
  private readonly config: RecognitionStabilizerConfig;
  private currentLabel: ExperimentalSignLabel | null = null;
  private streakStartedAtMs: number | null = null;
  private consistentFrames = 0;
  private suppressedLabel: ExperimentalSignLabel | null = null;

  constructor(config: Partial<RecognitionStabilizerConfig> = {}) {
    this.config = { ...DEFAULT_RECOGNITION_STABILIZER_CONFIG, ...config };
  }

  reset(): void {
    this.currentLabel = null;
    this.streakStartedAtMs = null;
    this.consistentFrames = 0;
    this.suppressedLabel = null;
  }

  /**
   * Descarta la letra candidata actual y evita que reaparezca de inmediato mientras la mano
   * mantenga exactamente la misma postura sin soltarla.
   */
  discardCurrentCandidate(): void {
    this.suppressedLabel = this.currentLabel;
    this.currentLabel = null;
    this.streakStartedAtMs = null;
    this.consistentFrames = 0;
  }

  update(params: {
    cameraActive: boolean;
    classification: GeometricClassificationResult | null;
    timestampMs: number;
  }): RecognitionDisplayState {
    const { cameraActive, classification, timestampMs } = params;

    if (!cameraActive) {
      this.reset();
      return createIdleRecognitionDisplayState(false);
    }

    if (!classification || classification.status === 'no_hands') {
      this.reset();
      return createIdleRecognitionDisplayState(true);
    }

    if (classification.status === 'invalid_input') {
      this.reset();
      return {
        status: 'invalid_input',
        candidateLabel: null,
        pendingLabel: null,
        stabilityProgress: 0,
        consistentFrames: 0,
        handUsed: null,
        competingLabels: [],
        helperText:
          'Entrada temporalmente no válida. Ajusta la posición de tu mano o la iluminación para estabilizar la detección.',
      };
    }

    if (classification.status === 'ambiguous') {
      this.reset();
      return {
        status: 'ambiguous',
        candidateLabel: null,
        pendingLabel: null,
        stabilityProgress: 0,
        consistentFrames: 0,
        handUsed: classification.handUsed,
        competingLabels: classification.competingLabels,
        helperText: `Configuración ambigua entre ${classification.competingLabels.join(' y ')}. Define con mayor claridad la postura de los dedos.`,
      };
    }

    if (classification.status === 'unknown' || !classification.label) {
      this.reset();
      const twoHandsMessage =
        classification.reason === 'TWO_HANDS_NOT_SUPPORTED'
          ? 'Se detectaron dos manos. Las señas experimentales actuales (A, E, I, O, U, L) utilizan una sola mano.'
          : classification.reason === 'HAND_NOT_UPRIGHT'
            ? 'Gesto no reconocido. Mantén la palma en posición vertical frente a la cámara.'
            : 'Gesto desconocido o fuera del conjunto experimental actual (A, E, I, O, U, L).';

      return {
        status: 'unknown',
        candidateLabel: null,
        pendingLabel: null,
        stabilityProgress: 0,
        consistentFrames: 0,
        handUsed: classification.handUsed,
        competingLabels: [],
        helperText: twoHandsMessage,
      };
    }

    const label = classification.label;

    // Si el usuario descartó esta misma letra, esperar a que retire la mano o cambie de gesto
    if (this.suppressedLabel === label) {
      return {
        status: 'waiting_hands',
        candidateLabel: null,
        pendingLabel: null,
        stabilityProgress: 0,
        consistentFrames: 0,
        handUsed: classification.handUsed,
        competingLabels: [],
        helperText:
          'Letra descartada. Retira brevemente la mano o cambia de postura para detectar una nueva seña.',
      };
    }

    if (this.suppressedLabel !== null && this.suppressedLabel !== label) {
      this.suppressedLabel = null;
    }

    if (this.currentLabel !== label) {
      this.currentLabel = label;
      this.streakStartedAtMs = timestampMs;
      this.consistentFrames = 1;
    } else {
      this.consistentFrames += 1;
    }

    const elapsedMs = Math.max(0, timestampMs - (this.streakStartedAtMs ?? timestampMs));
    const timeRatio =
      this.config.holdDurationMs > 0 ? Math.min(1, elapsedMs / this.config.holdDurationMs) : 1;
    const frameRatio =
      this.config.minConsistentFrames > 0
        ? Math.min(1, this.consistentFrames / this.config.minConsistentFrames)
        : 1;
    const stabilityProgress = Math.round(Math.min(timeRatio, frameRatio) * 100);

    const isStable =
      elapsedMs >= this.config.holdDurationMs &&
      this.consistentFrames >= this.config.minConsistentFrames;

    if (!isStable) {
      return {
        status: 'stabilizing',
        candidateLabel: null,
        pendingLabel: label,
        stabilityProgress,
        consistentFrames: this.consistentFrames,
        handUsed: classification.handUsed,
        competingLabels: [],
        helperText: `Sostén la configuración de «${label}» unos instantes para estabilizar la detección.`,
      };
    }

    return {
      status: 'ready',
      candidateLabel: label,
      pendingLabel: label,
      stabilityProgress: 100,
      consistentFrames: this.consistentFrames,
      handUsed: classification.handUsed,
      competingLabels: [],
      helperText: `Configuración estable para la letra «${label}». Pulsa «Confirmar letra» para agregarla al mensaje.`,
    };
  }
}
