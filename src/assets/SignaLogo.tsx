import { cn } from '@/utils/cn';

export interface SignaLogoProps {
  className?: string;
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  sm: { box: 'h-8 w-8', title: 'text-base', sub: 'text-[11px]' },
  md: { box: 'h-10 w-10', title: 'text-lg', sub: 'text-xs' },
  lg: { box: 'h-12 w-12', title: 'text-2xl', sub: 'text-xs' },
};

/**
 * Identificador visual original de Signa AI (SVG geométrico de mano abierta + ondas de comunicación).
 */
export function SignaLogo({ className, showWordmark = true, size = 'md' }: SignaLogoProps) {
  const styles = SIZE_MAP[size];

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className={cn(styles.box, 'shrink-0 rounded-xl shadow-sm')}
      >
        <defs>
          <linearGradient
            id="signa-logo-grad"
            x1="6"
            y1="6"
            x2="58"
            y2="58"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#6D28D9" />
            <stop offset="100%" stopColor="#4F46E5" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="url(#signa-logo-grad)" />
        <path
          d="M22 33V20a2.5 2.5 0 0 1 5 0v10M27 30V16.5a2.5 2.5 0 0 1 5 0V30M32 30V18.5a2.5 2.5 0 0 1 5 0V31M37 31V23a2.5 2.5 0 0 1 5 0v14c0 7.5-5.5 13-12.5 13H28c-6.5 0-11-4.8-11-11.2v-7.3a2.5 2.5 0 0 1 5 0V35"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M46 18c2.8 2.4 4.5 5.9 4.5 9.8"
          stroke="#DDD6FE"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="29.5" cy="16.5" r="2" fill="#FFFFFF" />
        <circle cx="34.5" cy="18.5" r="2" fill="#FFFFFF" />
        <circle cx="24.5" cy="20" r="2" fill="#FFFFFF" />
      </svg>

      {showWordmark && (
        <span className="flex flex-col leading-tight">
          <span
            className={cn(
              styles.title,
              'font-bold tracking-tight text-[var(--signa-text-primary)]',
            )}
          >
            Signa <span className="text-[var(--signa-primary-text)]">AI</span>
          </span>
          <span className={cn(styles.sub, 'font-medium text-[var(--signa-text-muted)]')}>
            LSEC · Ecuador
          </span>
        </span>
      )}
    </span>
  );
}
