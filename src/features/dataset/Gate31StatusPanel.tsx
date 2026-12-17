import { AlertTriangle, CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import { Badge, Card } from '@/components/ui';
import { GATE_31_ITEMS, type GateItemStatus } from '@/config/gate31Status';

const STATUS_META: Record<
  GateItemStatus,
  {
    label: string;
    variant: 'success' | 'warning' | 'error' | 'secondary';
    icon: typeof CheckCircle2;
  }
> = {
  verificado: { label: 'Verificado', variant: 'success', icon: CheckCircle2 },
  verificacion_parcial: {
    label: 'Verificación parcial',
    variant: 'secondary',
    icon: AlertTriangle,
  },
  pendiente: { label: 'Pendiente', variant: 'warning', icon: Clock },
  bloqueado: { label: 'Bloqueado', variant: 'error', icon: ShieldAlert },
};

/**
 * Panel transparente del estado documental de la Compuerta Temprana 3.1.
 */
export function Gate31StatusPanel() {
  return (
    <Card as="section" aria-labelledby="gate31-heading" className="space-y-4">
      <div className="space-y-1">
        <h2 id="gate31-heading" className="text-lg font-bold text-[var(--signa-text-primary)]">
          Estado de la Compuerta Temprana 3.1 (Datos LSEC y LOPDP)
        </h2>
        <p className="text-sm text-[var(--signa-text-muted)]">
          Seguimiento activo de validaciones externas requeridas antes de descargar datasets,
          capturar muestras reales de participantes o entrenar modelos.
        </p>
      </div>

      <ul className="divide-y divide-[var(--signa-border)]">
        {GATE_31_ITEMS.map((item) => {
          const meta = STATUS_META[item.status];
          const Icon = meta.icon;
          return (
            <li
              key={item.id}
              className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="space-y-1.5 pr-2">
                <p className="text-sm font-semibold text-[var(--signa-text-primary)]">
                  <span className="mr-1.5 font-mono text-xs text-[var(--signa-text-muted)]">
                    {item.id}
                  </span>
                  {item.aspect}
                </p>
                <p className="text-xs sm:text-sm text-[var(--signa-text-muted)]">{item.detail}</p>
                {item.breakdown && (
                  <ul className="mt-2 space-y-1 rounded-md border border-[var(--signa-border)] bg-[var(--signa-surface-muted)] p-3 text-xs text-[var(--signa-text-secondary)]">
                    {item.breakdown.map((line) => (
                      <li key={line}>• {line}</li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="shrink-0">
                <Badge variant={meta.variant} icon={<Icon className="h-3.5 w-3.5" />}>
                  {meta.label}
                </Badge>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
