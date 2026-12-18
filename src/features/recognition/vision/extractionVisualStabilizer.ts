import type {
  FeatureDiagnosticCounters,
  FeatureExtractionStatus,
  FeatureRejectionReason,
  FeatureVisualStatus,
} from '@/types/features';

export interface VisualStabilizerConfig {
  /** Ventana temporal corta (ms) para detectar alternancia rápida entre válido y rechazado. */
  instabilityWindowMs: number;
  /** Tiempo continuo de rechazo (ms) para pasar de detección inestable a entrada temporalmente no válida. */
  invalidConfirmMs: number;
  /** Margen breve (ms) ante pérdida momentánea de manos justo después de fotogramas válidos. */
  noHandsGraceMs: number;
  /** Fotogramas válidos consecutivos necesarios para volver a estado estable tras inestabilidad. */
  stableRecoveryFrames: number;
}

/**
 * Parámetros justificados de estabilización visual (solo presentación):
 * - A 17–30 FPS, 350 ms equivale a ~6–10 fotogramas: absorbe parpadeos de 1–3 fotogramas
 *   (p. ej. lateralidad duplicada o caída puntual de score) sin ocultar fallos persistentes
 *   ni introducir retardo perceptible.
 * - NUNCA modifica la validez técnica instantánea ni reutiliza vectores obsoletos.
 */
export const DEFAULT_VISUAL_STABILIZER_CONFIG: Readonly<VisualStabilizerConfig> = {
  instabilityWindowMs: 350,
  invalidConfirmMs: 350,
  noHandsGraceMs: 180,
  stableRecoveryFrames: 3,
};

interface RecentFrameSample {
  timestampMs: number;
  outcome: 'valid' | 'rejected' | 'no_hands';
}

export function createEmptyDiagnosticCounters(): FeatureDiagnosticCounters {
  return {
    framesProcessed: 0,
    validVectors: 0,
    rejectedVectors: 0,
    rejectionCounts: {},
  };
}

/**
 * Máquina de estados pura para estabilizar el indicador visual de extracción
 * y llevar contadores agregados de diagnóstico en memoria (sin coordenadas ni datos personales).
 */
export class ExtractionVisualStabilizer {
  private readonly config: VisualStabilizerConfig;
  private recentSamples: RecentFrameSample[] = [];
  private consecutiveValidFrames = 0;
  private continuousRejectionStartMs: number | null = null;
  private lastValidAtMs: number | null = null;
  private counters: FeatureDiagnosticCounters = createEmptyDiagnosticCounters();

  constructor(config: Partial<VisualStabilizerConfig> = {}) {
    this.config = { ...DEFAULT_VISUAL_STABILIZER_CONFIG, ...config };
  }

  public reset(): FeatureVisualStatus {
    this.recentSamples = [];
    this.consecutiveValidFrames = 0;
    this.continuousRejectionStartMs = null;
    this.lastValidAtMs = null;
    this.counters = createEmptyDiagnosticCounters();
    return 'camera_off';
  }

  public getDiagnosticsSnapshot(): FeatureDiagnosticCounters {
    return {
      framesProcessed: this.counters.framesProcessed,
      validVectors: this.counters.validVectors,
      rejectedVectors: this.counters.rejectedVectors,
      rejectionCounts: { ...this.counters.rejectionCounts },
    };
  }

  public update(params: {
    cameraActive: boolean;
    instantStatus: FeatureExtractionStatus;
    rejectionReason: FeatureRejectionReason | null;
    timestampMs: number;
  }): { visualStatus: FeatureVisualStatus; diagnostics: FeatureDiagnosticCounters } {
    const { cameraActive, instantStatus, rejectionReason, timestampMs } = params;

    if (!cameraActive) {
      this.reset();
      return {
        visualStatus: 'camera_off',
        diagnostics: this.getDiagnosticsSnapshot(),
      };
    }

    this.counters.framesProcessed += 1;

    // Poda de ventana deslizante corta
    const cutoff = timestampMs - this.config.instabilityWindowMs;
    while (this.recentSamples.length > 0 && (this.recentSamples[0]?.timestampMs ?? 0) < cutoff) {
      this.recentSamples.shift();
    }

    if (instantStatus === 'valid') {
      this.counters.validVectors += 1;
      this.consecutiveValidFrames += 1;
      this.continuousRejectionStartMs = null;
      this.lastValidAtMs = timestampMs;
      this.recentSamples.push({ timestampMs, outcome: 'valid' });

      const hadRecentRejection = this.recentSamples.some((s) => s.outcome === 'rejected');
      const visualStatus: FeatureVisualStatus =
        hadRecentRejection && this.consecutiveValidFrames < this.config.stableRecoveryFrames
          ? 'unstable'
          : 'valid';

      return {
        visualStatus,
        diagnostics: this.getDiagnosticsSnapshot(),
      };
    }

    // Fotograma sin manos detectadas
    if (instantStatus === 'idle' || rejectionReason === 'NO_HANDS_DETECTED') {
      this.consecutiveValidFrames = 0;
      this.continuousRejectionStartMs = null;
      this.recentSamples.push({ timestampMs, outcome: 'no_hands' });

      if (rejectionReason === 'NO_HANDS_DETECTED') {
        this.counters.rejectionCounts.NO_HANDS_DETECTED =
          (this.counters.rejectionCounts.NO_HANDS_DETECTED ?? 0) + 1;
      }

      const recentlyHadValid =
        this.lastValidAtMs !== null &&
        timestampMs - this.lastValidAtMs <= this.config.noHandsGraceMs;
      const visualStatus: FeatureVisualStatus = recentlyHadValid ? 'unstable' : 'waiting_hands';

      return {
        visualStatus,
        diagnostics: this.getDiagnosticsSnapshot(),
      };
    }

    // Fotograma rechazado con manos presentes (lateralidad duplicada/ambigua, escala degenerada, etc.)
    this.counters.rejectedVectors += 1;
    this.consecutiveValidFrames = 0;
    if (rejectionReason) {
      this.counters.rejectionCounts[rejectionReason] =
        (this.counters.rejectionCounts[rejectionReason] ?? 0) + 1;
    }
    this.recentSamples.push({ timestampMs, outcome: 'rejected' });

    if (this.continuousRejectionStartMs === null) {
      this.continuousRejectionStartMs = timestampMs;
    }

    const rejectionDuration = timestampMs - this.continuousRejectionStartMs;
    const hadRecentValid = this.recentSamples.some((s) => s.outcome === 'valid');

    const visualStatus: FeatureVisualStatus =
      hadRecentValid && rejectionDuration < this.config.invalidConfirmMs
        ? 'unstable'
        : 'temporarily_invalid';

    return {
      visualStatus,
      diagnostics: this.getDiagnosticsSnapshot(),
    };
  }
}
