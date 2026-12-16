import { AlertTriangle, CameraOff, Cpu, FileWarning, Scale, ShieldCheck } from 'lucide-react';
import { Alert } from '@/components/ui';

/**
 * Contenido informativo del borrador del aviso de privacidad (LOPDP – Ecuador).
 * No inventa datos del responsable del tratamiento ni constituye consentimiento jurídico definitivo.
 */
export function PrivacyNoticeContent() {
  return (
    <div className="space-y-4">
      <Alert variant="warning" title="Borrador pendiente de validación jurídica (LOPDP – Ecuador)">
        Este aviso es una versión preliminar de interfaz correspondiente a la Entrega 1.1. No
        registra consentimientos jurídicos definitivos y será validado legalmente antes de la
        Entrega 1.3 y de cualquier captura de muestras en la Fase 3.
      </Alert>

      <ul className="space-y-3">
        <li className="flex items-start gap-3">
          <Cpu
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--signa-primary-text)]"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-[var(--signa-text-primary)]">
              Procesamiento local diseñado por defecto
            </p>
            <p className="text-sm text-[var(--signa-text-muted)]">
              El reconocimiento cotidiano de señas estáticas se ejecutará localmente en tu
              dispositivo sin enviar fotografías, videos ni puntos de referencia de tus manos a
              servidores remotos.
            </p>
          </div>
        </li>

        <li className="flex items-start gap-3">
          <CameraOff
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--signa-primary-text)]"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-[var(--signa-text-primary)]">
              Aceptar este aviso NO activa tu cámara
            </p>
            <p className="text-sm text-[var(--signa-text-muted)]">
              La cámara permanecerá siempre apagada hasta que decidas encenderla manualmente (cuando
              se integre en la Fase 2) y podrás detenerla en cualquier momento.
            </p>
          </div>
        </li>

        <li className="flex items-start gap-3">
          <ShieldCheck
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--signa-primary-text)]"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-[var(--signa-text-primary)]">
              Separación del consentimiento de investigación
            </p>
            <p className="text-sm text-[var(--signa-text-muted)]">
              Este aviso informativo es independiente del consentimiento informado específico que se
              requerirá para participar voluntariamente en la investigación o aportar muestras al
              dataset (participantes adultos ≥ 18 años).
            </p>
          </div>
        </li>

        <li className="flex items-start gap-3">
          <Scale
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--signa-primary-text)]"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-[var(--signa-text-primary)]">
              Responsable del tratamiento y derechos ARCO+P (Pendiente)
            </p>
            <p className="text-sm text-[var(--signa-text-muted)]">
              Los datos oficiales del responsable del tratamiento, correo institucional y canal de
              atención de derechos bajo la Ley Orgánica de Protección de Datos Personales (LOPDP) de
              Ecuador se incorporarán tras su validación institucional formal.
            </p>
          </div>
        </li>

        <li className="flex items-start gap-3">
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--signa-warning-text)]"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-[var(--signa-text-primary)]">
              Alcance académico y no sustitución de intérpretes
            </p>
            <p className="text-sm text-[var(--signa-text-muted)]">
              Signa AI es una herramienta experimental para un vocabulario acotado de señas
              estáticas de la Lengua de Señas Ecuatoriana (LSEC). No sustituye a intérpretes
              profesionales ni realiza identificación biométrica.
            </p>
          </div>
        </li>
      </ul>

      <p className="inline-flex items-center gap-1.5 text-xs text-[var(--signa-text-muted)]">
        <FileWarning className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Gestión definitiva del registro de consentimiento: Entrega 1.3.</span>
      </p>
    </div>
  );
}
