import { forwardRef, useId, type SelectHTMLAttributes } from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
  helperText?: string;
  error?: string;
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, options, helperText, error, placeholder, id, className, required, ...props },
  ref,
) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const helperId = `${selectId}-helper`;
  const errorId = `${selectId}-error`;

  const describedBy = [error ? errorId : null, helperText ? helperId : null]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={selectId} className="text-sm font-semibold text-[var(--signa-text-primary)]">
        {label}
        {required && (
          <span className="ml-1 text-[var(--signa-error-text)]" aria-hidden="true">
            *
          </span>
        )}
      </label>

      <select
        ref={ref}
        id={selectId}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy || undefined}
        className={cn(
          'min-h-[44px] w-full rounded-[var(--signa-radius-md)] border bg-[var(--signa-surface)] px-3.5 py-2.5 text-base text-[var(--signa-text-primary)] transition-colors',
          error
            ? 'border-[var(--signa-error-border)]'
            : 'border-[var(--signa-border-strong)] hover:border-[var(--signa-primary)]',
          'disabled:cursor-not-allowed disabled:bg-[var(--signa-surface-muted)] disabled:opacity-65',
          className,
        )}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </option>
        ))}
      </select>

      {error && (
        <p
          id={errorId}
          role="alert"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--signa-error-text)]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}

      {helperText && (
        <p id={helperId} className="text-sm text-[var(--signa-text-muted)]">
          {helperText}
        </p>
      )}
    </div>
  );
});
