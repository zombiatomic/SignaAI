import { PageHeader } from '@/components/layout/PageHeader';
import { Badge, Card } from '@/components/ui';
import { Gate31StatusPanel } from '@/features/dataset/Gate31StatusPanel';
import { PrivacyNoticeContent } from '@/features/privacy/PrivacyNoticeContent';

const FIVE_ACTS = [
  {
    number: '1',
    title: 'Aviso de privacidad (Informativo)',
    detail:
      'Informa de manera clara qué se procesa localmente y qué no se almacena. Aceptarlo nunca activa la cámara ni sustituye un consentimiento de investigación.',
  },
  {
    number: '2',
    title: 'Base jurídica del tratamiento (LOPDP Art. 7)',
    detail:
      'Fundamento legal aplicable según cada finalidad (servicio solicitado vs. investigación académica). Su redacción definitiva está sujeta a validación jurídica.',
  },
  {
    number: '3',
    title: 'Autorización del navegador para cámara',
    detail:
      'Permiso técnico del sistema operativo/navegador solicitado únicamente cuando el usuario pulse manualmente "Activar cámara" a partir de la Entrega 2.1.',
  },
  {
    number: '4',
    title: 'Consentimiento de participación en investigación',
    detail:
      'Consentimiento informado independiente dirigido exclusivamente a participantes adultos voluntarios (PAR01, ≥ 18 años) bajo código seudonimizado.',
  },
  {
    number: '5',
    title: 'Consentimiento específico para muestras de entrenamiento',
    detail:
      'Autorización granular e independiente para capturar y almacenar landmarks numéricos y, solo si el participante lo autoriza por separado, imagen privada de validación.',
  },
];

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        title="Aviso de privacidad y protección de datos"
        description="Marco preliminar de transparencia y minimización de datos para Ecuador (LOPDP). Borrador sujeto a validación jurídica institucional antes de la Entrega 1.3."
        badge={
          <>
            <Badge variant="warning">Borrador pendiente de validación jurídica</Badge>
            <Badge variant="primary">Jurisdicción: Ecuador (LOPDP)</Badge>
          </>
        }
      />

      <Card>
        <PrivacyNoticeContent />
      </Card>

      <Card as="section" aria-labelledby="five-acts-heading" className="space-y-4">
        <h2 id="five-acts-heading" className="text-lg font-bold text-[var(--signa-text-primary)]">
          Diferenciación obligatoria de autorizaciones (Regla RN05)
        </h2>
        <ol className="space-y-3">
          {FIVE_ACTS.map((act) => (
            <li
              key={act.number}
              className="flex items-start gap-3 rounded-[var(--signa-radius-md)] border border-[var(--signa-border)] bg-[var(--signa-surface-muted)] p-3.5"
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

      <Gate31StatusPanel />
    </div>
  );
}
