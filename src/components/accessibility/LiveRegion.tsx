import type { ReactNode } from 'react';

export interface LiveRegionProps {
  message: string;
  politeness?: 'polite' | 'assertive';
  className?: string;
  children?: ReactNode;
}

/**
 * Región viva ARIA para anunciar estados y confirmaciones a lectores de pantalla sin depender del sonido.
 */
export function LiveRegion({
  message,
  politeness = 'polite',
  className = 'sr-only',
  children,
}: LiveRegionProps) {
  return (
    <div role="status" aria-live={politeness} aria-atomic="true" className={className}>
      {message}
      {children}
    </div>
  );
}
