import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Lock, LogIn, ShieldCheck, UserCheck, Users } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Sidebar, type SidebarItem } from '@/components/layout/Sidebar';
import { Alert, Badge, Button, Card, Input } from '@/components/ui';
import { PUBLIC_ROUTES } from '@/config/routes';
import { AuthPendingNotice } from '@/features/auth/AuthPendingNotice';

const ROLE_PREVIEW_ITEMS: SidebarItem[] = [
  {
    label: 'Panel del aprendiz (APR01)',
    to: '/aprendiz',
    icon: <UserCheck className="h-4 w-4" />,
    locked: true,
  },
  {
    label: 'Panel especialista LSEC (ESP01)',
    to: '/especialista',
    icon: <ShieldCheck className="h-4 w-4" />,
    locked: true,
  },
  {
    label: 'Panel administrativo (ADM01)',
    to: '/admin',
    icon: <Users className="h-4 w-4" />,
    locked: true,
  },
];

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmittedNotice(true);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        title="Iniciar sesión"
        description="Acceso futuro para aprendices registrados (APR01), especialistas acreditados en LSEC (ESP01) y administradores (ADM01)."
        badge={
          <>
            <Badge variant="warning" icon={<Lock className="h-3.5 w-3.5" />}>
              Integración Supabase Auth: Entrega 1.3
            </Badge>
            <Badge variant="primary">Reconocimiento básico sin registro</Badge>
          </>
        }
      />

      <AuthPendingNotice />

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              label="Correo electrónico"
              type="email"
              autoComplete="email"
              placeholder="nombre@ejemplo.ec"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled
              helperText="Campo deshabilitado temporalmente hasta integrar autenticación real en Entrega 1.3."
            />

            <Input
              label="Contraseña"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled
            />

            {submittedNotice && (
              <Alert variant="warning" title="Inicio de sesión no habilitado todavía">
                No se procesan ni almacenan credenciales en la Entrega 1.1.
              </Alert>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                type="submit"
                variant="primary"
                disabled
                leftIcon={<LogIn className="h-4 w-4" />}
              >
                Iniciar sesión (Pendiente Entrega 1.3)
              </Button>
              <Link
                to={PUBLIC_ROUTES.register}
                className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--signa-primary-text)] underline-offset-4 hover:underline"
              >
                ¿Eres aprendiz? Ver registro
              </Link>
            </div>
          </form>
        </Card>

        <div className="space-y-4 lg:col-span-5">
          <Sidebar title="Rutas protegidas futuras (bloqueadas)" items={ROLE_PREVIEW_ITEMS} />
          <p className="text-xs text-[var(--signa-text-muted)]">
            Por seguridad, todas las rutas institucionales permanecen bloqueadas hasta contar con
            autenticación real y validación de roles en servidor (RLS).
          </p>
        </div>
      </div>
    </div>
  );
}
