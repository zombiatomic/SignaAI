import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';
import { EmptyState } from '@/components/ui';
import { PUBLIC_ROUTES } from '@/config/routes';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <EmptyState
        headingAs="h1"
        icon={<Compass className="h-6 w-6" />}
        title="Error 404 – Página no encontrada"
        description="La dirección que solicitaste no existe dentro de Signa AI o fue movida. Puedes regresar a la página principal o ir directamente al módulo de reconocimiento."
        action={
          <>
            <Link
              to={PUBLIC_ROUTES.home}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--signa-radius-md)] bg-[var(--signa-primary)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--signa-primary-hover)]"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>Ir al inicio</span>
            </Link>
            <Link
              to={PUBLIC_ROUTES.recognition}
              className="inline-flex min-h-[44px] items-center rounded-[var(--signa-radius-md)] border border-[var(--signa-border-strong)] bg-[var(--signa-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--signa-text-primary)] hover:bg-[var(--signa-surface-muted)]"
            >
              Ir a reconocimiento
            </Link>
          </>
        }
      />
    </div>
  );
}
