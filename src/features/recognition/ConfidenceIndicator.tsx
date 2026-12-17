import { Gauge, ShieldAlert } from 'lucide-react';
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
  none: { text: 'Sin análisis activo', badgeVariant: 'neutral', barVariant: 'neutral' },
  low: { text: 'Incierta / No reconocida', badgeVariant: 'warning', barVariant: 'warning' },
  medium: { text: 'Confianza media', badgeVariant: 'warning', barVariant: 'warning' },
  high: { text: 'Confianza alta', badgeVariant: 'success', barVariant: 'success' },
};

/**
 * Indicador visual de confianza orientativa del reconocimiento.
 * Nunca muestra porcentajes inventados cuando no existe inferencia real.
 */
export function ConfidenceIndicator({ confidencePercent, level }: ConfidenceIndicatorProps) {
  const meta = LEVEL_META[level];

  return (
    <div className="space-y-2.5 rounded-xl border border-[var(--signa-border)] bg-[var(--signa-surface-muted)] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--signa-text-secondary)]">
          <Gauge className="h-4 w-4" aria-hidden="true" />
          <span>Nivel de confianza</span>
        </span>
        <Badge variant={meta.badgeVariant}>{meta.text}</Badge>
      </div>

      <ProgressBar
        label="Confianza estimada"
        value={confidencePercent}
        valueText={confidencePercent === null ? 'No disponible aún' : `${confidencePercent}%`}
        variant={meta.barVariant}
      />

      <p className="inline-flex items-start gap-1.5 text-xs text-[var(--signa-text-muted)]">
        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Indicador orientativo; no representa una garantía absoluta de exactitud.</span>
      </p>
    </div>
  );
}
