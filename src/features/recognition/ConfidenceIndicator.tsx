import { HelpCircle, ShieldAlert } from 'lucide-react';
import { Badge, ProgressBar } from '@/components/ui';
import type { ConfidenceLevel } from '@/types/recognition';

export interface ConfidenceIndicatorProps {
  confidencePercent: number | null;
  level: ConfidenceLevel;
}

const LEVEL_META: Record<
  ConfidenceLevel,
  {
    text: string;
    badgeVariant: 'neutral' | 'warning' | 'success' | 'error';
    barVariant: 'neutral' | 'warning' | 'success' | 'error';
  }
> = {
  none: { text: 'Sin inferencia activa', badgeVariant: 'neutral', barVariant: 'neutral' },
  low: { text: 'Incierta / Rechazada', badgeVariant: 'warning', barVariant: 'warning' },
  medium: { text: 'Confianza media (orientativa)', badgeVariant: 'warning', barVariant: 'warning' },
  high: { text: 'Confianza alta (orientativa)', badgeVariant: 'success', barVariant: 'success' },
};

/**
 * Indicador visual de confianza del modelo.
 * Nunca muestra porcentajes inventados cuando no hay inferencia real.
 */
export function ConfidenceIndicator({ confidencePercent, level }: ConfidenceIndicatorProps) {
  const meta = LEVEL_META[level];

  return (
    <div className="space-y-2.5 rounded-[var(--signa-radius-md)] border border-[var(--signa-border)] bg-[var(--signa-surface-muted)] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--signa-text-secondary)]">
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
          <span>Indicador de confianza del modelo</span>
        </span>
        <Badge variant={meta.badgeVariant}>{meta.text}</Badge>
      </div>

      <ProgressBar
        label="Confianza estadística estimada"
        value={confidencePercent}
        valueText={confidencePercent === null ? 'No disponible (Fase 5)' : `${confidencePercent}%`}
        variant={meta.barVariant}
      />

      <p className="inline-flex items-start gap-1.5 text-xs text-[var(--signa-text-muted)]">
        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>
          Este indicador será exclusivamente orientativo cuando el modelo ONNX esté entrenado y no
          constituye garantía absoluta de exactitud lingüística.
        </span>
      </p>
    </div>
  );
}
