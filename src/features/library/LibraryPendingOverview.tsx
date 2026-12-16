import { useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert, Badge, Card, EmptyState, Input, Select } from '@/components/ui';
import { PUBLIC_ROUTES } from '@/config/routes';

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'Todas las categorías planificadas' },
  { value: 'dactilologia', label: 'Alfabeto dactilológico estático (en validación)' },
  { value: 'numerales', label: 'Numerales básicos estáticos (en validación)' },
];

export function LibraryPendingOverview() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  return (
    <div className="space-y-6">
      <Alert
        variant="info"
        title="Contenido lingüístico de LSEC en validación (Compuerta 3.1 / Entrega 6.1)"
      >
        Para garantizar rigor lingüístico con la Lengua de Señas Ecuatoriana (LSEC), esta biblioteca
        no muestra imágenes inventadas ni reutiliza gráficos de ASL, LSC o LSE. Las fichas se
        publicarán únicamente tras la validación de especialistas acreditados en LSEC (ESP01).
      </Alert>

      <Card className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Buscar seña en español"
          placeholder="Ej.: A, E, 1... (catálogo pendiente)"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          helperText="El buscador operará sobre las señas publicadas y validadas por ESP01."
        />
        <Select
          label="Categoría"
          options={CATEGORY_OPTIONS}
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          helperText="Vocabulario preliminar de 25 señas estáticas pendiente de dictamen."
        />
      </Card>

      <EmptyState
        icon={<BookOpen className="h-6 w-6" />}
        title="Biblioteca educativa pendiente de validación lingüística"
        description={
          query.trim()
            ? `No existen fichas publicadas para "${query.trim()}". El catálogo oficial de LSEC se habilitará tras completar la Compuerta 3.1 y la Entrega 6.1.`
            : 'Actualmente no hay fichas publicadas. Se propone inicialmente un conjunto preliminar de 25 señas estáticas de LSEC (vocales, consonantes sin movimiento y dígitos 0–5), pendiente de validación formal por especialistas (ESP01).'
        }
        action={
          <>
            <Link
              to={PUBLIC_ROUTES.about}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--signa-radius-md)] bg-[var(--signa-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--signa-primary-hover)]"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Ver estado de la Compuerta 3.1</span>
            </Link>
            <Link
              to={PUBLIC_ROUTES.recognition}
              className="inline-flex min-h-[44px] items-center rounded-[var(--signa-radius-md)] border border-[var(--signa-border-strong)] bg-[var(--signa-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--signa-text-primary)] hover:bg-[var(--signa-surface-muted)]"
            >
              Ir a vista de reconocimiento
            </Link>
          </>
        }
      />

      <div className="flex flex-wrap gap-2">
        <Badge variant="neutral">Referencia institucional: CONADIS / FENASEC</Badge>
        <Badge variant="warning">Vocabulario definitivo: Pendiente ESP01</Badge>
      </div>
    </div>
  );
}
