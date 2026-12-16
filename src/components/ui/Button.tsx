import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils/cn';
import { Spinner } from './Spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--signa-primary)] text-white hover:bg-[var(--signa-primary-hover)] active:bg-[var(--signa-primary-active)] border border-transparent shadow-sm',
  secondary:
    'bg-[var(--signa-secondary)] text-white hover:bg-[var(--signa-secondary-hover)] border border-transparent shadow-sm',
  outline:
    'bg-[var(--signa-surface)] text-[var(--signa-text-primary)] border border-[var(--signa-border-strong)] hover:bg-[var(--signa-surface-muted)]',
  ghost:
    'bg-transparent text-[var(--signa-text-primary)] border border-transparent hover:bg-[var(--signa-surface-muted)]',
  danger:
    'bg-[var(--signa-error-base)] text-white hover:bg-[#b91c1c] border border-transparent shadow-sm',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] px-3.5 py-2 text-sm gap-1.5',
  md: 'min-h-[44px] px-4 py-2.5 text-sm sm:text-base gap-2',
  lg: 'min-h-[48px] px-6 py-3 text-base gap-2.5',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    isLoading = false,
    leftIcon,
    rightIcon,
    fullWidth = false,
    disabled,
    className,
    children,
    type = 'button',
    ...props
  },
  ref,
) {
  const isDisabled = disabled || isLoading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      className={cn(
        'inline-flex items-center justify-center rounded-[var(--signa-radius-md)] font-semibold transition-colors cursor-pointer select-none',
        'disabled:cursor-not-allowed disabled:opacity-55',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {isLoading ? (
        <Spinner size="sm" label="Cargando" />
      ) : (
        leftIcon && (
          <span aria-hidden="true" className="shrink-0">
            {leftIcon}
          </span>
        )
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && (
        <span aria-hidden="true" className="shrink-0">
          {rightIcon}
        </span>
      )}
    </button>
  );
});
