import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type BadgeVariant = 'neutral' | 'primary' | 'secondary' | 'success' | 'warning' | 'error';

export interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  icon?: ReactNode;
  className?: string;
}

const VARIANT_MAP: Record<BadgeVariant, string> = {
  neutral:
    'bg-[var(--signa-surface-muted)] text-[var(--signa-text-secondary)] border-[var(--signa-border)]',
  primary:
    'bg-[var(--signa-primary-subtle)] text-[var(--signa-primary-text)] border-[var(--signa-primary)]/30',
  secondary:
    'bg-[var(--signa-secondary-subtle)] text-[var(--signa-secondary-text)] border-[var(--signa-secondary)]/30',
  success:
    'bg-[var(--signa-success-bg)] text-[var(--signa-success-text)] border-[var(--signa-success-border)]/50',
  warning:
    'bg-[var(--signa-warning-bg)] text-[var(--signa-warning-text)] border-[var(--signa-warning-border)]/50',
  error:
    'bg-[var(--signa-error-bg)] text-[var(--signa-error-text)] border-[var(--signa-error-border)]/50',
};

export function Badge({ children, variant = 'neutral', icon, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold leading-tight',
        VARIANT_MAP[variant],
        className,
      )}
    >
      {icon && (
        <span aria-hidden="true" className="shrink-0">
          {icon}
        </span>
      )}
      <span>{children}</span>
    </span>
  );
}
