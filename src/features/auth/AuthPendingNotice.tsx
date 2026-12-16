import { Lock } from 'lucide-react';
import { Alert } from '@/components/ui';

export function AuthPendingNotice() {
  return (
    <Alert variant="warning" title="Autenticación pendiente de integración (Entrega 1.3)">
      <p className="inline-flex items-start gap-2">
        <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          En la Entrega 1.1 únicamente se presenta la estructura visual accesible. La autenticación
          real con Supabase Auth, verificación de correo y control de roles con Row Level Security
          se implementarán en la Entrega 1.3. No se simulan registros ni inicios de sesión.
        </span>
      </p>
    </Alert>
  );
}
