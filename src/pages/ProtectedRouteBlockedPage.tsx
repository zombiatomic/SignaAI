import { Link } from 'react-router-dom';
import { ArrowLeft, Lock, LogIn } from 'lucide-react';
import { Badge, Card, ErrorState } from '@/components/ui';
import { PUBLIC_ROUTES } from '@/config/routes';
import type { ProtectedRouteConfig } from '@/types/navigation';

export interface ProtectedRouteBlockedPageProps {
  route: ProtectedRouteConfig;
}

/**
 * Vista de bloqueo estricto para rutas protegidas antes de la Entrega 1.3.
 * Impide acceso a paneles protegidos mediante manipulación directa de la URL.
 */
export function ProtectedRouteBlockedPage({ route }: ProtectedRouteBlockedPageProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <ErrorState
        headingAs="h1"
        title={`Acceso restringido: ${route.title}`}
        description={`La ruta "${route.path}" requiere autenticación real y validación de permisos en servidor para el rol ${route.requiredRoles.join(', ')}. El acceso está bloqueado en la Entrega 1.1 hasta implementar Supabase Auth y Row Level Security (${route.phaseReference}).`}
        action={
          <>
            <Link
              to={PUBLIC_ROUTES.login}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--signa-radius-md)] bg-[var(--signa-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--signa-primary-hover)]"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Ir a inicio de sesión</span>
            </Link>
            <Link
              to={PUBLIC_ROUTES.home}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--signa-radius-md)] border border-[var(--signa-border-strong)] bg-[var(--signa-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--signa-text-primary)] hover:bg-[var(--signa-surface-muted)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Volver al inicio</span>
            </Link>
          </>
        }
      />

      <Card className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="error" icon={<Lock className="h-3.5 w-3.5" />}>
            Ruta protegida bloqueada
          </Badge>
          <Badge variant="neutral">Rol requerido: {route.requiredRoles.join(', ')}</Badge>
          <Badge variant="secondary">{route.phaseReference}</Badge>
        </div>
        <p className="text-sm text-[var(--signa-text-muted)]">{route.description}</p>
      </Card>
    </div>
  );
}
