import { PageHeader } from '@/components/layout/PageHeader';
import { Alert, Badge, Card } from '@/components/ui';
import { APP_CONFIG } from '@/config/appConfig';
import { Gate31StatusPanel } from '@/features/dataset/Gate31StatusPanel';
import { PlannedPipelineSummary } from '@/features/models/PlannedPipelineSummary';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        title="Acerca de Signa AI"
        description={APP_CONFIG.fullName}
        badge={
          <>
            <Badge variant="primary">Ecuador · LSEC</Badge>
            <Badge variant="secondary">Metodología incremental</Badge>
            <Badge variant="warning">{APP_CONFIG.currentDelivery}</Badge>
          </>
        }
      />

      <Card as="section" aria-labelledby="about-purpose-heading" className="space-y-3">
        <h2
          id="about-purpose-heading"
          className="text-lg font-bold text-[var(--signa-text-primary)]"
        >
          Propósito y delimitación del alcance inicial
        </h2>
        <p className="text-sm sm:text-base leading-relaxed text-[var(--signa-text-secondary)]">
          Signa AI es un proyecto académico, experimental, tecnológico e inclusivo dedicado
          exclusivamente a la <strong>Lengua de Señas Ecuatoriana (LSEC)</strong>. Su primera
          versión se enfoca en el reconocimiento local de un vocabulario preliminar y acotado de 15
          a 30 señas estáticas aisladas, bajo confirmación manual del usuario, sin sustituir a
          intérpretes profesionales ni asumir equivalencias con otras lenguas de señas (ASL, LSC o
          LSE).
        </p>

        <Alert variant="info" title="Preparación inicial para PWA (sin modo offline activo aún)">
          En esta entrega se preparan el Web App Manifest, los iconos y los metadatos básicos. El
          Service Worker definitivo y el funcionamiento sin conexión se implementarán y validarán en
          la Fase 7.
        </Alert>
      </Card>

      <PlannedPipelineSummary />

      <Gate31StatusPanel />
    </div>
  );
}
