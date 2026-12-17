import { useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert, Badge, Card, EmptyState, Input, Select } from '@/components/ui';
import { PUBLIC_ROUTES } from '@/config/routes';

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'Todas las categorías' },
  { value: 'dactilologia', label: 'Alfabeto manual estático (en validación)' },
  { value: 'numerales', label: 'Números básicos estáticos (en validación)' },
];

export function LibraryPendingOverview() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  return (
    <div className="space-y-6">
      <Alert variant="info" title="Contenido educativo de LSEC en proceso de validación">
        Para respetar la autenticidad de la Lengua de Señas Ecuatoriana (LSEC), esta biblioteca no
        muestra imágenes inventadas ni de otras lenguas de señas. Las fichas se publicarán una vez
        revisadas por especialistas en LSEC.
      </Alert>

      <Card className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Buscar seña en español"
          placeholder="Ej.: A, E, 1..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          helperText="Podrás buscar señas en cuanto el catálogo validado sea publicado."
        />
        <Select
          label="Categoría"
          options={CATEGORY_OPTIONS}
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          helperText="Vocabulario inicial de señas estáticas en revisión."
        />
      </Card>

      <EmptyState
        icon={<BookOpen className="h-6 w-6" />}
        title="Biblioteca educativa pendiente de validación lingüística"
        description={
          query.trim()
            ? `No existen fichas publicadas para "${query.trim()}". El catálogo de LSEC estará disponible tras completar la revisión por especialistas.`
            : 'Todavía no hay señas publicadas. Nuestro equipo trabaja en validar un conjunto inicial de señas estáticas de la Lengua de Señas Ecuatoriana junto a personas conocedoras de la lengua.'
        }
        action={
          <>
            <Link
              to={PUBLIC_ROUTES.about}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--signa-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--signa-primary-hover)] transition-colors"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Ver avance del proyecto</span>
            </Link>
            <Link
              to={PUBLIC_ROUTES.recognition}
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--signa-border-strong)] bg-[var(--signa-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--signa-text-primary)] hover:bg-[var(--signa-surface-muted)] transition-colors"
            >
              Ir a reconocimiento
            </Link>
          </>
        }
      />

      <div className="flex flex-wrap gap-2">
        <Badge variant="neutral">Referencia institucional: CONADIS / FENASEC</Badge>
        <Badge variant="warning">Validación lingüística en curso</Badge>
      </div>
    </div>
  );
}
