import { useId, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Lock, UserPlus } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Alert, Badge, Button, Card, Input } from '@/components/ui';
import { PUBLIC_ROUTES } from '@/config/routes';
import { AuthPendingNotice } from '@/features/auth/AuthPendingNotice';

export function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const checkboxId = useId();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        title="Registro de aprendiz (APR01)"
        description="El registro será opcional y exclusivo para guardar progreso en el modo de aprendizaje. El reconocimiento básico y la biblioteca educativa nunca exigirán cuenta."
        badge={
          <>
            <Badge variant="warning" icon={<Lock className="h-3.5 w-3.5" />}>
              Integración pendiente (Entrega 1.3)
            </Badge>
            <Badge variant="neutral">Rol asignado en servidor: APR01</Badge>
          </>
        }
      />

      <AuthPendingNotice />

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Nombre visible o alias"
            type="text"
            autoComplete="name"
            placeholder="Ej.: Andrea M."
            value={name}
            onChange={(event) => setName(event.target.value)}
            disabled
          />

          <Input
            label="Correo electrónico"
            type="email"
            autoComplete="email"
            placeholder="correo@ejemplo.ec"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled
          />

          <Input
            label="Contraseña"
            type="password"
            autoComplete="new-password"
            placeholder="Mínimo 8 caracteres"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled
            helperText="En la Entrega 1.3 se validará fortaleza de contraseña y confirmación por correo."
          />

          <div className="flex items-start gap-3 rounded-[var(--signa-radius-md)] border border-[var(--signa-border)] bg-[var(--signa-surface-muted)] p-3.5">
            <input
              id={checkboxId}
              type="checkbox"
              checked={acceptedPrivacy}
              onChange={(event) => setAcceptedPrivacy(event.target.checked)}
              disabled
              className="mt-1 h-5 w-5 rounded border-[var(--signa-border-strong)] accent-[var(--signa-primary)]"
            />
            <label htmlFor={checkboxId} className="text-sm text-[var(--signa-text-secondary)]">
              He leído el{' '}
              <Link
                to={PUBLIC_ROUTES.privacy}
                className="font-semibold text-[var(--signa-primary-text)] underline"
              >
                borrador del aviso de privacidad
              </Link>{' '}
              (casilla nunca premarcada; el registro real se habilitará en Entrega 1.3).
            </label>
          </div>

          <Alert variant="info" title="Prevención de escalamiento de privilegios (Regla RN10)">
            Toda cuenta creada desde este formulario recibirá estrictamente el rol{' '}
            <strong>APR01 (Aprendiz)</strong> desde el servidor. Los roles de especialista (ESP01) y
            administrador (ADM01) solo pueden asignarse mediante acreditación administrativa
            auditada.
          </Alert>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              type="submit"
              variant="primary"
              disabled
              leftIcon={<UserPlus className="h-4 w-4" />}
            >
              Crear cuenta de aprendiz (Pendiente Entrega 1.3)
            </Button>
            <Link
              to={PUBLIC_ROUTES.login}
              className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--signa-primary-text)] underline-offset-4 hover:underline"
            >
              Volver a iniciar sesión
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
