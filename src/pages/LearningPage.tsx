import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui';
import { LearningModeOverview } from '@/features/learning/LearningModeOverview';

export function LearningPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        title="Modo de aprendizaje y práctica"
        description="Espacio pensado para practicar señas estáticas de LSEC con retroalimentación visual y seguimiento de progreso."
        badge={
          <>
            <Badge variant="secondary">Próximamente</Badge>
            <Badge variant="neutral">Para usuarios registrados</Badge>
          </>
        }
      />

      <LearningModeOverview />
    </div>
  );
}
