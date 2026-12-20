import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { LogIn, Menu, X } from 'lucide-react';
import { SignaLogo } from '@/assets/SignaLogo';
import { PwaInstallButton } from '@/components/pwa/PwaInstallButton';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { MAIN_NAV_ITEMS, PUBLIC_ROUTES } from '@/config/routes';
import { cn } from '@/utils/cn';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--signa-border)] bg-[var(--signa-surface)]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to={PUBLIC_ROUTES.home}
          className="inline-flex min-h-[44px] items-center rounded-lg focus-visible:outline-offset-4"
          onClick={() => setMobileOpen(false)}
        >
          <SignaLogo size="sm" />
          <span className="sr-only"> – Ir a la página de inicio</span>
        </Link>

        {/* Navegación escritorio */}
        <nav aria-label="Navegación principal" className="hidden lg:flex items-center gap-1">
          {MAIN_NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === PUBLIC_ROUTES.home}
              className={({ isActive }) =>
                cn(
                  'inline-flex min-h-[44px] items-center rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors',
                  isActive
                    ? 'bg-[var(--signa-primary-subtle)] text-[var(--signa-primary-text)]'
                    : 'text-[var(--signa-text-secondary)] hover:bg-[var(--signa-surface-muted)] hover:text-[var(--signa-text-primary)]',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Acciones escritorio */}
        <div className="hidden lg:flex items-center gap-2">
          <PwaInstallButton />
          <ThemeToggle />
          <Link
            to={PUBLIC_ROUTES.login}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--signa-radius-md)] border border-[var(--signa-border-strong)] bg-[var(--signa-surface)] px-3.5 py-2 text-sm font-semibold text-[var(--signa-text-primary)] hover:bg-[var(--signa-surface-muted)] transition-colors"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>Iniciar sesión</span>
          </Link>
        </div>

        {/* Controles móvil / tableta */}
        <div className="flex lg:hidden items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--signa-radius-md)] border border-[var(--signa-border)] bg-[var(--signa-surface)] text-[var(--signa-text-primary)] hover:bg-[var(--signa-surface-muted)] cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Menú desplegable móvil */}
      {mobileOpen && (
        <nav
          id="mobile-navigation-drawer"
          aria-label="Navegación móvil"
          className="border-t border-[var(--signa-border)] bg-[var(--signa-surface)] px-4 py-3 lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {MAIN_NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === PUBLIC_ROUTES.home}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex min-h-[44px] items-center rounded-lg px-3.5 py-2.5 text-base font-semibold transition-colors',
                      isActive
                        ? 'bg-[var(--signa-primary-subtle)] text-[var(--signa-primary-text)]'
                        : 'text-[var(--signa-text-secondary)] hover:bg-[var(--signa-surface-muted)]',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
            <li className="mt-2 border-t border-[var(--signa-border)] pt-2 space-y-2">
              <PwaInstallButton fullWidth onActionComplete={() => setMobileOpen(false)} />
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to={PUBLIC_ROUTES.login}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[var(--signa-border-strong)] px-3 py-2 text-sm font-semibold text-[var(--signa-text-primary)] hover:bg-[var(--signa-surface-muted)]"
                >
                  Iniciar sesión
                </Link>
                <Link
                  to={PUBLIC_ROUTES.register}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[var(--signa-primary)] px-3 py-2 text-sm font-semibold text-white hover:bg-[var(--signa-primary-hover)]"
                >
                  Registrarse
                </Link>
              </div>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
