import { GraduationCap, Lock, Sparkles, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert, Badge, Card, EmptyState } from '@/components/ui';
import { PUBLIC_ROUTES } from '@/config/routes';

export function LearningModeOverview() {
  return (
    <div className="space-y-6">
      <Alert variant="info" title="Espacio educativo disponible próximamente">
        Actualmente priorizamos la preparación del motor principal de reconocimiento de señas. Los
        ejercicios guiados y el seguimiento de progreso estarán disponibles en una siguiente etapa.
      </Alert>

      <div className="grid gap-4 md:grid-cols-3">
        <Card interactive className="space-y-2.5">
          <Badge variant="primary" icon={<Sparkles className="h-3.5 w-3.5" />}>
            Práctica visual
          </Badge>
          <h2 className="text-base font-bold text-[var(--signa-text-primary)]">
            Ejercicios guiados
          </h2>
          <p className="text-sm text-[var(--signa-text-muted)]">
            Practica señas estáticas de LSEC con pistas visuales claras y retroalimentación sin
            depender del sonido.
          </p>
        </Card>

        <Card interactive className="space-y-2.5">
          <Badge variant="secondary" icon={<TrendingUp className="h-3.5 w-3.5" />}>
            Seguimiento
          </Badge>
          <h2 className="text-base font-bold text-[var(--signa-text-primary)]">
            Progreso personal
          </h2>
          <p className="text-sm text-[var(--signa-text-muted)]">
            Visualiza las señas practicadas, tu avance y sugerencias de repaso de forma privada.
          </p>
        </Card>

        <Card interactive className="space-y-2.5">
          <Badge variant="warning" icon={<Lock className="h-3.5 w-3.5" />}>
            Cuenta opcional
          </Badge>
          <h2 className="text-base font-bold text-[var(--signa-text-primary)]">
            Para aprendices registrados
          </h2>
          <p className="text-sm text-[var(--signa-text-muted)]">
            El reconocimiento básico nunca pedirá cuenta; el registro servirá únicamente para
            guardar tu avance educativo.
          </p>
        </Card>
      </div>

      <EmptyState
        icon={<GraduationCap className="h-6 w-6" />}
        title="Ejercicios interactivos aún no habilitados"
        description="Esta sección se activará cuando estén disponibles el catálogo validado de LSEC, el reconocimiento con cámara y el acceso por cuenta."
        action={
          <>
            <Link
              to={PUBLIC_ROUTES.recognition}
              className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--signa-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--signa-primary-hover)] transition-colors"
            >
              Explorar reconocimiento
            </Link>
            <Link
              to={PUBLIC_ROUTES.library}
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--signa-border-strong)] bg-[var(--signa-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--signa-text-primary)] hover:bg-[var(--signa-surface-muted)] transition-colors"
            >
              Consultar biblioteca
            </Link>
          </>
        }
      />
    </div>
  );
}
