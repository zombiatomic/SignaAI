import { cn } from '@/utils/cn';

export interface HandLandmarksIllustrationProps {
  className?: string;
}

/**
 * Ilustración tecnológica conceptual en SVG puro + CSS de una mano estilizada
 * con 21 nodos de referencia y conexiones de visión artificial.
 * No representa una seña LSEC validada ni una detección real.
 */
export function HandLandmarksIllustration({ className }: HandLandmarksIllustrationProps) {
  // 21 nodos conceptuales (0: muñeca, 1-4: pulgar, 5-8: índice, 9-12: medio, 13-16: anular, 17-20: meñique)
  const nodes: Array<{ id: number; x: number; y: number; key?: boolean }> = [
    { id: 0, x: 170, y: 298, key: true }, // Muñeca
    // Pulgar
    { id: 1, x: 126, y: 274 },
    { id: 2, x: 96, y: 244 },
    { id: 3, x: 74, y: 212 },
    { id: 4, x: 56, y: 184, key: true },
    // Índice
    { id: 5, x: 132, y: 196 },
    { id: 6, x: 118, y: 146 },
    { id: 7, x: 110, y: 108 },
    { id: 8, x: 104, y: 74, key: true },
    // Medio
    { id: 9, x: 164, y: 184 },
    { id: 10, x: 162, y: 128 },
    { id: 11, x: 162, y: 88 },
    { id: 12, x: 162, y: 54, key: true },
    // Anular
    { id: 13, x: 196, y: 192 },
    { id: 14, x: 204, y: 140 },
    { id: 15, x: 210, y: 102 },
    { id: 16, x: 214, y: 68, key: true },
    // Meñique
    { id: 17, x: 226, y: 210 },
    { id: 18, x: 242, y: 168 },
    { id: 19, x: 254, y: 136 },
    { id: 20, x: 264, y: 108, key: true },
  ];

  const connections: Array<[number, number]> = [
    // Palma
    [0, 1],
    [0, 5],
    [0, 9],
    [0, 13],
    [0, 17],
    [5, 9],
    [9, 13],
    [13, 17],
    // Pulgar
    [1, 2],
    [2, 3],
    [3, 4],
    // Índice
    [5, 6],
    [6, 7],
    [7, 8],
    // Medio
    [9, 10],
    [10, 11],
    [11, 12],
    // Anular
    [13, 14],
    [14, 15],
    [15, 16],
    // Meñique
    [17, 18],
    [18, 19],
    [19, 20],
  ];

  return (
    <figure
      className={cn(
        'relative overflow-hidden rounded-2xl border border-violet-500/25 bg-slate-950 p-5 sm:p-6 shadow-[var(--signa-shadow-lg)]',
        className,
      )}
    >
      {/* Resplandor ambiental violeta / índigo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-violet-600/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-16 h-52 w-52 rounded-full bg-indigo-500/20 blur-3xl"
      />

      {/* Encabezado sutil de la tarjeta conceptual */}
      <div className="relative z-10 flex items-center justify-between gap-2 pb-3 text-xs font-medium text-slate-300">
        <span className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-violet-400 signa-animate-pulse-soft"
          />
          <span>Visión artificial · 21 puntos de referencia</span>
        </span>
        <span className="rounded-full border border-violet-400/30 bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-violet-200">
          Conceptual
        </span>
      </div>

      {/* Lienzo SVG de mano estilizada + grafo de landmarks */}
      <div className="relative z-10 mx-auto max-w-[320px] signa-animate-float">
        <svg
          viewBox="0 0 340 340"
          fill="none"
          role="img"
          aria-label="Ilustración conceptual de una mano con 21 puntos de referencia conectados mediante líneas de visión artificial"
          className="h-auto w-full"
        >
          <defs>
            <linearGradient
              id="hand-edge-grad"
              x1="56"
              y1="54"
              x2="264"
              y2="298"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#A78BFA" />
              <stop offset="50%" stopColor="#818CF8" />
              <stop offset="100%" stopColor="#6D28D9" />
            </linearGradient>
            <radialGradient id="hand-palm-glow" cx="50%" cy="52%" r="48%">
              <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.28" />
              <stop offset="65%" stopColor="#4F46E5" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>
            <pattern id="hand-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="#334155"
                strokeWidth="0.6"
                opacity="0.4"
              />
            </pattern>
          </defs>

          {/* Cuadrícula tecnológica sutil */}
          <rect x="8" y="8" width="324" height="324" rx="20" fill="url(#hand-grid)" />
          <circle cx="168" cy="186" r="136" fill="url(#hand-palm-glow)" />

          {/* Esquinas de visor */}
          <path
            d="M24 52V28a4 4 0 0 1 4-4h24"
            stroke="#818CF8"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.65"
          />
          <path
            d="M288 24h24a4 4 0 0 1 4 4v24"
            stroke="#818CF8"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.65"
          />
          <path
            d="M24 288v24a4 4 0 0 0 4 4h24"
            stroke="#818CF8"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.65"
          />
          <path
            d="M288 316h24a4 4 0 0 0 4-4v-24"
            stroke="#818CF8"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.65"
          />

          {/* Silueta translúcida estilizada de la mano */}
          <path
            d="M142 308c-28-8-46-28-62-56l-30-54c-6-11-1-24 10-28 9-3 19 1 25 10l18 28-14-122c-2-12 6-22 18-23 11-1 20 7 22 18l10 74 4-94c1-12 10-21 22-21s21 9 21 21l-1 94 14-82c2-11 12-19 23-17 11 2 19 12 17 23l-14 86 24-56c5-10 16-15 26-10 10 5 14 16 10 26l-36 92c-12 32-38 56-74 60-9 1-16 0-23-2Z"
            fill="#6D28D9"
            fillOpacity="0.12"
            stroke="#A78BFA"
            strokeOpacity="0.32"
            strokeWidth="1.5"
          />

          {/* Conexiones entre puntos de referencia */}
          <g stroke="url(#hand-edge-grad)" strokeWidth="2.4" strokeLinecap="round" opacity="0.9">
            {connections.map(([fromId, toId]) => {
              const a = nodes[fromId];
              const b = nodes[toId];
              if (!a || !b) return null;
              return <line key={`${fromId}-${toId}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
            })}
          </g>

          {/* Nodos de los 21 puntos */}
          {nodes.map((node) => (
            <g key={node.id}>
              {node.key && (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="10"
                  fill="#8B5CF6"
                  fillOpacity="0.24"
                  className="signa-animate-pulse-soft"
                />
              )}
              <circle
                cx={node.x}
                cy={node.y}
                r={node.key ? 5 : 3.6}
                fill={node.key ? '#F5F3FF' : '#C4B5FD'}
                stroke={node.key ? '#6D28D9' : '#4F46E5'}
                strokeWidth="2"
              />
            </g>
          ))}
        </svg>
      </div>

      {/* Nota honesta y minimalista */}
      <figcaption className="relative z-10 mt-3 border-t border-slate-800 pt-3 text-center text-xs text-slate-300">
        Ilustración conceptual de visión artificial · No representa una seña validada ni detección
        activa.
      </figcaption>
    </figure>
  );
}
