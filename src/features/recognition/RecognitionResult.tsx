import { Check, HelpCircle, Sparkles, XCircle } from 'lucide-react';
import { Alert, Badge, Button, Card } from '@/components/ui';
import type { RecognitionDisplayState } from '@/types/recognition';
import { ConfidenceIndicator } from './ConfidenceIndicator';

export interface RecognitionResultProps {
  state: RecognitionDisplayState;
}

/**
 * Panel visual de seña reconocida, estado desconocido/incierto y botón de confirmación manual.
 * Entrega 1.1: No emite ni simula predicciones reales.
 */
export function RecognitionResult({ state }: RecognitionResultProps) {
  const isUnknown = state.status === 'unknown_or_uncertain';
  const hasConfirmableSign = false; // Entrega 1.1: sin inferencia activa

  return (
    <Card as="section" aria-labelledby="recognition-result-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="recognition-result-heading"
          className="text-lg font-bold text-[var(--signa-text-primary)]"
        >
          Seña reconocida
        </h2>
        <Badge variant="neutral" icon={<Sparkles className="h-3.5 w-3.5" />}>
          Modelo ONNX pendiente (Fase 5)
        </Badge>
      </div>

      {/* Área de lectura principal */}
      <div
        role="status"
        aria-live="polite"
        className="rounded-[var(--signa-radius-md)] border border-dashed border-[var(--signa-border-strong)] bg-[var(--signa-surface-muted)] p-5 text-center"
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--signa-text-muted)]">
          Resultado actual
        </p>
        <p className="mt-2 text-xl sm:text-2xl font-extrabold text-[var(--signa-text-primary)]">
          {state.label ?? 'Sin detección activa'}
        </p>
        <p className="mt-1.5 text-sm text-[var(--signa-text-muted)]">{state.helperText}</p>
      </div>

      {/* Estado visual explícito de predicción desconocida o incierta */}
      <Alert variant="warning" title="Estado ante señas desconocidas o inciertas" role="note">
        {isUnknown
          ? 'Seña no reconocida o resultado incierto. El gesto no superaría los umbrales de confianza calibrados.'
          : 'Cuando el modelo ONNX esté activo, cualquier gesto fuera del vocabulario validado de LSEC se mostrará como "Seña no reconocida / Resultado incierto" en lugar de forzar una palabra errónea.'}
      </Alert>

      <ConfidenceIndicator
        confidencePercent={state.confidencePercent}
        level={state.confidenceLevel}
      />

      {/* Confirmación manual obligatoria (deshabilitada sin inferencia real) */}
      <div className="flex flex-wrap gap-2.5 pt-1">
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
        <span>
          Regla RN12: ninguna seña se añadirá al mensaje automáticamente sin tu confirmación manual.
        </span>
      </p>
    </Card>
  );
}
