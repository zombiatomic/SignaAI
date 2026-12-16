import { cn } from '@/utils/cn';

export type ProgressVariant = 'primary' | 'success' | 'warning' | 'error' | 'neutral';

export interface ProgressBarProps {
  value: number | null;
  max?: number;
  label: string;
  valueText?: string;
  variant?: ProgressVariant;
  className?: string;
}

const FILL_MAP: Record<ProgressVariant, string> = {
  primary: 'bg-[var(--signa-primary)]',
  success: 'bg-[var(--signa-success-base)]',
  warning: 'bg-[var(--signa-warning-base)]',
  error: 'bg-[var(--signa-error-base)]',
  neutral: 'bg-[var(--signa-border-strong)]',
};

export function ProgressBar({
  value,
  max = 100,
  label,
  valueText,
  variant = 'primary',
  className,
}: ProgressBarProps) {
  const numericValue = value === null ? 0 : Math.min(Math.max(value, 0), max);
  const percentage = max > 0 ? Math.round((numericValue / max) * 100) : 0;

  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
        <span className="font-semibold text-[var(--signa-text-primary)]">{label}</span>
        <span className="font-medium text-[var(--signa-text-muted)]">
          {valueText ?? (value === null ? 'Sin datos' : `${percentage}%`)}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value === null ? undefined : numericValue}
        aria-valuetext={valueText ?? (value === null ? 'Sin inferencia activa' : `${percentage}%`)}
        className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--signa-surface-muted)] border border-[var(--signa-border)]"
      >
        <div
          className={cn('h-full rounded-full transition-all', FILL_MAP[variant])}
          style={{ width: `${value === null ? 0 : percentage}%` }}
        />
      </div>
    </div>
  );
}
