import type { ReactNode } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '@/utils/cn';

export type AlertVariant = 'info' | 'success' | 'warning' | 'error';

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  className?: string;
  role?: 'status' | 'alert' | 'note';
}

const ALERT_CONFIG: Record<
  AlertVariant,
  { container: string; icon: typeof Info; defaultRole: 'status' | 'alert' }
> = {
  info: {
    container:
      'bg-[var(--signa-info-bg)] text-[var(--signa-info-text)] border-[var(--signa-info-border)]',
    icon: Info,
    defaultRole: 'status',
  },
  success: {
    container:
      'bg-[var(--signa-success-bg)] text-[var(--signa-success-text)] border-[var(--signa-success-border)]',
    icon: CheckCircle2,
    defaultRole: 'status',
  },
  warning: {
    container:
      'bg-[var(--signa-warning-bg)] text-[var(--signa-warning-text)] border-[var(--signa-warning-border)]',
    icon: AlertTriangle,
    defaultRole: 'status',
  },
  error: {
    container:
      'bg-[var(--signa-error-bg)] text-[var(--signa-error-text)] border-[var(--signa-error-border)]',
    icon: AlertCircle,
    defaultRole: 'alert',
  },
};

export function Alert({ variant = 'info', title, children, className, role }: AlertProps) {
  const config = ALERT_CONFIG[variant];
  const Icon = config.icon;

  return (
    <div
      role={role ?? config.defaultRole}
      className={cn(
        'flex items-start gap-3 rounded-[var(--signa-radius-md)] border-l-4 border p-4 text-sm',
        config.container,
        className,
      )}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-1">
        {title && <p className="font-bold">{title}</p>}
        <div className="leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
