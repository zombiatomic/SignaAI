import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { SignaLogo } from '@/assets/SignaLogo';
import { APP_CONFIG } from '@/config/appConfig';
import { PUBLIC_ROUTES } from '@/config/routes';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[var(--signa-border)] bg-[var(--signa-surface)]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <SignaLogo size="sm" />
            <p className="text-sm font-medium text-[var(--signa-text-secondary)]">
              {APP_CONFIG.slogan}
            </p>
            <p className="text-xs leading-relaxed text-[var(--signa-text-muted)]">
              Proyecto académico y experimental enfocado exclusivamente en señas estáticas aisladas
              de la Lengua de Señas Ecuatoriana (LSEC). No sustituye a intérpretes profesionales.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--signa-text-primary)]">
              Navegación pública
            </h2>
            <ul className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
              <li>
                <Link
                  to={PUBLIC_ROUTES.recognition}
                  className="text-[var(--signa-text-secondary)] hover:text-[var(--signa-primary-text)] underline-offset-4 hover:underline"
                >
                  Reconocimiento
                </Link>
              </li>
              <li>
                <Link
                  to={PUBLIC_ROUTES.library}
                  className="text-[var(--signa-text-secondary)] hover:text-[var(--signa-primary-text)] underline-offset-4 hover:underline"
                >
                  Biblioteca LSEC
                </Link>
              </li>
              <li>
                <Link
                  to={PUBLIC_ROUTES.learning}
                  className="text-[var(--signa-text-secondary)] hover:text-[var(--signa-primary-text)] underline-offset-4 hover:underline"
                >
                  Modo aprendizaje
                </Link>
              </li>
              <li>
                <Link
                  to={PUBLIC_ROUTES.about}
                  className="text-[var(--signa-text-secondary)] hover:text-[var(--signa-primary-text)] underline-offset-4 hover:underline"
                >
                  Acerca del proyecto
                </Link>
              </li>
              <li>
                <Link
                  to={PUBLIC_ROUTES.privacy}
                  className="text-[var(--signa-text-secondary)] hover:text-[var(--signa-primary-text)] underline-offset-4 hover:underline"
                >
                  Aviso de privacidad
                </Link>
              </li>
              <li>
                <Link
                  to={PUBLIC_ROUTES.login}
                  className="text-[var(--signa-text-secondary)] hover:text-[var(--signa-primary-text)] underline-offset-4 hover:underline"
                >
                  Acceso cuentas
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--signa-text-primary)]">
              Estado del proyecto
            </h2>
            <div className="rounded-[var(--signa-radius-md)] border border-[var(--signa-border)] bg-[var(--signa-surface-muted)] p-3.5 text-xs text-[var(--signa-text-secondary)] space-y-2">
              <p className="inline-flex items-center gap-1.5 font-semibold text-[var(--signa-text-primary)]">
                <ShieldCheck
                  className="h-4 w-4 text-[var(--signa-primary-text)]"
                  aria-hidden="true"
                />
                <span>Versión preliminar de interfaz</span>
              </p>
              <p className="leading-relaxed">
                El reconocimiento con cámara, la voz y el acceso por cuenta estarán disponibles
                próximamente.
              </p>
              <Link
                to={PUBLIC_ROUTES.about}
                className="inline-block font-semibold text-[var(--signa-primary-text)] underline-offset-4 hover:underline"
              >
                Ver detalles técnicos y avance →
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-[var(--signa-border)] pt-6 text-xs text-[var(--signa-text-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>Signa AI · Ecuador · Iniciativa académica e inclusiva para la LSEC.</p>
          <p>Herramienta de apoyo · No sustituye a intérpretes profesionales.</p>
        </div>
      </div>
    </footer>
  );
}
