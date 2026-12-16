import { Link } from 'react-router-dom';
import {
  Accessibility,
  ArrowRight,
  BookOpen,
  Camera,
  Cpu,
  GraduationCap,
  Hand,
  MessageSquareText,
  ShieldCheck,
} from 'lucide-react';
import { SignaLogo } from '@/assets/SignaLogo';
import { Alert, Badge, Card } from '@/components/ui';
import { APP_CONFIG } from '@/config/appConfig';
import { PUBLIC_ROUTES } from '@/config/routes';

const HOW_IT_WORKS_STEPS = [
  {
    step: 'Paso 1',
    title: 'Aviso de privacidad y cámara voluntaria',
    description:
      'Antes de usar la cámara (Fase 2), el sistema informará cómo protege tus datos. Aceptar el aviso nunca enciende la cámara automáticamente.',
    icon: ShieldCheck,
  },
  {
    step: 'Paso 2',
    title: 'Detección local de manos',
    description:
      'La visión artificial extraerá 21 puntos de referencia por mano directamente en tu navegador, sin enviar fotografías ni videos a servidores externos.',
    icon: Hand,
  },
  {
    step: 'Paso 3',
    title: 'Reconocimiento estático de LSEC',
    description:
      'Un modelo propio entrenado y exportado a ONNX clasificará señas estáticas aisladas de LSEC, rechazando gestos desconocidos o inciertos.',
    icon: Cpu,
  },
  {
    step: 'Paso 4',
    title: 'Confirmación manual, texto y voz',
    description:
      'Confirmarás manualmente cada seña para armar mensajes claros, leerlos en pantalla grande, copiarlos o reproducirlos por voz (Entrega 5.4).',
    icon: MessageSquareText,
  },
];

export function HomePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Hero principal */}
      <section
        aria-labelledby="hero-heading"
        className="relative overflow-hidden rounded-2xl border border-[var(--signa-border)] bg-[var(--signa-surface)] p-6 shadow-[var(--signa-shadow-md)] sm:p-10 lg:p-12"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[var(--signa-primary)]/10 blur-3xl"
        />

        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">Proyecto académico · Ecuador</Badge>
            <Badge variant="secondary">Lengua de Señas Ecuatoriana (LSEC)</Badge>
            <Badge variant="warning">Entrega 1.1 – Interfaz inicial</Badge>
          </div>

          <div className="space-y-3">
            <SignaLogo size="lg" />
            <h1
              id="hero-heading"
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[var(--signa-text-primary)]"
            >
              {APP_CONFIG.slogan}
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-[var(--signa-text-secondary)]">
              Signa AI es un proyecto académico y experimental orientado al reconocimiento de{' '}
              <strong className="font-semibold text-[var(--signa-text-primary)]">
                señas estáticas aisladas de la Lengua de Señas Ecuatoriana (LSEC)
              </strong>{' '}
              mediante visión artificial y aprendizaje automático de ejecución preferentemente local
              para facilitar la comunicación inclusiva.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to={PUBLIC_ROUTES.recognition}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[var(--signa-radius-md)] bg-[var(--signa-primary)] px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-[var(--signa-primary-hover)] transition-colors"
            >
              <Camera className="h-5 w-5" aria-hidden="true" />
              <span>Acceder al reconocimiento</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              to={PUBLIC_ROUTES.library}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[var(--signa-radius-md)] border border-[var(--signa-border-strong)] bg-[var(--signa-surface)] px-5 py-3 text-base font-semibold text-[var(--signa-text-primary)] hover:bg-[var(--signa-surface-muted)] transition-colors"
            >
              <BookOpen className="h-5 w-5" aria-hidden="true" />
              <span>Explorar biblioteca</span>
            </Link>
          </div>

          <Alert variant="info" title="Estado actual del desarrollo (Entrega 1.1)">
            Esta versión presenta las fundaciones visuales, navegación y accesibilidad de Signa AI.{' '}
            <strong>
              El reconocimiento real de señas, la cámara y la síntesis de voz aún no están activos
            </strong>{' '}
            y se integrarán de forma incremental en las Fases 2 a 5 tras las validaciones
            correspondientes.
          </Alert>
        </div>
      </section>

      {/* Cómo funcionará el sistema */}
      <section aria-labelledby="how-it-works-heading" className="space-y-6">
        <div className="space-y-2">
          <h2
            id="how-it-works-heading"
            className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--signa-text-primary)]"
          >
            ¿Cómo funcionará Signa AI?
          </h2>
          <p className="max-w-2xl text-sm sm:text-base text-[var(--signa-text-muted)]">
            Flujo planificado de comunicación asistida centrado en privacidad local, control manual
            y transparencia en cada paso.
          </p>
        </div>

        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.step}>
                <Card className="flex h-full flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div
                      aria-hidden="true"
                      className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--signa-primary-subtle)] text-[var(--signa-primary-text)]"
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge variant="neutral">{item.step}</Badge>
                  </div>
                  <h3 className="text-base font-bold text-[var(--signa-text-primary)]">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--signa-text-muted)]">
                    {item.description}
                  </p>
                </Card>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Pilares: Accesibilidad y Privacidad */}
      <section aria-labelledby="pillars-heading" className="grid gap-6 lg:grid-cols-2">
        <h2 id="pillars-heading" className="sr-only">
          Beneficios de accesibilidad y privacidad por diseño
        </h2>

        <Card className="space-y-4">
          <div className="flex items-center gap-3">
            <div
              aria-hidden="true"
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--signa-secondary-subtle)] text-[var(--signa-secondary-text)]"
            >
              <Accessibility className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[var(--signa-text-primary)]">
                Diseño pensado para la accesibilidad
              </h3>
              <p className="text-xs font-medium text-[var(--signa-text-muted)]">
                Objetivo técnico: WCAG 2.2 Nivel AA (evaluación formal en Fase 8)
              </p>
            </div>
          </div>

          <ul className="space-y-2 text-sm text-[var(--signa-text-secondary)]">
            <li>• Contraste reforzado en modo claro y modo oscuro con persistencia local.</li>
            <li>• Navegación completa mediante teclado, enlace de salto y foco siempre visible.</li>
            <li>
              • Independencia sensorial: ningún estado depende únicamente del sonido ni del color.
            </li>
            <li>
              • Controles táctiles de al menos 44×44 px y alternativa visual de mensaje en pantalla
              grande.
            </li>
          </ul>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center gap-3">
            <div
              aria-hidden="true"
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--signa-primary-subtle)] text-[var(--signa-primary-text)]"
            >
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[var(--signa-text-primary)]">
                Privacidad y protección de datos (Ecuador)
              </h3>
              <p className="text-xs font-medium text-[var(--signa-text-muted)]">
                Alineado conceptualmente con la LOPDP (validación jurídica pendiente)
              </p>
            </div>
          </div>

          <ul className="space-y-2 text-sm text-[var(--signa-text-secondary)]">
            <li>• Acceso al reconocimiento básico y biblioteca sin registro obligatorio.</li>
            <li>
              • Procesamiento cotidiano en el dispositivo sin guardar fotografías, videos ni gestos.
            </li>
            <li>• Sin reconocimiento facial ni identificación biométrica de personas.</li>
            <li>
              • Participación voluntaria e independiente para investigación (solo adultos ≥ 18
              años).
            </li>
          </ul>

          <div>
            <Link
              to={PUBLIC_ROUTES.privacy}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[var(--signa-primary-text)] underline-offset-4 hover:underline"
            >
              <span>Revisar borrador de aviso de privacidad</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Card>
      </section>

      {/* Accesos educativos */}
      <section aria-labelledby="education-heading" className="space-y-4">
        <h2
          id="education-heading"
          className="text-2xl font-extrabold tracking-tight text-[var(--signa-text-primary)]"
        >
          Módulos educativos planificados
        </h2>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-bold text-[var(--signa-text-primary)]">
                  <BookOpen
                    className="h-5 w-5 text-[var(--signa-primary-text)]"
                    aria-hidden="true"
                  />
                  <span>Biblioteca educativa de LSEC</span>
                </span>
                <Badge variant="warning">Pendiente validación ESP01</Badge>
              </div>
              <p className="text-sm text-[var(--signa-text-muted)]">
                Espacio de consulta pública para explorar señas estáticas validadas de la Lengua de
                Señas Ecuatoriana con descripciones accesibles y recursos aprobados.
              </p>
            </div>
            <div>
              <Link
                to={PUBLIC_ROUTES.library}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--signa-radius-md)] border border-[var(--signa-border-strong)] px-4 py-2 text-sm font-semibold text-[var(--signa-text-primary)] hover:bg-[var(--signa-surface-muted)]"
              >
                <span>Ir a la biblioteca</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Card>

          <Card className="flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-bold text-[var(--signa-text-primary)]">
                  <GraduationCap
                    className="h-5 w-5 text-[var(--signa-secondary-text)]"
                    aria-hidden="true"
                  />
                  <span>Modo de aprendizaje y práctica</span>
                </span>
                <Badge variant="neutral">Planificado – Fase 6</Badge>
              </div>
              <p className="text-sm text-[var(--signa-text-muted)]">
                Ejercicios interactivos y seguimiento de progreso para usuarios registrados como
                aprendices (APR01), integrados después de consolidar el motor de reconocimiento.
              </p>
            </div>
            <div>
              <Link
                to={PUBLIC_ROUTES.learning}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--signa-radius-md)] border border-[var(--signa-border-strong)] px-4 py-2 text-sm font-semibold text-[var(--signa-text-primary)] hover:bg-[var(--signa-surface-muted)]"
              >
                <span>Conocer el modo aprendizaje</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Card>
        </div>
      </section>

      {/* Alcance académico transparente */}
      <section aria-labelledby="academic-scope-heading">
        <Card className="space-y-3 border-l-4 border-l-[var(--signa-primary)]">
          <h2
            id="academic-scope-heading"
            className="text-lg font-bold text-[var(--signa-text-primary)]"
          >
            Alcance académico y declaración ética
          </h2>
          <p className="text-sm leading-relaxed text-[var(--signa-text-secondary)]">
            Signa AI es un proyecto de investigación y desarrollo incremental enfocado inicialmente
            en un vocabulario preliminar de 15 a 30 señas estáticas aisladas de la Lengua de Señas
            Ecuatoriana (LSEC). No pretende traducir conversaciones continuas ni sustituir a los
            intérpretes profesionales de LSEC.
          </p>
          <div>
            <Link
              to={PUBLIC_ROUTES.about}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[var(--signa-primary-text)] underline-offset-4 hover:underline"
            >
              <span>Ver detalles del proyecto y Compuerta 3.1</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Card>
      </section>
    </div>
  );
}
