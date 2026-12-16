import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface SidebarItem {
  label: string;
  to: string;
  icon?: ReactNode;
  locked?: boolean;
  badgeText?: string;
}

export interface SidebarProps {
  title: string;
  items: SidebarItem[];
  className?: string;
}

/**
 * Barra lateral reutilizable y accesible para navegación contextual o paneles futuros por rol.
 */
export function Sidebar({ title, items, className }: SidebarProps) {
  return (
    <aside aria-label={title} className={cn('signa-card flex flex-col gap-2 p-4', className)}>
      <p className="px-2 text-xs font-bold uppercase tracking-wider text-[var(--signa-text-muted)]">
        {title}
      </p>
      <nav aria-label={title}>
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-[44px] items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-[var(--signa-primary-subtle)] text-[var(--signa-primary-text)] font-semibold'
                      : 'text-[var(--signa-text-secondary)] hover:bg-[var(--signa-surface-muted)]',
                  )
                }
              >
                <span className="inline-flex items-center gap-2.5 min-w-0">
                  {item.icon && (
                    <span aria-hidden="true" className="shrink-0">
                      {item.icon}
                    </span>
                  )}
                  <span className="truncate">{item.label}</span>
                </span>

                {item.locked ? (
                  <Lock
                    className="h-3.5 w-3.5 shrink-0 text-[var(--signa-text-muted)]"
                    aria-label="Requiere autenticación"
                  />
                ) : (
                  item.badgeText && (
                    <span className="rounded-full bg-[var(--signa-surface-muted)] px-2 py-0.5 text-[11px] font-semibold text-[var(--signa-text-muted)]">
                      {item.badgeText}
                    </span>
                  )
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
