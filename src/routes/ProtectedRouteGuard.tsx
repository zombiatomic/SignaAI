import type { ProtectedRouteConfig } from '@/types/navigation';
import { ProtectedRouteBlockedPage } from '@/pages/ProtectedRouteBlockedPage';

export interface ProtectedRouteGuardProps {
  route: ProtectedRouteConfig;
}

/**
 * Guardia de rutas protegidas.
 * Entrega 1.1: sin autenticación real implementada, bloquea de forma estricta e incondicional
 * todo acceso directo o por manipulación de URL a paneles protegidos (APR01, ESP01, ADM01).
 */
export function ProtectedRouteGuard({ route }: ProtectedRouteGuardProps) {
  return <ProtectedRouteBlockedPage route={route} />;
}
