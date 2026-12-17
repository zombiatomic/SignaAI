import { Lock } from 'lucide-react';
import { Alert } from '@/components/ui';

export function AuthPendingNotice() {
  return (
    <Alert variant="warning" title="Acceso con cuenta disponible próximamente">
      <p className="inline-flex items-start gap-2">
        <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          El registro y el inicio de sesión todavía no están activos. No se envían ni almacenan
          credenciales en esta vista preliminar. Recuerda que podrás usar el reconocimiento básico y
          la biblioteca sin crear cuenta.
        </span>
      </p>
    </Alert>
  );
}
