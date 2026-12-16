import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface PageHeaderProps {
  title: string;
  description?: string;
  badge?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({ title, description, badge, actions, className }: PageHeaderProps) {
  return (
    <header
      className={cn(
        'flex flex-col gap-4 border-b border-[var(--signa-border)] pb-6 sm:flex-row sm:items-end sm:justify-between',
        className,
      )}
    >
      <div className="space-y-2">
        {badge && <div className="flex flex-wrap items-center gap-2">{badge}</div>}
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--signa-text-primary)]">
          {title}
        </h1>
        {description && (
          <p className="max-w-3xl text-sm sm:text-base text-[var(--signa-text-muted)]">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </header>
  );
}
