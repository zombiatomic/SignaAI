import type { DetectedHand, LandmarkPoint3D } from '@/types/vision';

/**
 * Conexiones anatómicas oficiales de MediaPipe Hand Landmarker (21 puntos, 21 aristas).
 */
export const OFFICIAL_HAND_CONNECTIONS: readonly (readonly [number, number])[] = [
  // Pulgar
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  // Índice
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  // Medio
  [5, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  // Anular
  [9, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  // Meñique
  [13, 17],
  [17, 18],
  [18, 19],
  [19, 20],
  // Base de la palma
  [0, 17],
];

export interface VideoCanvasLayout {
  videoWidth: number;
  videoHeight: number;
  canvasWidth: number;
  canvasHeight: number;
  objectFit: 'cover' | 'contain';
  mirrored: boolean;
}

export interface ProjectedCanvasPoint {
  x: number;
  y: number;
}

/**
 * Proyecta un landmark normalizado [0, 1] del detector al espacio del Canvas respetando
 * relación de aspecto, object-fit (cover/contain) y espejado visual SIN alterar los datos crudos.
 */
export function projectLandmarkToCanvas(
  point: LandmarkPoint3D,
  layout: VideoCanvasLayout,
): ProjectedCanvasPoint {
  const { videoWidth, videoHeight, canvasWidth, canvasHeight, objectFit, mirrored } = layout;

  if (videoWidth <= 0 || videoHeight <= 0 || canvasWidth <= 0 || canvasHeight <= 0) {
    return { x: 0, y: 0 };
  }

  const videoAspect = videoWidth / videoHeight;
  const canvasAspect = canvasWidth / canvasHeight;

  let drawWidth = canvasWidth;
  let drawHeight = canvasHeight;
  let offsetX = 0;
  let offsetY = 0;

  if (objectFit === 'cover') {
    if (canvasAspect > videoAspect) {
      drawWidth = canvasWidth;
      drawHeight = canvasWidth / videoAspect;
      offsetY = (canvasHeight - drawHeight) / 2;
    } else {
      drawHeight = canvasHeight;
      drawWidth = canvasHeight * videoAspect;
      offsetX = (canvasWidth - drawWidth) / 2;
    }
  } else {
    if (canvasAspect > videoAspect) {
      drawHeight = canvasHeight;
      drawWidth = canvasHeight * videoAspect;
      offsetX = (canvasWidth - drawWidth) / 2;
    } else {
      drawWidth = canvasWidth;
      drawHeight = canvasWidth / videoAspect;
      offsetY = (canvasHeight - drawHeight) / 2;
    }
  }

  const normalizedX = mirrored ? 1 - point.x : point.x;
  return {
    x: offsetX + normalizedX * drawWidth,
    y: offsetY + point.y * drawHeight,
  };
}

/**
 * Limpia completamente el Canvas superpuesto (cuando no hay manos o se detiene el video).
 */
export function clearLandmarkCanvas(canvas: HTMLCanvasElement | null): void {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

const HAND_STYLES = [
  {
    connectionColor: 'rgba(139, 92, 246, 0.92)', // violet-500
    pointFill: '#A78BFA',
    wristFill: '#C4B5FD',
    pointStroke: '#1E1B4B',
  },
  {
    connectionColor: 'rgba(56, 189, 248, 0.92)', // sky-400
    pointFill: '#38BDF8',
    wristFill: '#BAE6FD',
    pointStroke: '#0C4A6E',
  },
] as const;

/**
 * Dibuja los 21 landmarks y conexiones oficiales de cada mano detectada en el Canvas.
 */
export function drawDetectedHandsOnCanvas(
  canvas: HTMLCanvasElement,
  hands: readonly DetectedHand[],
  layout: VideoCanvasLayout,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
  const targetWidth = Math.max(1, Math.round(layout.canvasWidth * dpr));
  const targetHeight = Math.max(1, Math.round(layout.canvasHeight * dpr));

  if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
    canvas.width = targetWidth;
    canvas.height = targetHeight;
  }

  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, layout.canvasWidth, layout.canvasHeight);

  if (hands.length === 0) {
    ctx.restore();
    return;
  }

  for (const hand of hands) {
    if (hand.landmarks.length === 0) continue;
    const style = HAND_STYLES[hand.handIndex % HAND_STYLES.length] ?? HAND_STYLES[0];
    const projected = hand.landmarks.map((pt) => projectLandmarkToCanvas(pt, layout));

    // 1. Conexiones anatómicas
    ctx.strokeStyle = style.connectionColor;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();

    for (const [startIdx, endIdx] of OFFICIAL_HAND_CONNECTIONS) {
      const start = projected[startIdx];
      const end = projected[endIdx];
      if (!start || !end) continue;
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
    }
    ctx.stroke();

    // 2. Puntos de referencia (21 landmarks)
    for (let i = 0; i < projected.length; i += 1) {
      const pt = projected[i];
      if (!pt) continue;
      const isWrist = i === 0;
      const radius = isWrist ? 5.5 : 4;

      ctx.beginPath();
      ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = isWrist ? style.wristFill : style.pointFill;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = style.pointStroke;
      ctx.stroke();
    }
  }

  ctx.restore();
}
