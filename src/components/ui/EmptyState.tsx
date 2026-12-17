import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
  headingAs?: 'h1' | 'h2' | 'h3';
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
  headingAs: Heading = 'h3',
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-[var(--signa-radius-lg)] border border-dashed border-[var(--signa-border-strong)] bg-[var(--signa-surface-muted)] px-6 py-10 text-center',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--signa-primary-subtle)] text-[var(--signa-primary-text)]"
      >
        {icon ?? <Inbox className="h-6 w-6" />}
      </div>
      <Heading className="text-base sm:text-lg font-bold text-[var(--signa-text-primary)]">
        {title}
      </Heading>
      <p className="mt-2 max-w-md text-sm sm:text-base text-[var(--signa-text-muted)]">
        {description}
      </p>
      {action && <div className="mt-5 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
