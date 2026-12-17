import { PageHeader } from '@/components/layout/PageHeader';
import { Alert, Badge, Card } from '@/components/ui';
import { APP_CONFIG } from '@/config/appConfig';
import { Gate31StatusPanel } from '@/features/dataset/Gate31StatusPanel';
import { PlannedPipelineSummary } from '@/features/models/PlannedPipelineSummary';
import { getSupabaseStatus } from '@/services/supabase';

export function AboutPage() {
  const supabaseStatus = getSupabaseStatus();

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

        <Alert
          variant={supabaseStatus.isConfigured ? 'success' : 'warning'}
          title={
            supabaseStatus.isConfigured
              ? 'Cliente Supabase configurado en este entorno'
              : 'Servicios backend Supabase sin configurar en este entorno'
          }
        >
          {supabaseStatus.isConfigured
            ? 'Las variables públicas del cliente Supabase están definidas. La aplicación sigue restringiendo los flujos de autenticación y rutas protegidas hasta la Entrega 1.3.'
            : 'La aplicación opera con normalidad en modo frontend local sin enviar datos externos. Para conectar un proyecto remoto gratuito de desarrollo/pruebas, configura VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY siguiendo .env.example.'}
        </Alert>
      </Card>

      <PlannedPipelineSummary />

      <Gate31StatusPanel />
    </div>
  );
}
