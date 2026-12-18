import { AlertTriangle, CameraOff, Cpu, FileWarning, Scale, ShieldCheck } from 'lucide-react';
import { Alert } from '@/components/ui';

const PRIVACY_SECTIONS = [
  {
    icon: Cpu,
    title: 'Procesamiento local en tu dispositivo',
    text: 'Procesamiento de video local. Signa AI no graba ni envía las imágenes de tu cámara ni los puntos de referencia de tus manos a servidores externos.',
  },
  {
    icon: CameraOff,
    title: 'Aceptar este aviso no enciende tu cámara',
    text: 'Tu cámara permanecerá apagada hasta que decidas activarla manualmente y podrás pausarla o detenerla en cualquier instante. No se solicita acceso al micrófono.',
  },
  {
    icon: ShieldCheck,
    title: 'Separación respecto al consentimiento de investigación',
    text: 'Este aviso informativo es independiente del consentimiento específico requerido para participar voluntariamente en investigación o aportar muestras (solo adultos ≥ 18 años).',
  },
  {
    icon: Scale,
    title: 'Responsable del tratamiento y derechos (LOPDP – Ecuador)',
    text: 'Los datos oficiales del responsable del tratamiento y el canal formal para derechos ARCO+P bajo la Ley Orgánica de Protección de Datos Personales se incorporarán tras su validación institucional.',
  },
  {
    icon: AlertTriangle,
    title: 'Alcance inclusivo y no sustitución de intérpretes',
    text: 'Signa AI es un proyecto académico para un conjunto acotado de señas estáticas de LSEC. No realiza identificación biométrica ni sustituye a intérpretes profesionales.',
  },
];

/**
 * Contenido informativo del borrador del aviso de privacidad (LOPDP – Ecuador).
 * Conserva íntegramente su carácter de borrador jurídico sin inventar datos legales.
 */
export function PrivacyNoticeContent() {
  return (
    <div className="space-y-4">
      <Alert variant="warning" title="Borrador pendiente de validación jurídica (LOPDP – Ecuador)">
        Este aviso preliminar presenta las garantías de privacidad previstas para Signa AI. No
        registra un consentimiento jurídico definitivo y será revisado legalmente antes de habilitar
        el registro formal o cualquier recolección de muestras.
      </Alert>

      <ul className="space-y-2.5">
        {PRIVACY_SECTIONS.map((section) => {
          const Icon = section.icon;
          return (
            <li
              key={section.title}
              className="flex items-start gap-3 rounded-xl border border-[var(--signa-border)] bg-[var(--signa-surface-muted)] p-3.5"
            >
              <div
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--signa-primary-subtle)] text-[var(--signa-primary-text)]"
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="space-y-0.5">
                <p className="text-sm font-bold text-[var(--signa-text-primary)]">
                  {section.title}
                </p>
                <p className="text-xs sm:text-sm leading-relaxed text-[var(--signa-text-muted)]">
                  {section.text}
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="inline-flex items-center gap-1.5 text-xs text-[var(--signa-text-muted)]">
        <FileWarning className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          Borrador informativo de interfaz · No se almacenan datos personales al continuar.
        </span>
      </p>
    </div>
  );
}
