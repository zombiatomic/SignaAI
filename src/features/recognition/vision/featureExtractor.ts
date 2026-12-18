import contractJson from '@/features/recognition/vision/featureContract.v2.json';
import type {
  FeatureExtractionInput,
  FeatureExtractionResult,
  FeatureNormalizationConfig,
  FeatureRejectionReason,
  FeatureSchemaVersion,
  HandPresenceMask,
  RejectedFeatureExtractionResult,
} from '@/types/features';
import type { DetectedHand, LandmarkPoint3D } from '@/types/vision';

export const FEATURE_CONTRACT_V2 = contractJson;
export const ACTIVE_FEATURE_CONTRACT = contractJson;

export const FEATURE_SCHEMA_VERSION: FeatureSchemaVersion =
  contractJson.schemaVersion as FeatureSchemaVersion;

export const FEATURE_VECTOR_DIMENSION = contractJson.dimension as 132;

export const DEFAULT_FEATURE_NORMALIZATION_CONFIG: Readonly<FeatureNormalizationConfig> = {
  minPalmScale: contractJson.tolerances.minPalmScale,
  epsilon: contractJson.tolerances.epsilon,
  minHandednessScore: contractJson.tolerances.minHandednessScore,
};

const LANDMARKS_PER_HAND = contractJson.tolerances.landmarksPerHand; // 21
const LEFT_HAND_OFFSET = contractJson.layout.leftHand.start; // 0
const RIGHT_HAND_OFFSET = contractJson.layout.rightHand.start; // 63
const PRESENCE_MASK_OFFSET = contractJson.layout.presenceMask.start; // 126
const INTER_MANUAL_OFFSET = contractJson.layout.interManualRelation.start; // 128

const WRIST_IDX = contractJson.normalization.position.anchorLandmarkIndex; // 0
const PALM_LEN_START = contractJson.normalization.scale.landmarksUsed.palmLength[0] ?? 0; // 0
const PALM_LEN_END = contractJson.normalization.scale.landmarksUsed.palmLength[1] ?? 9; // 9
const PALM_WIDTH_START = contractJson.normalization.scale.landmarksUsed.palmWidth[0] ?? 5; // 5
const PALM_WIDTH_END = contractJson.normalization.scale.landmarksUsed.palmWidth[1] ?? 17; // 17

interface AdjustedPoint3D {
  x: number;
  y: number;
  z: number;
}

interface ProcessedHandSlot {
  slot: 'Left' | 'Right';
  wristAdjusted: AdjustedPoint3D;
  scale: number;
  normalizedCoords: number[]; // 63 valores
}

function reject(
  reason: FeatureRejectionReason,
  detail: string,
  presenceMask: HandPresenceMask = { hasLeft: 0, hasRight: 0 },
): RejectedFeatureExtractionResult {
  return {
    valid: false,
    status: 'rejected',
    schemaVersion: FEATURE_SCHEMA_VERSION,
    dimension: FEATURE_VECTOR_DIMENSION,
    vector: null,
    presenceMask,
    reason,
    detail,
  };
}

function euclidean3D(a: AdjustedPoint3D, b: AdjustedPoint3D): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return Math.hypot(dx, dy, dz);
}

function validateAndAdjustLandmarks(
  landmarks: readonly LandmarkPoint3D[],
  aspectFactor: number,
):
  | { ok: true; points: AdjustedPoint3D[] }
  | { ok: false; reason: FeatureRejectionReason; detail: string } {
  if (!Array.isArray(landmarks) || landmarks.length !== LANDMARKS_PER_HAND) {
    return {
      ok: false,
      reason: 'INCOMPLETE_LANDMARKS',
      detail: `Se esperaban exactamente ${LANDMARKS_PER_HAND} landmarks por mano, pero se recibieron ${Array.isArray(landmarks) ? landmarks.length : 0}.`,
    };
  }

  const adjusted: AdjustedPoint3D[] = new Array<AdjustedPoint3D>(LANDMARKS_PER_HAND);

  for (let i = 0; i < LANDMARKS_PER_HAND; i += 1) {
    const pt = landmarks[i];
    if (
      !pt ||
      typeof pt.x !== 'number' ||
      typeof pt.y !== 'number' ||
      typeof pt.z !== 'number' ||
      !Number.isFinite(pt.x) ||
      !Number.isFinite(pt.y) ||
      !Number.isFinite(pt.z)
    ) {
      return {
        ok: false,
        reason: 'NON_FINITE_COORDINATE',
        detail: `Coordenada no finita o ausente en el landmark índice ${i}.`,
      };
    }

    adjusted[i] = {
      x: pt.x,
      y: pt.y * aspectFactor,
      z: pt.z,
    };
  }

  return { ok: true, points: adjusted };
}

/**
 * Calcula la escala anatómica rígida de la palma (media de longitud 0→9 y ancho 5→17)
 * en coordenadas 3D corregidas por relación de aspecto.
 * Evita depender de la flexión/extensión de los dedos y resiste acortamiento en un solo eje.
 */
export function computeRigidPalmScale(points: readonly AdjustedPoint3D[]): number {
  const pLenA = points[PALM_LEN_START];
  const pLenB = points[PALM_LEN_END];
  const pWidA = points[PALM_WIDTH_START];
  const pWidB = points[PALM_WIDTH_END];

  if (!pLenA || !pLenB || !pWidA || !pWidB) {
    return 0;
  }

  const palmLength = euclidean3D(pLenA, pLenB);
  const palmWidth = euclidean3D(pWidA, pWidB);
  return 0.5 * (palmLength + palmWidth);
}

function processHand(
  hand: DetectedHand,
  aspectFactor: number,
  config: FeatureNormalizationConfig,
):
  | { ok: true; processed: ProcessedHandSlot }
  | { ok: false; reason: FeatureRejectionReason; detail: string } {
  if (
    (hand.handedness !== 'Left' && hand.handedness !== 'Right') ||
    typeof hand.handednessScore !== 'number' ||
    !Number.isFinite(hand.handednessScore) ||
    hand.handednessScore < config.minHandednessScore
  ) {
    return {
      ok: false,
      reason: 'AMBIGUOUS_HANDEDNESS',
      detail: `Lateralidad ambigua o insuficientemente fiable (${String(hand.handedness)}, score=${String(hand.handednessScore)}).`,
    };
  }

  const adjustedResult = validateAndAdjustLandmarks(hand.landmarks, aspectFactor);
  if (!adjustedResult.ok) {
    return adjustedResult;
  }

  const points = adjustedResult.points;
  const wrist = points[WRIST_IDX];
  if (!wrist) {
    return {
      ok: false,
      reason: 'INCOMPLETE_LANDMARKS',
      detail: 'No se encontró el landmark 0 (muñeca).',
    };
  }

  const scale = computeRigidPalmScale(points);
  if (!Number.isFinite(scale) || scale < config.minPalmScale) {
    return {
      ok: false,
      reason: 'DEGENERATE_SCALE',
      detail: `Escala anatómica de palma degenerada (${scale}), inferior al mínimo ${config.minPalmScale}.`,
    };
  }

  const normalizedCoords = new Array<number>(LANDMARKS_PER_HAND * 3);
  for (let i = 0; i < LANDMARKS_PER_HAND; i += 1) {
    const pt = points[i]!;
    const nx = (pt.x - wrist.x) / scale;
    const ny = (pt.y - wrist.y) / scale;
    const nz = (pt.z - wrist.z) / scale;

    if (!Number.isFinite(nx) || !Number.isFinite(ny) || !Number.isFinite(nz)) {
      return {
        ok: false,
        reason: 'NON_FINITE_COORDINATE',
        detail: `Resultado numérico no finito al normalizar el landmark índice ${i}.`,
      };
    }

    const base = i * 3;
    normalizedCoords[base] = nx;
    normalizedCoords[base + 1] = ny;
    normalizedCoords[base + 2] = nz;
  }

  return {
    ok: true,
    processed: {
      slot: hand.handedness,
      wristAdjusted: wrist,
      scale,
      normalizedCoords,
    },
  };
}

/**
 * Extrae y normaliza de forma determinista el vector de 132 características float32
 * conforme al contrato activo `signa_lsec_features_v2`.
 *
 * - Función 100 % pura: no muta los datos originales de MediaPipe, no accede al DOM ni a red.
 * - Mantiene orden fijo de ranuras:
 *   [Left (0..62), Right (63..125), Mask (126..127), InterManual XY + scaleRatio (128..131)].
 * - Preserva coordenadas Z relativas dentro de cada mano; excluye `delta_wrist_z` y calcula
 *   `wrist_distance_xy_norm = Math.hypot(dx, dy)` exclusivamente en el plano X-Y sin doble normalización.
 * - Rechaza entradas vacías, corruptas, ambiguas o con escala degenerada sin rellenar silenciosamente.
 */
export function extractHandFeatures(
  input: FeatureExtractionInput,
  configOverrides: Partial<FeatureNormalizationConfig> = {},
): FeatureExtractionResult {
  const config: FeatureNormalizationConfig = {
    ...DEFAULT_FEATURE_NORMALIZATION_CONFIG,
    ...configOverrides,
  };

  // 1. Validar dimensiones de fotograma si fueron provistas
  let aspectFactor = contractJson.coordinateSystem.aspectRatioCorrection.defaultAspectRatio;
  if (input.frameDimensions !== undefined) {
    const { width, height } = input.frameDimensions;
    if (
      typeof width !== 'number' ||
      typeof height !== 'number' ||
      !Number.isFinite(width) ||
      !Number.isFinite(height) ||
      width <= 0 ||
      height <= 0
    ) {
      return reject(
        'INVALID_FRAME_DIMENSIONS',
        `Dimensiones de fotograma inválidas (width=${String(width)}, height=${String(height)}).`,
      );
    }
    aspectFactor = height / width;
  }

  // 2. Validar cantidad de manos
  if (!Array.isArray(input.hands) || input.hands.length === 0) {
    return reject('NO_HANDS_DETECTED', 'No hay manos detectadas en el fotograma actual.');
  }

  if (input.hands.length > 2) {
    return reject(
      'TOO_MANY_HANDS',
      `El contrato admite como máximo 2 manos por fotograma, se recibieron ${input.hands.length}.`,
    );
  }

  // 3. Procesar cada mano y asignar a su ranura determinista (Left / Right)
  let leftSlot: ProcessedHandSlot | null = null;
  let rightSlot: ProcessedHandSlot | null = null;

  for (const hand of input.hands) {
    const handResult = processHand(hand, aspectFactor, config);
    if (!handResult.ok) {
      return reject(handResult.reason, handResult.detail);
    }

    if (handResult.processed.slot === 'Left') {
      if (leftSlot !== null) {
        return reject(
          'DUPLICATE_HANDEDNESS',
          'Se detectaron dos manos etiquetadas simultáneamente como Left; fotograma rechazado de forma determinista.',
        );
      }
      leftSlot = handResult.processed;
    } else {
      if (rightSlot !== null) {
        return reject(
          'DUPLICATE_HANDEDNESS',
          'Se detectaron dos manos etiquetadas simultáneamente como Right; fotograma rechazado de forma determinista.',
        );
      }
      rightSlot = handResult.processed;
    }
  }

  // 4. Ensamblar vector Float32Array de dimensión estrictamente fija (132)
  const vector = new Float32Array(FEATURE_VECTOR_DIMENSION); // Inicializado en 0.0

  if (leftSlot) {
    for (let i = 0; i < leftSlot.normalizedCoords.length; i += 1) {
      vector[LEFT_HAND_OFFSET + i] = leftSlot.normalizedCoords[i]!;
    }
  }

  if (rightSlot) {
    for (let i = 0; i < rightSlot.normalizedCoords.length; i += 1) {
      vector[RIGHT_HAND_OFFSET + i] = rightSlot.normalizedCoords[i]!;
    }
  }

  const hasLeft: 0 | 1 = leftSlot ? 1 : 0;
  const hasRight: 0 | 1 = rightSlot ? 1 : 0;
  vector[PRESENCE_MASK_OFFSET] = hasLeft;
  vector[PRESENCE_MASK_OFFSET + 1] = hasRight;

  // 5. Bloque espacial relativo inter-manual en plano X-Y + relación de tamaños aparentes (solo con 2 manos)
  if (leftSlot && rightSlot) {
    const meanScale = 0.5 * (leftSlot.scale + rightSlot.scale);
    if (!Number.isFinite(meanScale) || meanScale < config.minPalmScale) {
      return reject(
        'DEGENERATE_SCALE',
        'Escala promedio inter-manual degenerada al calcular el bloque relativo.',
        { hasLeft, hasRight },
      );
    }

    // dx y dy ya quedan normalizados una sola vez por meanScale
    const dx = (rightSlot.wristAdjusted.x - leftSlot.wristAdjusted.x) / meanScale;
    const dy = (rightSlot.wristAdjusted.y - leftSlot.wristAdjusted.y) / meanScale;
    // Distancia inter-manual exclusivamente en el plano X-Y sin doble normalización
    const wristDistXY = Math.hypot(dx, dy);
    // Relación de tamaños aparentes de palma (NO es medición absoluta de profundidad)
    const scaleRatio = rightSlot.scale / (leftSlot.scale + config.epsilon);

    const interManual = [dx, dy, wristDistXY, scaleRatio];
    for (let i = 0; i < interManual.length; i += 1) {
      const value = interManual[i]!;
      if (!Number.isFinite(value)) {
        return reject(
          'NON_FINITE_COORDINATE',
          'Valor numérico no finito al calcular las características inter-manuales.',
          { hasLeft, hasRight },
        );
      }
      vector[INTER_MANUAL_OFFSET + i] = value;
    }
  }

  // Verificación defensiva final sobre el Float32Array (evita desbordamiento a Infinity en float32)
  if (!validateFeatureVector(vector)) {
    return reject(
      'NON_FINITE_COORDINATE',
      'El vector float32 resultante contiene valores no finitos.',
      { hasLeft, hasRight },
    );
  }

  const assignedSlots: ('Left' | 'Right')[] = [];
  if (leftSlot) assignedSlots.push('Left');
  if (rightSlot) assignedSlots.push('Right');

  return {
    valid: true,
    status: 'valid',
    schemaVersion: FEATURE_SCHEMA_VERSION,
    dimension: FEATURE_VECTOR_DIMENSION,
    vector,
    presenceMask: { hasLeft, hasRight },
    handCount: (hasLeft + hasRight) as 1 | 2,
    assignedSlots,
    scales: {
      leftScale: leftSlot?.scale ?? null,
      rightScale: rightSlot?.scale ?? null,
    },
    aspectRatioApplied: aspectFactor,
  };
}

/**
 * Verifica que un vector cumpla estrictamente la dimensión y finitud del contrato v1.
 */
export function validateFeatureVector(vector: ArrayLike<number> | null | undefined): boolean {
  if (!vector || vector.length !== FEATURE_VECTOR_DIMENSION) {
    return false;
  }
  for (let i = 0; i < FEATURE_VECTOR_DIMENSION; i += 1) {
    const val = vector[i];
    if (typeof val !== 'number' || !Number.isFinite(val)) {
      return false;
    }
  }
  return true;
}

/**
 * Comprueba explícitamente si un modelo futuro es compatible con el contrato de características activo.
 * Impide alimentar silenciosamente un modelo entrenado con un contrato o dimensión distintos.
 */
export function isCompatibleWithFeatureContract(
  modelSchemaVersion: string,
  expectedDimension: number,
): boolean {
  return (
    modelSchemaVersion === FEATURE_SCHEMA_VERSION && expectedDimension === FEATURE_VECTOR_DIMENSION
  );
}
