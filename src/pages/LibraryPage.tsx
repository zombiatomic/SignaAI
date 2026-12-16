import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui';
import { LibraryPendingOverview } from '@/features/library/LibraryPendingOverview';

export function LibraryPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        title="Biblioteca educativa de señas (LSEC)"
        description="Catálogo público de referencia para señas estáticas validadas de la Lengua de Señas Ecuatoriana. Disponible sin registro obligatorio."
        badge={
          <>
            <Badge variant="primary">Acceso público</Badge>
            <Badge variant="warning">Contenido pendiente de validación ESP01</Badge>
          </>
        }
      />

      <LibraryPendingOverview />
    </div>
  );
}
