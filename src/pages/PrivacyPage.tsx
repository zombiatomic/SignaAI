import { PageHeader } from '@/components/layout/PageHeader';
import { Badge, Card } from '@/components/ui';
import { PrivacyNoticeContent } from '@/features/privacy/PrivacyNoticeContent';

const FIVE_ACTS = [
  {
    number: '1',
    title: 'Aviso de privacidad (Informativo)',
    detail:
      'Explica con transparencia qué se procesa localmente y qué no se guarda. Aceptarlo nunca enciende la cámara ni equivale a un consentimiento de investigación.',
  },
  {
    number: '2',
    title: 'Base legal del tratamiento (LOPDP – Ecuador)',
    detail:
      'Fundamento jurídico aplicable según cada finalidad (uso del servicio vs. investigación académica), sujeto a validación legal institucional.',
  },
  {
    number: '3',
    title: 'Permiso de cámara del navegador',
    detail:
      'Autorización técnica solicitada por tu navegador únicamente cuando pulses de forma voluntaria el botón para activar la cámara.',
  },
  {
    number: '4',
    title: 'Consentimiento para participar en investigación',
    detail:
      'Consentimiento informado independiente dirigido únicamente a personas adultas voluntarias (≥ 18 años) bajo identificador seudonimizado.',
  },
  {
    number: '5',
    title: 'Consentimiento específico para muestras de entrenamiento',
    detail:
      'Autorización granular e independiente para capturar y almacenar puntos de referencia y, solo si se autoriza por separado, imagen privada de validación.',
  },
];

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        title="Aviso de privacidad y protección de datos"
        description="Información preliminar sobre transparencia y protección de datos en Ecuador (LOPDP). Borrador sujeto a validación jurídica institucional."
        badge={
          <>
            <Badge variant="warning">Borrador pendiente de validación jurídica</Badge>
            <Badge variant="primary">Ecuador · LOPDP</Badge>
          </>
        }
      />

      <Card>
        <PrivacyNoticeContent />
      </Card>

      <Card as="section" aria-labelledby="five-acts-heading" className="space-y-4">
        <h2 id="five-acts-heading" className="text-lg font-bold text-[var(--signa-text-primary)]">
          Diferenciación clara de autorizaciones
        </h2>
        <ol className="space-y-3">
          {FIVE_ACTS.map((act) => (
            <li
              key={act.number}
              className="flex items-start gap-3 rounded-xl border border-[var(--signa-border)] bg-[var(--signa-surface-muted)] p-3.5"
            >
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--signa-primary)] text-xs font-bold text-white"
              >
                {act.number}
              </span>
              <div>
                <p className="text-sm font-bold text-[var(--signa-text-primary)]">{act.title}</p>
                <p className="mt-0.5 text-xs sm:text-sm text-[var(--signa-text-muted)]">
                  {act.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
