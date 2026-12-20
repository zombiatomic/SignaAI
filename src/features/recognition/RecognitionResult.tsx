import { AlertTriangle, Check, Cpu, HelpCircle, Info, Sparkles, XCircle } from 'lucide-react';
import { Badge, Button, Card, ProgressBar } from '@/components/ui';
import { EXPERIMENTAL_SIGN_CATALOG } from '@/features/recognition/classifier/geometricSignClassifier';
import { FEATURE_VECTOR_DIMENSION } from '@/features/recognition/vision/featureExtractor';
import type {
  FeatureDiagnosticCounters,
  FeatureExtractionTelemetry,
  FeatureRejectionReason,
  FeatureVisualStatus,
} from '@/types/features';
import type {
  ExperimentalSignLabel,
  RecognitionDisplayState,
  RecognitionVisualState,
} from '@/types/recognition';

export interface RecognitionResultProps {
  state: RecognitionDisplayState;
  featureTelemetry?: FeatureExtractionTelemetry;
  onConfirmLetter?: (letter: ExperimentalSignLabel) => void;
  onDiscardLetter?: () => void;
}

const VISUAL_STATUS_LABELS: Record<FeatureVisualStatus, string> = {
  camera_off: 'Cámara desactivada',
  waiting_hands: 'En espera de manos',
  valid: 'Vector válido',
  unstable: 'Detección inestable',
  temporarily_invalid: 'Entrada temporalmente no válida',
};

const RECOGNITION_BADGE_META: Record<
  RecognitionVisualState,
  { text: string; variant: 'neutral' | 'primary' | 'success' | 'warning' | 'error' }
> = {
  camera_off: { text: 'Cámara apagada', variant: 'neutral' },
  waiting_hands: { text: 'En espera', variant: 'neutral' },
  stabilizing: { text: 'Estabilizando', variant: 'primary' },
  ready: { text: 'Letra lista', variant: 'success' },
  unknown: { text: 'Gesto desconocido', variant: 'warning' },
  ambiguous: { text: 'Configuración ambigua', variant: 'warning' },
  invalid_input: { text: 'Entrada no válida', variant: 'error' },
};

function getTopRejectionReason(
  diagnostics: FeatureDiagnosticCounters,
): { reason: FeatureRejectionReason; count: number } | null {
  let topReason: FeatureRejectionReason | null = null;
  let topCount = 0;

  for (const [reason, count] of Object.entries(diagnostics.rejectionCounts)) {
    if (reason === 'NO_HANDS_DETECTED') continue;
    if (typeof count === 'number' && count > topCount) {
      topReason = reason as FeatureRejectionReason;
      topCount = count;
    }
  }

  return topReason ? { reason: topReason, count: topCount } : null;
}

/**
 * Panel principal de resultado del reconocimiento geométrico experimental,
 * indicador de estabilidad (sin probabilidades estadísticas ficticias) y confirmación manual.
 */
export function RecognitionResult({
  state,
  featureTelemetry,
  onConfirmLetter,
  onDiscardLetter,
}: RecognitionResultProps) {
  const badgeMeta = RECOGNITION_BADGE_META[state.status];
  const hasConfirmableSign = state.status === 'ready' && state.candidateLabel !== null;
  const activeLetter = state.candidateLabel ?? state.pendingLabel;
  const isUnknownOrAmbiguous = state.status === 'unknown' || state.status === 'ambiguous';

  const stabilityBarVariant =
    state.status === 'ready'
      ? 'success'
      : state.status === 'stabilizing'
        ? 'primary'
        : isUnknownOrAmbiguous
          ? 'warning'
          : 'neutral';

  const stabilityValueText =
    state.status === 'ready'
      ? 'Estable (lista para confirmar)'
      : state.status === 'stabilizing'
        ? `Estabilizando (${state.stabilityProgress}%)`
        : state.status === 'unknown'
          ? 'Sin coincidencia'
          : state.status === 'ambiguous'
            ? 'Ambiguo'
            : 'Sin análisis activo';

  return (
    <Card
      as="section"
      aria-labelledby="recognition-result-heading"
      className="flex h-full flex-col justify-between space-y-4 shadow-[var(--signa-shadow-md)]"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="recognition-result-heading"
            className="text-lg font-bold text-[var(--signa-text-primary)]"
          >
            Seña reconocida
          </h2>
          <span data-testid="recognition-status-badge">
            <Badge variant={badgeMeta.variant} icon={<Sparkles className="h-3.5 w-3.5" />}>
              {badgeMeta.text}
            </Badge>
          </span>
        </div>

        {/* Indicación discreta y visible exigida sobre el carácter experimental por reglas */}
        <p
          data-testid="experimental-rules-notice"
          className="inline-flex w-full items-start gap-2 rounded-xl border border-[var(--signa-border)] bg-[var(--signa-surface-muted)] px-3 py-2 text-xs text-[var(--signa-text-secondary)]"
        >
          <Info
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--signa-primary-text)]"
            aria-hidden="true"
          />
          <span>
            Reconocimiento experimental mediante reglas geométricas. Pendiente de validación
            lingüística.
          </span>
        </p>

        {/* Caja prominente del resultado */}
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-dashed border-[var(--signa-border-strong)] bg-[var(--signa-surface-muted)] px-4 py-5 text-center"
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--signa-text-muted)]">
            {hasConfirmableSign
              ? 'Letra candidata estable'
              : state.status === 'stabilizing'
                ? 'Detectando configuración…'
                : 'Resultado actual'}
          </p>
          <p
            data-testid="recognition-candidate-letter"
            className={`mt-2 font-extrabold tracking-tight text-[var(--signa-text-primary)] ${
              activeLetter ? 'text-5xl' : 'text-xl sm:text-2xl'
            }`}
          >
            {activeLetter ??
              (state.status === 'camera_off'
                ? 'Cámara desactivada'
                : state.status === 'unknown'
                  ? 'Gesto desconocido'
                  : state.status === 'ambiguous'
                    ? 'Configuración ambigua'
                    : state.status === 'invalid_input'
                      ? 'Entrada no válida'
                      : 'En espera de una seña')}
          </p>
          <p className="mt-2 text-sm text-[var(--signa-text-muted)]">{state.helperText}</p>
        </div>

        {/* Indicador de estabilidad temporal (sin probabilidades ni porcentajes de precisión) */}
        <div className="space-y-2 rounded-xl border border-[var(--signa-border)] bg-[var(--signa-surface-muted)] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold uppercase tracking-wider text-[var(--signa-text-secondary)]">
              Estabilidad de la postura
            </span>
            <span
              data-testid="recognition-stability-text"
              className="font-semibold text-[var(--signa-text-primary)]"
            >
              {stabilityValueText}
            </span>
          </div>
          <ProgressBar
            label="Indicador de estabilidad temporal"
            value={
              state.status === 'ready' || state.status === 'stabilizing'
                ? state.stabilityProgress
                : null
            }
            valueText={stabilityValueText}
            variant={stabilityBarVariant}
          />
          <p className="text-[11px] text-[var(--signa-text-muted)]">
            Sostén la seña brevemente para habilitar la confirmación. No representa probabilidad
            estadística ni precisión certificada.
          </p>
        </div>

        {/* Estado visible de gesto desconocido o ambiguo */}
        <div
          role="note"
          data-testid="unknown-gesture-note"
          className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm ${
            isUnknownOrAmbiguous
              ? 'border-[var(--signa-warning-border)] bg-[var(--signa-warning-bg)] text-[var(--signa-warning-text)]'
              : 'border-[var(--signa-border)] bg-[var(--signa-surface-muted)] text-[var(--signa-text-muted)]'
          }`}
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="leading-snug">
            <strong>Clases experimentales activas:</strong>{' '}
            {EXPERIMENTAL_SIGN_CATALOG.map((item) => item.label).join(', ')} (una mano).{' '}
            {isUnknownOrAmbiguous
              ? 'El gesto actual se marcó como desconocido o ambiguo para evitar adivinar.'
              : 'Cualquier gesto fuera de estas configuraciones se reporta como desconocido.'}
          </p>
        </div>

        {/* Ayuda contextual discreta con recomendaciones generales de captura */}
        <details className="rounded-xl border border-[var(--signa-border)] bg-[var(--signa-surface-muted)] px-3.5 py-2 text-xs text-[var(--signa-text-secondary)]">
          <summary className="flex min-h-[36px] cursor-pointer items-center font-semibold text-[var(--signa-text-primary)]">
            Recomendaciones para mejorar la detección
          </summary>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 pb-1 text-[var(--signa-text-muted)]">
            <li>Mostrar una sola mano frente a la cámara.</li>
            <li>Mantener los dedos visibles y evitar cubrir las yemas.</li>
            <li>Mantener una iluminación frontal adecuada.</li>
            <li>Sostener brevemente la configuración hasta habilitar la confirmación.</li>
            <li>Ajustar ligeramente el ángulo de la mano si no se reconoce a la primera.</li>
          </ul>
        </details>

        {/* Indicador técnico discreto de extracción de características (sin coordenadas ni datos personales) */}
        {featureTelemetry && (
          <div
            aria-label="Estado técnico de extracción de características"
            className="rounded-xl border border-[var(--signa-border)] bg-[var(--signa-surface-muted)] px-3.5 py-3 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--signa-text-primary)]">
                <Cpu className="h-3.5 w-3.5 text-[var(--signa-primary-text)]" aria-hidden="true" />
                <span>Extracción de características</span>
              </span>
              <span
                data-testid="feature-extraction-status"
                className="font-medium text-[var(--signa-text-primary)]"
              >
                {VISUAL_STATUS_LABELS[featureTelemetry.visualStatus]}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[var(--signa-text-muted)]">
              <span>
                Contrato:{' '}
                <strong
                  data-testid="feature-vector-dimension"
                  className="text-[var(--signa-text-primary)]"
                >
                  {featureTelemetry.contractDimension ?? FEATURE_VECTOR_DIMENSION} float32
                </strong>
              </span>
              <span>
                Extracción:{' '}
                <strong
                  data-testid="feature-extraction-ms"
                  className="text-[var(--signa-text-primary)]"
                >
                  {featureTelemetry.lastExtractionTimeMs !== null
                    ? `${featureTelemetry.lastExtractionTimeMs} ms`
                    : '—'}
                </strong>
              </span>
            </div>

            {featureTelemetry.diagnostics.framesProcessed > 0 && (
              <div
                data-testid="feature-diagnostics-summary"
                className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--signa-border)] pt-2 text-[11px] text-[var(--signa-text-muted)]"
              >
                <span>
                  Válidos: <strong>{featureTelemetry.diagnostics.validVectors}</strong>
                </span>
                <span>
                  Rechazados: <strong>{featureTelemetry.diagnostics.rejectedVectors}</strong>
                </span>
                {(() => {
                  const topRejection = getTopRejectionReason(featureTelemetry.diagnostics);
                  return topRejection ? (
                    <span>
                      Motivo frecuente: <code>{topRejection.reason}</code> ({topRejection.count})
                    </span>
                  ) : null;
                })()}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Confirmación manual */}
      <div className="space-y-2.5 border-t border-[var(--signa-border)] pt-2">
        <div className="flex flex-wrap gap-2.5">
          <Button
            variant="primary"
            disabled={!hasConfirmableSign}
            onClick={() => {
              if (state.candidateLabel) {
                onConfirmLetter?.(state.candidateLabel);
              }
            }}
            leftIcon={<Check className="h-4 w-4" />}
            fullWidth
            className="sm:w-auto sm:flex-1"
            aria-describedby="confirm-sign-note"
          >
            {hasConfirmableSign ? `Confirmar letra «${state.candidateLabel}»` : 'Confirmar letra'}
          </Button>
          <Button
            variant="outline"
            disabled={!hasConfirmableSign}
            onClick={() => onDiscardLetter?.()}
            leftIcon={<XCircle className="h-4 w-4" />}
            className="w-full sm:w-auto"
          >
            Descartar
          </Button>
        </div>

        <p
          id="confirm-sign-note"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--signa-text-muted)]"
        >
          <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Ninguna letra se agregará al mensaje sin tu confirmación manual.</span>
        </p>
      </div>
    </Card>
  );
}
