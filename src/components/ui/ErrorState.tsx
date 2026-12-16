import type { ReactNode } from 'react';
import { AlertOctagon } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface ErrorStateProps {
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function ErrorState({ title, description, action, className }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center rounded-[var(--signa-radius-lg)] border border-[var(--signa-error-border)] bg-[var(--signa-error-bg)] px-6 py-8 text-center text-[var(--signa-error-text)]',
        className,
      )}
    >
      <AlertOctagon className="mb-3 h-10 w-10" aria-hidden="true" />
      <h3 className="text-base sm:text-lg font-bold">{title}</h3>
      <p className="mt-2 max-w-md text-sm sm:text-base">{description}</p>
      {action && <div className="mt-5 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
