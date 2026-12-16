import { GraduationCap, Lock, Sparkles, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert, Badge, Card, EmptyState } from '@/components/ui';
import { PUBLIC_ROUTES } from '@/config/routes';

export function LearningModeOverview() {
  return (
    <div className="space-y-6">
      <Alert variant="info" title="Módulo educativo secundario – Planificado para la Fase 6">
        El plan incremental prioriza primero la construcción y validación del núcleo de
        reconocimiento inteligente (Fases 2 a 5). El modo de práctica guiada y seguimiento de
        progreso estará disponible para aprendices registrados (APR01) en las Entregas 6.2 y 6.3.
      </Alert>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="space-y-2">
          <Badge variant="primary" icon={<Sparkles className="h-3.5 w-3.5" />}>
            Entrega 6.2
          </Badge>
          <h2 className="text-base font-bold text-[var(--signa-text-primary)]">
            Práctica guiada visual
          </h2>
          <p className="text-sm text-[var(--signa-text-muted)]">
            Ejercicios sobre señas estáticas validadas con retroalimentación 100% visual e
            independiente del sonido.
          </p>
        </Card>

        <Card className="space-y-2">
          <Badge variant="secondary" icon={<TrendingUp className="h-3.5 w-3.5" />}>
            Entrega 6.3
          </Badge>
          <h2 className="text-base font-bold text-[var(--signa-text-primary)]">
            Seguimiento de progreso
          </h2>
          <p className="text-sm text-[var(--signa-text-muted)]">
            Registro personal de aciertos y señas por reforzar protegido mediante Row Level Security
            por usuario.
          </p>
        </Card>

        <Card className="space-y-2">
          <Badge variant="warning" icon={<Lock className="h-3.5 w-3.5" />}>
            Entrega 1.3
          </Badge>
          <h2 className="text-base font-bold text-[var(--signa-text-primary)]">
            Acceso para aprendices (APR01)
          </h2>
          <p className="text-sm text-[var(--signa-text-muted)]">
            El reconocimiento básico nunca exigirá cuenta; el registro será necesario únicamente
            para guardar progreso educativo.
          </p>
        </Card>
      </div>

      <EmptyState
        icon={<GraduationCap className="h-6 w-6" />}
        title="Ejercicios interactivos aún no habilitados"
        description="Esta sección se activará una vez integrados la autenticación real (Entrega 1.3), el catálogo validado por ESP01 (Entrega 6.1) y el motor local de reconocimiento (Fase 5)."
        action={
          <>
            <Link
              to={PUBLIC_ROUTES.recognition}
              className="inline-flex min-h-[44px] items-center rounded-[var(--signa-radius-md)] bg-[var(--signa-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--signa-primary-hover)]"
            >
              Explorar vista de reconocimiento
            </Link>
            <Link
              to={PUBLIC_ROUTES.library}
              className="inline-flex min-h-[44px] items-center rounded-[var(--signa-radius-md)] border border-[var(--signa-border-strong)] bg-[var(--signa-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--signa-text-primary)] hover:bg-[var(--signa-surface-muted)]"
            >
              Consultar biblioteca
            </Link>
          </>
        }
      />
    </div>
  );
}
