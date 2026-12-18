import { AlertTriangle, Check, Cpu, HelpCircle, Sparkles, XCircle } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { FEATURE_VECTOR_DIMENSION } from '@/features/recognition/vision/featureExtractor';
import type {
  FeatureDiagnosticCounters,
  FeatureExtractionTelemetry,
  FeatureRejectionReason,
  FeatureVisualStatus,
} from '@/types/features';
import type { RecognitionDisplayState } from '@/types/recognition';
import { ConfidenceIndicator } from './ConfidenceIndicator';

export interface RecognitionResultProps {
  state: RecognitionDisplayState;
  featureTelemetry?: FeatureExtractionTelemetry;
}

const VISUAL_STATUS_LABELS: Record<FeatureVisualStatus, string> = {
  camera_off: 'Cámara desactivada',
  waiting_hands: 'En espera de manos',
  valid: 'Vector válido',
  unstable: 'Detección inestable',
  temporarily_invalid: 'Entrada temporalmente no válida',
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
 * Panel principal de resultado del reconocimiento, confianza y confirmación manual.
 * No emite ni simula predicciones reales mientras el modelo no esté integrado.
 * Nunca muestra coordenadas crudas de una persona ni porcentajes de confianza lingüística.
 */
export function RecognitionResult({ state, featureTelemetry }: RecognitionResultProps) {
  const isUnknown = state.status === 'unknown_or_uncertain';
  const hasConfirmableSign = false;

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
          <Badge variant="neutral" icon={<Sparkles className="h-3.5 w-3.5" />}>
            En espera
          </Badge>
        </div>

        {/* Caja prominente del resultado */}
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-dashed border-[var(--signa-border-strong)] bg-[var(--signa-surface-muted)] px-4 py-6 text-center"
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--signa-text-muted)]">
            Resultado actual
          </p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight text-[var(--signa-text-primary)]">
            {state.label ?? 'Reconocimiento de señas pendiente'}
          </p>
          <p className="mt-1.5 text-sm text-[var(--signa-text-muted)]">{state.helperText}</p>
        </div>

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

        {/* Estado compacto para gestos desconocidos o inciertos */}
        <div
          role="note"
          className="flex items-start gap-2.5 rounded-xl border border-[var(--signa-warning-border)]/45 bg-[var(--signa-warning-bg)] px-3.5 py-3 text-xs sm:text-sm text-[var(--signa-warning-text)]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="leading-snug">
            <strong>Seña desconocida o incierta:</strong>{' '}
            {isUnknown
              ? 'El gesto actual no coincide con suficiente certeza.'
              : 'Cuando el reconocimiento esté activo, los gestos fuera del vocabulario se indicarán como no reconocidos en lugar de adivinar.'}
          </p>
        </div>

        <ConfidenceIndicator
          confidencePercent={state.confidencePercent}
          level={state.confidenceLevel}
        />
      </div>

      {/* Confirmación manual */}
      <div className="space-y-2.5 pt-2 border-t border-[var(--signa-border)]">
        <div className="flex flex-wrap gap-2.5">
          <Button
            variant="primary"
            disabled={!hasConfirmableSign}
            leftIcon={<Check className="h-4 w-4" />}
            fullWidth
            className="sm:w-auto sm:flex-1"
            aria-describedby="confirm-sign-note"
          >
            Confirmar y agregar al mensaje
          </Button>
          <Button
            variant="outline"
            disabled={!hasConfirmableSign}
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
          <span>Ninguna seña se agregará al mensaje sin tu confirmación manual.</span>
        </p>
      </div>
    </Card>
  );
}
