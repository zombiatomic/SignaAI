import { CameraOff, Cpu, Hand, Info, Pause, Play, Square } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';

export interface CameraPlaceholderProps {
  onPendingActionInfo?: (message: string) => void;
}

/**
 * Panel visual de cámara y área reservada para puntos de referencia de manos.
 * No invoca getUserMedia ni solicita permisos reales de cámara.
 */
export function CameraPlaceholder({ onPendingActionInfo }: CameraPlaceholderProps) {
  return (
    <Card padding="none" className="overflow-hidden shadow-[var(--signa-shadow-md)]">
      {/* Barra superior compacta */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--signa-border)] bg-[var(--signa-surface-muted)] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="neutral" icon={<CameraOff className="h-3.5 w-3.5" />}>
            Cámara desactivada
          </Badge>
          <Badge variant="primary" icon={<Cpu className="h-3.5 w-3.5" />}>
            Procesamiento local
          </Badge>
        </div>
        <Badge variant="warning">Próximamente</Badge>
      </div>

      {/* Visor de cámara moderno con esquinas de encuadre */}
      <div className="relative flex aspect-video w-full flex-col items-center justify-center overflow-hidden bg-slate-950 px-6 py-8 text-center text-slate-100">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-1/4 h-56 w-56 rounded-full bg-violet-600/20 blur-3xl"
        />

        {/* Guías sutiles de encuadre */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 sm:inset-6 rounded-2xl border border-dashed border-violet-400/30"
        />

        <div className="relative z-10 flex max-w-md flex-col items-center space-y-3">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600/30 to-indigo-600/25 text-violet-200 ring-1 ring-violet-400/40">
            <CameraOff className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-white">Cámara inactiva</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Aquí verás tu cámara cuando se habilite el reconocimiento en vivo. Por ahora no se
            solicita acceso a tu cámara ni se captura video.
          </p>
        </div>

        {/* Capa reservada para puntos de referencia */}
        <div className="relative z-10 mt-6 inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-900/90 px-3.5 py-1.5 text-xs font-medium text-slate-200">
          <Hand className="h-4 w-4 text-violet-300" aria-hidden="true" />
          <span>Área preparada para visualización de puntos de referencia de manos</span>
        </div>
      </div>

      {/* Controles claramente identificados como no disponibles aún */}
      <div className="space-y-3 border-t border-[var(--signa-border)] bg-[var(--signa-surface)] p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="primary"
            disabled
            leftIcon={<Play className="h-4 w-4" />}
            aria-describedby="camera-controls-pending-note"
          >
            Activar cámara (Próximamente)
          </Button>
          <Button
            variant="outline"
            disabled
            leftIcon={<Pause className="h-4 w-4" />}
            aria-describedby="camera-controls-pending-note"
          >
            Pausar
          </Button>
          <Button
            variant="outline"
            disabled
            leftIcon={<Square className="h-4 w-4" />}
            aria-describedby="camera-controls-pending-note"
          >
            Detener
          </Button>

          {onPendingActionInfo && (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<Info className="h-4 w-4" />}
              onClick={() =>
                onPendingActionInfo(
                  'La cámara y la detección local de manos todavía no están activas. Cuando se integren, siempre requerirán tu autorización voluntaria y podrás apagarlas en cualquier momento.',
                )
              }
            >
              Más información
            </Button>
          )}
        </div>

        <p
          id="camera-controls-pending-note"
          className="text-xs text-[var(--signa-text-muted)] leading-relaxed"
        >
          Controles deshabilitados temporalmente. El procesamiento de video se realizará únicamente
          en tu dispositivo, sin guardar grabaciones.
        </p>
      </div>
    </Card>
  );
}
