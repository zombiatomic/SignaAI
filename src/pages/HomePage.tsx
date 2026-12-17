import { Link } from 'react-router-dom';
import {
  Accessibility,
  ArrowRight,
  BookOpen,
  Camera,
  CheckCircle2,
  GraduationCap,
  Hand,
  Info,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { HandLandmarksIllustration } from '@/assets/HandLandmarksIllustration';
import { Badge, Card } from '@/components/ui';
import { APP_CONFIG } from '@/config/appConfig';
import { PUBLIC_ROUTES } from '@/config/routes';

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Privacidad y cámara voluntaria',
    description:
      'Antes de usar la cámara verás cómo protegemos tu privacidad. Tú decides cuándo encenderla o detenerla.',
    icon: ShieldCheck,
  },
  {
    step: '02',
    title: 'Detección local de manos',
    description:
      'El sistema identificará los puntos clave de tus manos directamente en tu dispositivo, sin enviar video a servidores.',
    icon: Hand,
  },
  {
    step: '03',
    title: 'Reconocimiento de señas estáticas',
    description:
      'Identificará un conjunto validado de señas estáticas de LSEC y avisará con claridad cuando un gesto no sea reconocido.',
    icon: Sparkles,
  },
  {
    step: '04',
    title: 'Confirmación manual y mensaje',
    description:
      'Confirmarás cada seña antes de agregarla a tu mensaje para leerlo en pantalla grande, copiarlo o escucharlo en voz alta.',
    icon: MessageSquareText,
  },
];

export function HomePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Hero moderno en dos columnas (vertical en móvil) */}
      <section
        aria-labelledby="hero-heading"
        className="signa-hero-gradient relative overflow-hidden rounded-3xl border border-[var(--signa-border)] p-6 shadow-[var(--signa-shadow-md)] sm:p-10 lg:p-12"
      >
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Columna izquierda: propuesta de valor + CTAs */}
          <div className="space-y-6 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary">Lengua de Señas Ecuatoriana (LSEC)</Badge>
              <Badge variant="secondary">Proyecto académico · Ecuador</Badge>
            </div>

            <div className="space-y-4">
              <h1
                id="hero-heading"
                className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12] text-[var(--signa-text-primary)]"
              >
                {APP_CONFIG.slogan}
              </h1>
              <p className="max-w-xl text-base sm:text-lg leading-relaxed text-[var(--signa-text-secondary)]">
                <strong>Signa AI</strong> es una aplicación web inclusiva diseñada para reconocer{' '}
                señas estáticas de la Lengua de Señas Ecuatoriana directamente en tu dispositivo,
                apoyando la comunicación cotidiana mediante texto claro y voz.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={PUBLIC_ROUTES.recognition}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[var(--signa-primary)] px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-[var(--signa-primary-hover)] hover:shadow-md transition-all"
              >
                <Camera className="h-5 w-5" aria-hidden="true" />
                <span>Acceder al reconocimiento</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                to={PUBLIC_ROUTES.library}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[var(--signa-border-strong)] bg-[var(--signa-surface)] px-5 py-3 text-base font-semibold text-[var(--signa-text-primary)] hover:bg-[var(--signa-surface-muted)] transition-all"
              >
                <BookOpen className="h-5 w-5" aria-hidden="true" />
                <span>Explorar biblioteca</span>
              </Link>
            </div>

            {/* Aviso breve, honesto y sin jerga técnica */}
            <div
              role="status"
              className="inline-flex items-start gap-2.5 rounded-xl border border-[var(--signa-info-border)]/40 bg-[var(--signa-info-bg)] px-4 py-3 text-sm text-[var(--signa-info-text)]"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p className="leading-snug">
                <strong>Vista preliminar:</strong> el reconocimiento real con cámara y la voz aún no
                están activos. Puedes explorar la interfaz y probar el constructor manual de
                mensajes.
              </p>
            </div>
          </div>

          {/* Columna derecha: ilustración tecnológica conceptual SVG */}
          <div className="lg:col-span-5">
            <HandLandmarksIllustration />
          </div>
        </div>
      </section>

      {/* Cómo funcionará el sistema */}
      <section aria-labelledby="how-it-works-heading" className="space-y-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--signa-primary-text)]">
            Flujo de comunicación
          </p>
          <h2
            id="how-it-works-heading"
            className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--signa-text-primary)]"
          >
            ¿Cómo funcionará Signa AI?
          </h2>
          <p className="text-sm sm:text-base text-[var(--signa-text-muted)]">
            Cuatro pasos pensados para ofrecer claridad, privacidad y control total en cada
            interacción.
          </p>
        </div>

        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.step}>
                <Card interactive className="flex h-full flex-col gap-3.5">
                  <div className="flex items-center justify-between">
                    <div
                      aria-hidden="true"
                      className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--signa-primary-subtle)] text-[var(--signa-primary-text)]"
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-[var(--signa-text-muted)]">
                      {item.step}
                    </span>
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
          Accesibilidad y privacidad en Signa AI
        </h2>

        <Card interactive className="space-y-5">
          <div className="flex items-center gap-3.5">
            <div
              aria-hidden="true"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--signa-secondary-subtle)] text-[var(--signa-secondary-text)]"
            >
              <Accessibility className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[var(--signa-text-primary)]">
                Accesibilidad desde el primer paso
              </h3>
              <p className="text-xs font-medium text-[var(--signa-text-muted)]">
                Interfaz pensada para personas sordas y oyentes
              </p>
            </div>
          </div>

          <ul className="space-y-2.5 text-sm text-[var(--signa-text-secondary)]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--signa-secondary-text)]"
                aria-hidden="true"
              />
              <span>Alto contraste en modo claro y oscuro, recordando tu preferencia.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--signa-secondary-text)]"
                aria-hidden="true"
              />
              <span>Navegación completa por teclado, foco visible y controles amplios.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--signa-secondary-text)]"
                aria-hidden="true"
              />
              <span>
                Alternativas visuales claras para no depender del sonido ni únicamente del color.
              </span>
            </li>
          </ul>
        </Card>

        <Card interactive className="flex flex-col justify-between space-y-5">
          <div className="space-y-5">
            <div className="flex items-center gap-3.5">
              <div
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--signa-primary-subtle)] text-[var(--signa-primary-text)]"
              >
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--signa-text-primary)]">
                  Privacidad y respeto a tus datos
                </h3>
                <p className="text-xs font-medium text-[var(--signa-text-muted)]">
                  Procesamiento local diseñado para Ecuador
                </p>
              </div>
            </div>

            <ul className="space-y-2.5 text-sm text-[var(--signa-text-secondary)]">
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--signa-primary-text)]"
                  aria-hidden="true"
                />
                <span>
                  Uso del reconocimiento básico y la biblioteca sin necesidad de crear cuenta.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--signa-primary-text)]"
                  aria-hidden="true"
                />
                <span>No se guardan fotos, videos ni gestos del uso cotidiano por defecto.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--signa-primary-text)]"
                  aria-hidden="true"
                />
                <span>Sin reconocimiento facial ni identificación biométrica de personas.</span>
              </li>
            </ul>
          </div>

          <div>
            <Link
              to={PUBLIC_ROUTES.privacy}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[var(--signa-primary-text)] underline-offset-4 hover:underline"
            >
              <span>Consultar información de privacidad</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Card>
      </section>

      {/* Accesos educativos */}
      <section aria-labelledby="education-heading" className="space-y-5">
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--signa-secondary-text)]">
            Aprendizaje inclusivo
          </p>
          <h2
            id="education-heading"
            className="text-2xl font-extrabold tracking-tight text-[var(--signa-text-primary)]"
          >
            Espacios educativos de LSEC
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card interactive className="flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2.5 text-base font-bold text-[var(--signa-text-primary)]">
                  <BookOpen
                    className="h-5 w-5 text-[var(--signa-primary-text)]"
                    aria-hidden="true"
                  />
                  <span>Biblioteca educativa de señas</span>
                </span>
                <Badge variant="warning">En validación lingüística</Badge>
              </div>
              <p className="text-sm leading-relaxed text-[var(--signa-text-muted)]">
                Consulta pública de señas estáticas de la Lengua de Señas Ecuatoriana con guías
                visuales claras y revisadas por especialistas.
              </p>
            </div>
            <div>
              <Link
                to={PUBLIC_ROUTES.library}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--signa-border-strong)] bg-[var(--signa-surface)] px-4 py-2 text-sm font-semibold text-[var(--signa-text-primary)] hover:bg-[var(--signa-surface-muted)] transition-colors"
              >
                <span>Ir a la biblioteca</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Card>

          <Card interactive className="flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2.5 text-base font-bold text-[var(--signa-text-primary)]">
                  <GraduationCap
                    className="h-5 w-5 text-[var(--signa-secondary-text)]"
                    aria-hidden="true"
                  />
                  <span>Modo de aprendizaje y práctica</span>
                </span>
                <Badge variant="neutral">Próximamente</Badge>
              </div>
              <p className="text-sm leading-relaxed text-[var(--signa-text-muted)]">
                Ejercicios interactivos y seguimiento de progreso pensados para quienes desean
                practicar vocabulario básico de LSEC a su propio ritmo.
              </p>
            </div>
            <div>
              <Link
                to={PUBLIC_ROUTES.learning}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--signa-border-strong)] bg-[var(--signa-surface)] px-4 py-2 text-sm font-semibold text-[var(--signa-text-primary)] hover:bg-[var(--signa-surface-muted)] transition-colors"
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
        <Card className="flex flex-col justify-between gap-4 border-l-4 border-l-[var(--signa-primary)] sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <h2
              id="academic-scope-heading"
              className="text-base sm:text-lg font-bold text-[var(--signa-text-primary)]"
            >
              Proyecto académico en desarrollo
            </h2>
            <p className="max-w-3xl text-sm leading-relaxed text-[var(--signa-text-secondary)]">
              Signa AI se enfoca inicialmente en señas estáticas aisladas de la Lengua de Señas
              Ecuatoriana (LSEC). No traduce conversaciones continuas ni sustituye a intérpretes
              profesionales.
            </p>
          </div>
          <Link
            to={PUBLIC_ROUTES.about}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-[var(--signa-border-strong)] bg-[var(--signa-surface-muted)] px-4 py-2 text-sm font-semibold text-[var(--signa-primary-text)] hover:bg-[var(--signa-primary-subtle)] transition-colors"
          >
            <span>Acerca del proyecto</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Card>
      </section>
    </div>
  );
}
