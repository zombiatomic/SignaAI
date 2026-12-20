import { validateFeatureVector } from '@/features/recognition/vision/featureExtractor';
import type { ExperimentalSignLabel, GeometricClassificationResult } from '@/types/recognition';

interface Point3D {
  x: number;
  y: number;
  z: number;
}

interface FingerGeometry {
  mcp: Point3D;
  pip: Point3D;
  dip: Point3D;
  tip: Point3D;
  pipAngle: number;
  dipAngle: number;
  extensionRatio: number;
  tipToWrist: number;
  tipToMcp: number;
  extended: boolean;
  folded: boolean;
}

export interface ExperimentalSignMetadata {
  label: ExperimentalSignLabel;
  category: 'vocal' | 'consonante';
  shortHint: string;
}

/**
 * Catálogo experimental basado en referencias pedagógicas ecuatorianas de LSEC
 * (Diccionario Digital LSEC «Gabriel Román» CONADIS–FENASEC y literatura académica LSEC).
 * Todas las clases son experimentales y permanecen pendientes de validación por ESP01.
 */
export const EXPERIMENTAL_SIGN_CATALOG: readonly ExperimentalSignMetadata[] = [
  {
    label: 'A',
    category: 'vocal',
    shortHint: 'Puño cerrado con el pulgar extendido al costado lateral del índice.',
  },
  {
    label: 'E',
    category: 'vocal',
    shortHint: 'Dedos encogidos hacia la palma con el pulgar doblado bajo las yemas.',
  },
  {
    label: 'I',
    category: 'vocal',
    shortHint: 'Solo el dedo meñique extendido hacia arriba; los demás dedos cerrados.',
  },
  {
    label: 'O',
    category: 'vocal',
    shortHint: 'Dedos curvados uniendo las yemas con el pulgar formando un círculo.',
  },
  {
    label: 'U',
    category: 'vocal',
    shortHint: 'Dedos índice y medio extendidos hacia arriba y juntos; anular y meñique cerrados.',
  },
  {
    label: 'L',
    category: 'consonante',
    shortHint: 'Índice hacia arriba y pulgar extendido en ángulo recto formando una L.',
  },
] as const;

const RAD_TO_DEG = 180 / Math.PI;

function dist3D(a: Point3D, b: Point3D): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

function distXY(a: Point3D, b: Point3D): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Proyección lateral de `point` respecto a `indexMcp` a lo largo del eje palmar
 * `ringMcp -> indexMcp` (invariante a mano izquierda/derecha y rotaciones leves).
 * - Valores >= 0: lado externo/radial del dedo índice (posición lateral del pulgar en A).
 * - Valores negativos pronunciados: hacia el interior de la palma frente al medio/anular (pulgar plegado en E).
 */
function lateralOffsetFromIndexMcp(point: Point3D, indexMcp: Point3D, ringMcp: Point3D): number {
  const latX = indexMcp.x - ringMcp.x;
  const latY = indexMcp.y - ringMcp.y;
  const latZ = indexMcp.z - ringMcp.z;
  const latNorm = Math.hypot(latX, latY, latZ);
  if (latNorm < 1e-6) {
    return 0;
  }
  return (
    ((point.x - indexMcp.x) * latX +
      (point.y - indexMcp.y) * latY +
      (point.z - indexMcp.z) * latZ) /
    latNorm
  );
}

function angleBetweenVectorsDeg(u: Point3D, v: Point3D): number {
  const normU = Math.hypot(u.x, u.y, u.z);
  const normV = Math.hypot(v.x, v.y, v.z);
  if (normU < 1e-6 || normV < 1e-6) {
    return 0;
  }
  const cos = Math.max(-1, Math.min(1, (u.x * v.x + u.y * v.y + u.z * v.z) / (normU * normV)));
  return Math.acos(cos) * RAD_TO_DEG;
}

/**
 * Ángulo interior en el vértice B formado por los segmentos B→A y B→C (180° = completamente recto).
 */
function jointAngleDeg(a: Point3D, b: Point3D, c: Point3D): number {
  return angleBetweenVectorsDeg(
    { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z },
    { x: c.x - b.x, y: c.y - b.y, z: c.z - b.z },
  );
}

function readHandPointsFromV2Vector(vector: Float32Array, slotOffset: 0 | 63): Point3D[] {
  const points: Point3D[] = [];
  for (let i = 0; i < 21; i += 1) {
    const base = slotOffset + i * 3;
    points.push({
      x: vector[base] ?? 0,
      y: vector[base + 1] ?? 0,
      z: vector[base + 2] ?? 0,
    });
  }
  return points;
}

function analyzeFinger(
  pts: Point3D[],
  mcpIdx: number,
  pipIdx: number,
  dipIdx: number,
  tipIdx: number,
): FingerGeometry {
  const wrist = pts[0]!;
  const mcp = pts[mcpIdx]!;
  const pip = pts[pipIdx]!;
  const dip = pts[dipIdx]!;
  const tip = pts[tipIdx]!;

  const pipAngle = jointAngleDeg(mcp, pip, dip);
  const dipAngle = jointAngleDeg(pip, dip, tip);
  const tipToWrist = dist3D(tip, wrist);
  const pipToWrist = Math.max(dist3D(pip, wrist), 1e-4);
  const extensionRatio = tipToWrist / pipToWrist;
  const tipToMcp = dist3D(tip, mcp);

  const extended = pipAngle >= 148 && dipAngle >= 140 && extensionRatio >= 1.2;
  const folded = !extended && (pipAngle <= 125 || extensionRatio <= 1.08);

  return {
    mcp,
    pip,
    dip,
    tip,
    pipAngle,
    dipAngle,
    extensionRatio,
    tipToWrist,
    tipToMcp,
    extended,
    folded,
  };
}

/**
 * Clasificador geométrico experimental, determinista y puro sobre el contrato activo
 * `signa_lsec_features_v2` (132 float32).
 *
 * - Depende exclusivamente de los 21 landmarks normalizados del fotograma actual.
 * - Rechaza entradas inválidas, manos ausentes, configuraciones ambiguas y gestos desconocidos.
 * - No emite probabilidades estadísticas ni porcentajes de precisión ficticios.
 * - Mantiene separación completa respecto al futuro motor de inferencia ML/ONNX.
 */
export function classifyGeometricSignFromVector(
  vector: Float32Array | null | undefined,
): GeometricClassificationResult {
  if (!vector) {
    return {
      status: 'no_hands',
      label: null,
      handUsed: null,
      competingLabels: [],
      reason: 'NO_HANDS_DETECTED',
    };
  }

  if (!validateFeatureVector(vector)) {
    return {
      status: 'invalid_input',
      label: null,
      handUsed: null,
      competingLabels: [],
      reason: 'INVALID_FEATURE_VECTOR',
    };
  }

  const hasLeft = vector[126] === 1;
  const hasRight = vector[127] === 1;

  if (!hasLeft && !hasRight) {
    return {
      status: 'no_hands',
      label: null,
      handUsed: null,
      competingLabels: [],
      reason: 'NO_HANDS_DETECTED',
    };
  }

  if (hasLeft && hasRight) {
    return {
      status: 'unknown',
      label: null,
      handUsed: null,
      competingLabels: [],
      reason: 'TWO_HANDS_NOT_SUPPORTED',
    };
  }

  const handUsed: 'left' | 'right' = hasLeft ? 'left' : 'right';
  const pts = readHandPointsFromV2Vector(vector, hasLeft ? 0 : 63);

  const wrist = pts[0]!;
  const thumbMcp = pts[2]!;
  const thumbIp = pts[3]!;
  const thumbTip = pts[4]!;
  const middleMcp = pts[9]!;
  const ringMcp = pts[13]!;

  // Orientación básica: nudillos por encima de la muñeca (en coordenadas de imagen, y crece hacia abajo)
  const palmVerticalDelta = middleMcp.y - wrist.y;
  if (palmVerticalDelta > -0.22) {
    return {
      status: 'unknown',
      label: null,
      handUsed,
      competingLabels: [],
      reason: 'HAND_NOT_UPRIGHT',
    };
  }

  const index = analyzeFinger(pts, 5, 6, 7, 8);
  const middle = analyzeFinger(pts, 9, 10, 11, 12);
  const ring = analyzeFinger(pts, 13, 14, 15, 16);
  const pinky = analyzeFinger(pts, 17, 18, 19, 20);

  const thumbIpAngle = jointAngleDeg(thumbMcp, thumbIp, thumbTip);
  const thumbToIndexMcp = dist3D(thumbTip, index.mcp);
  const thumbToIndexPip = dist3D(thumbTip, index.pip);
  const thumbToMiddleMcp = dist3D(thumbTip, middleMcp);
  const thumbToRingMcp = dist3D(thumbTip, ringMcp);
  const thumbToIndexTip = dist3D(thumbTip, index.tip);
  const thumbToMiddleTip = dist3D(thumbTip, middle.tip);
  const thumbToIndexTipXY = distXY(thumbTip, index.tip);
  const thumbToMiddleTipXY = distXY(thumbTip, middle.tip);
  const ringToMiddleTip = dist3D(ring.tip, middle.tip);
  const indexToMiddleTip = dist3D(index.tip, middle.tip);
  const thumbLateralOffset = lateralOffsetFromIndexMcp(thumbTip, index.mcp, ringMcp);

  const thumbAxis: Point3D = {
    x: thumbTip.x - thumbMcp.x,
    y: thumbTip.y - thumbMcp.y,
    z: thumbTip.z - thumbMcp.z,
  };
  const indexAxis: Point3D = {
    x: index.tip.x - index.mcp.x,
    y: index.tip.y - index.mcp.y,
    z: index.tip.z - index.mcp.z,
  };
  const thumbIndexAngleDeg = angleBetweenVectorsDeg(thumbAxis, indexAxis);

  const matched: ExperimentalSignLabel[] = [];

  // 1. Vocal I: solo meñique extendido hacia arriba; índice, medio y anular plegados; pulgar no abducido como Y
  const isI =
    pinky.extended &&
    index.folded &&
    middle.folded &&
    ring.folded &&
    thumbToMiddleMcp <= 0.85 &&
    thumbToIndexMcp <= 0.78;
  if (isI) {
    matched.push('I');
  }

  // 2. Vocal U: índice y medio extendidos hacia arriba y juntos (paralelos); anular y meñique plegados
  const isU =
    index.extended &&
    middle.extended &&
    ring.folded &&
    pinky.folded &&
    indexToMiddleTip <= 0.42 &&
    thumbToMiddleMcp <= 0.85;
  if (isU) {
    matched.push('U');
  }

  // 3. Consonante L: índice extendido y pulgar extendido en ángulo recto (~L); medio, anular y meñique plegados
  const isL =
    index.extended &&
    middle.folded &&
    ring.folded &&
    pinky.folded &&
    thumbIpAngle >= 135 &&
    thumbToIndexMcp >= 0.42 &&
    thumbToMiddleMcp >= 0.68 &&
    thumbToIndexTip >= 0.85 &&
    thumbIndexAngleDeg >= 38 &&
    thumbIndexAngleDeg <= 130;
  if (isL) {
    matched.push('L');
  }

  // Evaluaciones para configuraciones con los 4 dedos no extendidos (A, E, O)
  const noneOfFourExtended =
    !index.extended && !middle.extended && !ring.extended && !pinky.extended;

  if (noneOfFourExtended) {
    // 4. Vocal O: dedos arqueados formando círculo con la punta del pulgar cerca de las yemas índice y medio.
    // Usa tolerancia moderada 3D + XY para resistir jitter de profundidad relativa Z de MediaPipe al rotar levemente la mano.
    const isO =
      thumbToIndexTip <= 0.44 &&
      thumbToIndexTipXY <= 0.38 &&
      thumbToMiddleTip <= 0.56 &&
      thumbToMiddleTipXY <= 0.48 &&
      ringToMiddleTip <= 0.64 &&
      index.tipToWrist >= 0.74 &&
      middle.tipToWrist >= 0.72 &&
      index.tip.y <= index.mcp.y + 0.08 &&
      middle.tip.y <= middle.mcp.y + 0.08 &&
      thumbTip.y <= index.mcp.y + 0.16 &&
      index.pipAngle >= 45 &&
      index.pipAngle <= 160;
    if (isO) {
      matched.push('O');
    }

    // 5. Vocal A: puño cerrado con el pulgar recto reposando en el costado externo/lateral del índice.
    // Evaluada de forma independiente a E usando proyección lateral palmar y separación respecto a la yema del medio.
    const allFourFolded = index.folded && middle.folded && ring.folded && pinky.folded;
    const isA =
      allFourFolded &&
      thumbIpAngle >= 132 &&
      thumbTip.y < thumbMcp.y - 0.12 &&
      thumbTip.y <= index.mcp.y + 0.08 &&
      thumbLateralOffset >= -0.06 &&
      thumbToMiddleMcp >= thumbToIndexMcp + 0.08 &&
      thumbToIndexPip <= 0.64 &&
      thumbToIndexTip >= 0.22 &&
      thumbToMiddleTip >= 0.34;
    if (isA) {
      matched.push('A');
    }

    // 6. Vocal E: dedos encogidos hacia la palma con las yemas aproximándose al pulgar plegado medialmente bajo ellas.
    // Evaluada de forma completamente independiente (sin negación artificial de A): si ambas coinciden, se rechaza como ambigua.
    const fingersCurledLow =
      index.pipAngle <= 128 &&
      middle.pipAngle <= 128 &&
      ring.pipAngle <= 130 &&
      index.tip.y >= index.mcp.y - 0.06 &&
      middle.tip.y >= middle.mcp.y - 0.06;
    const isE =
      fingersCurledLow &&
      thumbLateralOffset <= -0.18 &&
      (thumbToMiddleMcp <= 0.62 || thumbToRingMcp <= 0.66) &&
      thumbTip.y >= index.mcp.y + 0.1 &&
      thumbToIndexTip <= 0.56 &&
      thumbToMiddleTip <= 0.5;
    if (isE) {
      matched.push('E');
    }
  }

  if (matched.length === 0) {
    return {
      status: 'unknown',
      label: null,
      handUsed,
      competingLabels: [],
      reason: 'NO_RULE_MATCHED',
    };
  }

  if (matched.length > 1) {
    return {
      status: 'ambiguous',
      label: null,
      handUsed,
      competingLabels: matched,
      reason: 'AMBIGUOUS_CONFIGURATION',
    };
  }

  return {
    status: 'matched',
    label: matched[0]!,
    handUsed,
    competingLabels: [],
    reason: null,
  };
}
