import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  as?: 'div' | 'section' | 'article';
}

const PADDING_MAP = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export function Card({
  children,
  padding = 'md',
  as: Component = 'div',
  className,
  ...props
}: CardProps) {
  return (
    <Component className={cn('signa-card', PADDING_MAP[padding], className)} {...props}>
      {children}
    </Component>
  );
}
