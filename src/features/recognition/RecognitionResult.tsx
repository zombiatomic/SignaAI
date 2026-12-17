import { AlertTriangle, Check, HelpCircle, Sparkles, XCircle } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import type { RecognitionDisplayState } from '@/types/recognition';
import { ConfidenceIndicator } from './ConfidenceIndicator';

export interface RecognitionResultProps {
  state: RecognitionDisplayState;
}

/**
 * Panel principal de resultado del reconocimiento, confianza y confirmación manual.
 * No emite ni simula predicciones reales mientras el modelo no esté integrado.
 */
export function RecognitionResult({ state }: RecognitionResultProps) {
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
            {state.label ?? 'Sin detección activa'}
          </p>
          <p className="mt-1.5 text-sm text-[var(--signa-text-muted)]">{state.helperText}</p>
        </div>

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
