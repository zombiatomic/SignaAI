export interface SkipLinkProps {
  targetId?: string;
  label?: string;
}

/**
 * Enlace de salto al contenido principal para navegación eficiente mediante teclado.
 */
export function SkipLink({
  targetId = 'main-content',
  label = 'Saltar al contenido principal',
}: SkipLinkProps) {
  return (
    <a
      href={`#${targetId}`}
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-lg focus:bg-[var(--signa-primary)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
    >
      {label}
    </a>
  );
}
