import { Cpu, Layers, Shield } from 'lucide-react';
import { Badge, Card } from '@/components/ui';

const SUBSYSTEMS = [
  {
    name: '1. Frontend accesible (Activo – Entrega 1.1)',
    detail:
      'React, TypeScript estricto, Tailwind CSS, React Router, identidad visual y tokens WCAG 2.2 AA.',
  },
  {
    name: '2. Motor de visión artificial local (Fase 2)',
    detail:
      'MediaPipe HandLandmarker local en WASM + normalización canónica v1 (133 características).',
  },
  {
    name: '3. Motor de inferencia local (Fase 5)',
    detail:
      'ONNX Runtime Web (WASM en hilo único), verificación SHA-256, rechazo OOD y estabilización temporal.',
  },
  {
    name: '4. Almacenamiento local offline (Fase 7)',
    detail:
      'Service Worker y Dexie.js (IndexedDB) para operar sin conexión cuando los recursos estén validados.',
  },
  {
    name: '5. Backend y seguridad (Entregas 1.2 y 1.3)',
    detail: 'Supabase (PostgreSQL con RLS, Auth y Storage privado con URLs firmadas).',
  },
  {
    name: '6. Gestión de datasets híbridos (Fase 3)',
    detail:
      'Consentimiento PAR01, captura supervisada, validación lingüística ESP01 y versiones SemVer.',
  },
  {
    name: '7. Pipeline de entrenamiento reproducible (Fase 4)',
    detail:
      'Python y Scikit-learn (Random Forest, SVM, MLP) con división estricta por participante y exportación ONNX.',
  },
];

export function PlannedPipelineSummary() {
  return (
    <Card as="section" aria-labelledby="architecture-summary-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="architecture-summary-heading"
          className="text-lg font-bold text-[var(--signa-text-primary)]"
        >
          Arquitectura modular de siete subsistemas
        </h2>
        <div className="flex flex-wrap gap-2">
          <Badge variant="primary" icon={<Cpu className="h-3.5 w-3.5" />}>
            Inferencia local ONNX (WASM)
          </Badge>
          <Badge variant="secondary" icon={<Shield className="h-3.5 w-3.5" />}>
            Sin APIs de IA de pago
          </Badge>
        </div>
      </div>

      <ol className="grid gap-3 sm:grid-cols-2">
        {SUBSYSTEMS.map((sub) => (
          <li
            key={sub.name}
            className="rounded-[var(--signa-radius-md)] border border-[var(--signa-border)] bg-[var(--signa-surface-muted)] p-3.5"
          >
            <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--signa-text-primary)]">
              <Layers
                className="h-4 w-4 shrink-0 text-[var(--signa-primary-text)]"
                aria-hidden="true"
              />
              <span>{sub.name}</span>
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[var(--signa-text-muted)]">{sub.detail}</p>
          </li>
        ))}
      </ol>
    </Card>
  );
}
