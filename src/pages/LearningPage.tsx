import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui';
import { LearningModeOverview } from '@/features/learning/LearningModeOverview';

export function LearningPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        title="Modo de aprendizaje y práctica"
        description="Espacio diseñado para practicar señas estáticas de LSEC con retroalimentación visual y seguimiento de progreso para usuarios registrados (APR01)."
        badge={
          <>
            <Badge variant="secondary">Módulo educativo – Fase 6</Badge>
            <Badge variant="neutral">Prioridad posterior al núcleo de reconocimiento</Badge>
          </>
        }
      />

      <LearningModeOverview />
    </div>
  );
}
