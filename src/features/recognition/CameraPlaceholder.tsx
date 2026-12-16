import { CameraOff, Cpu, Hand, Pause, Play, Square } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';

export interface CameraPlaceholderProps {
  onPendingActionInfo?: (message: string) => void;
}

/**
 * Representación visual del panel de cámara y área de landmarks.
 * Entrega 1.1: NO invoca getUserMedia ni solicita permisos reales de cámara.
 */
export function CameraPlaceholder({ onPendingActionInfo }: CameraPlaceholderProps) {
  return (
    <Card padding="none" className="overflow-hidden">
      {/* Barra superior de estado visual */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--signa-border)] bg-[var(--signa-surface-muted)] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="neutral" icon={<CameraOff className="h-3.5 w-3.5" />}>
            Cámara desactivada
          </Badge>
          <Badge variant="primary" icon={<Cpu className="h-3.5 w-3.5" />}>
            Procesamiento local planificado (sin envío de video)
          </Badge>
        </div>
        <Badge variant="warning">Integración de cámara: Fase 2</Badge>
      </div>

      {/* Área visual de cámara + capa reservada para landmarks */}
      <div className="relative flex aspect-video w-full flex-col items-center justify-center bg-slate-950 px-6 py-8 text-center text-slate-100">
        {/* Marco guía de encuadre accesible */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 sm:inset-6 rounded-xl border-2 border-dashed border-violet-400/35"
        />

        <div className="relative z-10 flex max-w-md flex-col items-center space-y-3">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-600/25 text-violet-200 ring-1 ring-violet-400/40">
            <CameraOff className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-white">
            Cámara inactiva en Entrega 1.1
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Esta vista muestra la interfaz visual del futuro motor de visión artificial. No se
            solicita acceso a tu cámara ni se captura video en esta entrega.
          </p>
        </div>

        {/* Subárea visual para futura superposición de los 21 puntos de referencia por mano */}
        <div className="relative z-10 mt-6 inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/90 px-3.5 py-1.5 text-xs font-medium text-slate-200">
          <Hand className="h-4 w-4 text-violet-300" aria-hidden="true" />
          <span>
            Área reservada para puntos de referencia de manos (21 landmarks · Entrega 2.2)
          </span>
        </div>
      </div>

      {/* Controles de cámara explícitamente identificados como pendientes */}
      <div className="space-y-3 border-t border-[var(--signa-border)] bg-[var(--signa-surface)] p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="primary"
            disabled
            leftIcon={<Play className="h-4 w-4" />}
            aria-describedby="camera-controls-pending-note"
          >
            Activar cámara (Pendiente Fase 2)
          </Button>
          <Button
            variant="outline"
            disabled
            leftIcon={<Pause className="h-4 w-4" />}
            aria-describedby="camera-controls-pending-note"
          >
            Pausar (Pendiente)
          </Button>
          <Button
            variant="outline"
            disabled
            leftIcon={<Square className="h-4 w-4" />}
            aria-describedby="camera-controls-pending-note"
          >
            Detener (Pendiente)
          </Button>

          {onPendingActionInfo && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                onPendingActionInfo(
                  'La integración real de cámara (getUserMedia) y MediaPipe HandLandmarker está planificada para las Entregas 2.1 y 2.2.',
                )
              }
            >
              ¿Cuándo se activará?
            </Button>
          )}
        </div>

        <p
          id="camera-controls-pending-note"
          className="text-xs sm:text-sm text-[var(--signa-text-muted)]"
        >
          Los controles de cámara permanecerán deshabilitados hasta la Entrega 2.1. Cuando se
          integre, la cámara siempre requerirá tu activación manual y nunca se encenderá de forma
          automática.
        </p>
      </div>
    </Card>
  );
}
