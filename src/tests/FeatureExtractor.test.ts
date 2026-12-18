import { describe, expect, it } from 'vitest';
import {
  extractHandFeatures,
  FEATURE_CONTRACT_V1,
  FEATURE_SCHEMA_VERSION,
  FEATURE_VECTOR_DIMENSION,
  isCompatibleWithFeatureContract,
  validateFeatureVector,
} from '@/features/recognition/vision/featureExtractor';
import type { DetectedHand, LandmarkPoint3D } from '@/types/vision';
import referenceFixtures from '../../tests/fixtures/feature_extraction_reference_v1.json';

/**
 * PRUEBAS UNITARIAS DE EXTRACCIÓN Y NORMALIZACIÓN DE CARACTERÍSTICAS (ENTREGA 2.3).
 *
 * Todos los datos de este archivo son EXCLUSIVAMENTE GEOMÉTRICOS SINTÉTICOS.
 * Validan determinismo, invariancias geométricas declaradas, contrato versionado (133 float32),
 * rechazos estrictos y casos de referencia para futura paridad con Python;
 * NO afirman precisión lingüística ni representan señas de LSEC.
 */

function buildSyntheticHand(options: {
  handedness: 'Left' | 'Right' | 'Unknown';
  handednessScore?: number;
  handIndex?: number;
  originX?: number;
  originY?: number;
  originZ?: number;
  scale?: number;
  yScaleMultiplier?: number;
}): DetectedHand {
  const ox = options.originX ?? 0.25;
  const oy = options.originY ?? 0.5;
  const oz = options.originZ ?? 0.0;
  const s = options.scale ?? 1.0;
  const yMul = options.yScaleMultiplier ?? 1.0;

  // Plantilla geométrica sintética de 21 puntos con palma rígida exacta (0->9 = 0.2*s, 5->17 = 0.2*s)
  const baseOffsets: readonly (readonly [number, number, number])[] = [
    [0.0, 0.0, 0.0], // 0: muñeca
    [-0.06, -0.04, -0.02],
    [-0.1, -0.08, -0.02],
    [-0.12, -0.12, -0.02],
    [-0.14, -0.16, -0.02],
    [-0.1, -0.2, 0.0], // 5: MCP índice
    [-0.1, -0.26, -0.01],
    [-0.1, -0.3, -0.01],
    [-0.1, -0.34, -0.01],
    [0.0, -0.2, 0.0], // 9: MCP medio
    [0.0, -0.28, -0.01],
    [0.0, -0.32, -0.01],
    [0.0, -0.36, -0.01],
    [0.05, -0.2, 0.0], // 13: MCP anular
    [0.05, -0.26, -0.01],
    [0.05, -0.3, -0.01],
    [0.05, -0.34, -0.01],
    [0.1, -0.2, 0.0], // 17: MCP meñique
    [0.1, -0.24, -0.01],
    [0.1, -0.28, -0.01],
    [0.1, -0.32, -0.01],
  ];

  const landmarks: LandmarkPoint3D[] = baseOffsets.map(([dx, dy, dz]) => ({
    x: ox + dx * s,
    y: oy + dy * s * yMul,
    z: oz + dz * s,
  }));

  return {
    handIndex: options.handIndex ?? 0,
    handedness: options.handedness,
    handednessScore: options.handednessScore ?? 0.95,
    landmarks,
  };
}

function rotateHand90DegXY(hand: DetectedHand): DetectedHand {
  const wrist = hand.landmarks[0]!;
  return {
    ...hand,
    landmarks: hand.landmarks.map((pt) => {
      const dx = pt.x - wrist.x;
      const dy = pt.y - wrist.y;
      return {
        x: wrist.x - dy,
        y: wrist.y + dx,
        z: pt.z,
      };
    }),
  };
}

describe('Entrega 2.3 – Contrato versionado y módulo determinista de características (133 float32)', () => {
  it('verifica la integridad del contrato JSON versionado y compatibilidad con modelos futuros', () => {
    expect(FEATURE_CONTRACT_V1.schemaVersion).toBe('signa_lsec_features_v1');
    expect(FEATURE_VECTOR_DIMENSION).toBe(133);
    expect(FEATURE_CONTRACT_V1.layout.leftHand.length).toBe(63);
    expect(FEATURE_CONTRACT_V1.layout.rightHand.length).toBe(63);
    expect(FEATURE_CONTRACT_V1.layout.presenceMask.length).toBe(2);
    expect(FEATURE_CONTRACT_V1.layout.interManualRelation.length).toBe(5);

    expect(isCompatibleWithFeatureContract(FEATURE_SCHEMA_VERSION, 133)).toBe(true);
    expect(isCompatibleWithFeatureContract('signa_lsec_features_v2', 133)).toBe(false);
    expect(isCompatibleWithFeatureContract(FEATURE_SCHEMA_VERSION, 126)).toBe(false);
  });

  it('extrae una mano izquierda y una mano derecha en sus ranuras fijas rellenando la mano ausente con ceros y máscara explícita', () => {
    const leftOnly = extractHandFeatures({
      hands: [buildSyntheticHand({ handedness: 'Left' })],
      frameDimensions: { width: 1000, height: 1000 },
    });

    expect(leftOnly.valid).toBe(true);
    if (!leftOnly.valid) return;
    expect(leftOnly.vector).toBeInstanceOf(Float32Array);
    expect(leftOnly.vector.length).toBe(133);
    expect(leftOnly.presenceMask).toEqual({ hasLeft: 1, hasRight: 0 });
    expect(leftOnly.vector[126]).toBe(1);
    expect(leftOnly.vector[127]).toBe(0);
    // Ranura derecha (63..125) y bloque inter-manual (128..132) estrictamente en 0
    for (let i = 63; i <= 125; i += 1) {
      expect(leftOnly.vector[i]).toBe(0);
    }
    for (let i = 128; i <= 132; i += 1) {
      expect(leftOnly.vector[i]).toBe(0);
    }

    const rightOnly = extractHandFeatures({
      hands: [buildSyntheticHand({ handedness: 'Right' })],
      frameDimensions: { width: 1000, height: 1000 },
    });

    expect(rightOnly.valid).toBe(true);
    if (!rightOnly.valid) return;
    expect(rightOnly.presenceMask).toEqual({ hasLeft: 0, hasRight: 1 });
    expect(rightOnly.vector[126]).toBe(0);
    expect(rightOnly.vector[127]).toBe(1);
    for (let i = 0; i <= 62; i += 1) {
      expect(rightOnly.vector[i]).toBe(0);
    }
  });

  it('produce un vector bit-a-bit idéntico cuando llegan dos manos en orden invertido ([Left, Right] vs [Right, Left])', () => {
    const left = buildSyntheticHand({ handedness: 'Left', originX: 0.25, originY: 0.5 });
    const right = buildSyntheticHand({ handedness: 'Right', originX: 0.75, originY: 0.45 });

    const orderLR = extractHandFeatures({
      hands: [left, right],
      frameDimensions: { width: 1280, height: 720 },
    });
    const orderRL = extractHandFeatures({
      hands: [right, left],
      frameDimensions: { width: 1280, height: 720 },
    });

    expect(orderLR.valid).toBe(true);
    expect(orderRL.valid).toBe(true);
    if (!orderLR.valid || !orderRL.valid) return;

    expect(Array.from(orderLR.vector)).toEqual(Array.from(orderRL.vector));
    expect(orderLR.assignedSlots).toEqual(['Left', 'Right']);
    expect(orderRL.assignedSlots).toEqual(['Left', 'Right']);
  });

  it('garantiza invariancia a traslación y a escala uniforme en 1 y 2 manos, preservando relación espacial relativa', () => {
    const baseLeft = buildSyntheticHand({
      handedness: 'Left',
      originX: 0.2,
      originY: 0.4,
      scale: 0.8,
    });
    const baseRight = buildSyntheticHand({
      handedness: 'Right',
      originX: 0.6,
      originY: 0.5,
      scale: 0.8,
    });

    // Traslación rígida de ambas manos (+0.15 en X, +0.10 en Y, -0.05 en Z)
    const shiftedLeft = buildSyntheticHand({
      handedness: 'Left',
      originX: 0.35,
      originY: 0.5,
      originZ: -0.05,
      scale: 0.8,
    });
    const shiftedRight = buildSyntheticHand({
      handedness: 'Right',
      originX: 0.75,
      originY: 0.6,
      originZ: -0.05,
      scale: 0.8,
    });

    // Escala uniforme x1.5 manteniendo la misma separación proporcional entre muñecas (0.4 * 1.5 = 0.6 en X, 0.1 * 1.5 = 0.15 en Y)
    const scaledLeft = buildSyntheticHand({
      handedness: 'Left',
      originX: 0.1,
      originY: 0.3,
      scale: 1.2,
    });
    const scaledRight = buildSyntheticHand({
      handedness: 'Right',
      originX: 0.7,
      originY: 0.45,
      scale: 1.2,
    });

    const resBase = extractHandFeatures({
      hands: [baseLeft, baseRight],
      frameDimensions: { width: 1000, height: 1000 },
    });
    const resShifted = extractHandFeatures({
      hands: [shiftedLeft, shiftedRight],
      frameDimensions: { width: 1000, height: 1000 },
    });
    const resScaled = extractHandFeatures({
      hands: [scaledLeft, scaledRight],
      frameDimensions: { width: 1000, height: 1000 },
    });

    expect(resBase.valid && resShifted.valid && resScaled.valid).toBe(true);
    if (!resBase.valid || !resShifted.valid || !resScaled.valid) return;

    for (let i = 0; i < 133; i += 1) {
      expect(resShifted.vector[i]).toBeCloseTo(resBase.vector[i]!, 4);
      expect(resScaled.vector[i]).toBeCloseTo(resBase.vector[i]!, 4);
    }

    // Cambiar la separación relativa entre ambas manos DEBE modificar el bloque inter-manual (128..131)
    const closerRight = buildSyntheticHand({
      handedness: 'Right',
      originX: 0.35,
      originY: 0.5,
      scale: 0.8,
    });
    const resCloser = extractHandFeatures({
      hands: [baseLeft, closerRight],
      frameDimensions: { width: 1000, height: 1000 },
    });
    expect(resCloser.valid).toBe(true);
    if (!resCloser.valid) return;

    expect(resCloser.vector[128]).not.toBeCloseTo(resBase.vector[128]!, 2);
    expect(resCloser.vector[131]!).toBeLessThan(resBase.vector[131]!);
  });

  it('corrige la relación de aspecto (16:9 vs 1:1) y conserva la orientación relevante de la mano', () => {
    // Misma geometría física observada en 1:1 (1000x1000) vs 16:9 (1600x900 -> Y normalizado se estira por 16/9)
    const handSquare = buildSyntheticHand({
      handedness: 'Right',
      originX: 0.5,
      originY: 0.5,
      yScaleMultiplier: 1.0,
    });
    const hand16x9 = buildSyntheticHand({
      handedness: 'Right',
      originX: 0.5,
      originY: 0.5,
      yScaleMultiplier: 16 / 9,
    });

    const resSquare = extractHandFeatures({
      hands: [handSquare],
      frameDimensions: { width: 1000, height: 1000 },
    });
    const res16x9 = extractHandFeatures({
      hands: [hand16x9],
      frameDimensions: { width: 1600, height: 900 },
    });

    expect(resSquare.valid && res16x9.valid).toBe(true);
    if (!resSquare.valid || !res16x9.valid) return;

    for (let i = 0; i < 133; i += 1) {
      expect(res16x9.vector[i]).toBeCloseTo(resSquare.vector[i]!, 4);
    }

    // Conservación de orientación: rotar la mano 90° debe producir un vector claramente distinto
    const rotated = rotateHand90DegXY(handSquare);
    const resRotated = extractHandFeatures({
      hands: [rotated],
      frameDimensions: { width: 1000, height: 1000 },
    });
    expect(resRotated.valid).toBe(true);
    if (!resRotated.valid) return;

    // Landmark 9 (índice derecho 63 + 27 = 90 para X, 91 para Y) cambia de (0, -1) a (1, 0)
    expect(resSquare.vector[90]).toBeCloseTo(0, 4);
    expect(resSquare.vector[91]).toBeCloseTo(-1, 4);
    expect(resRotated.vector[90]).toBeCloseTo(1, 4);
    expect(resRotated.vector[91]).toBeCloseTo(0, 4);
  });

  it('rechaza explícitamente entradas inválidas sin rellenar silenciosamente (0 manos, incompletas, NaN, Infinity, escala 0, lateralidad ambigua/duplicada)', () => {
    expect(extractHandFeatures({ hands: [] })).toMatchObject({
      valid: false,
      reason: 'NO_HANDS_DETECTED',
    });

    const validHand = buildSyntheticHand({ handedness: 'Left' });
    expect(extractHandFeatures({ hands: [validHand, validHand, validHand] })).toMatchObject({
      valid: false,
      reason: 'TOO_MANY_HANDS',
    });

    expect(
      extractHandFeatures({
        hands: [{ ...validHand, landmarks: validHand.landmarks.slice(0, 10) }],
      }),
    ).toMatchObject({ valid: false, reason: 'INCOMPLETE_LANDMARKS' });

    const withNaN = buildSyntheticHand({ handedness: 'Left' });
    const nanLandmarks = withNaN.landmarks.map((pt, idx) =>
      idx === 4 ? { ...pt, x: Number.NaN } : pt,
    );
    expect(extractHandFeatures({ hands: [{ ...withNaN, landmarks: nanLandmarks }] })).toMatchObject(
      { valid: false, reason: 'NON_FINITE_COORDINATE' },
    );

    const infLandmarks = withNaN.landmarks.map((pt, idx) =>
      idx === 8 ? { ...pt, y: Number.POSITIVE_INFINITY } : pt,
    );
    expect(extractHandFeatures({ hands: [{ ...withNaN, landmarks: infLandmarks }] })).toMatchObject(
      { valid: false, reason: 'NON_FINITE_COORDINATE' },
    );

    const collapsed = buildSyntheticHand({ handedness: 'Left', scale: 0 });
    expect(extractHandFeatures({ hands: [collapsed] })).toMatchObject({
      valid: false,
      reason: 'DEGENERATE_SCALE',
    });

    const ambiguousUnknown = buildSyntheticHand({ handedness: 'Unknown', handednessScore: 0.9 });
    expect(extractHandFeatures({ hands: [ambiguousUnknown] })).toMatchObject({
      valid: false,
      reason: 'AMBIGUOUS_HANDEDNESS',
    });

    const lowScore = buildSyntheticHand({ handedness: 'Left', handednessScore: 0.3 });
    expect(extractHandFeatures({ hands: [lowScore] })).toMatchObject({
      valid: false,
      reason: 'AMBIGUOUS_HANDEDNESS',
    });

    const duplicateLeftA = buildSyntheticHand({ handedness: 'Left', originX: 0.2 });
    const duplicateLeftB = buildSyntheticHand({ handedness: 'Left', originX: 0.7 });
    expect(extractHandFeatures({ hands: [duplicateLeftA, duplicateLeftB] })).toMatchObject({
      valid: false,
      reason: 'DUPLICATE_HANDEDNESS',
    });

    expect(
      extractHandFeatures({
        hands: [validHand],
        frameDimensions: { width: 0, height: 720 },
      }),
    ).toMatchObject({ valid: false, reason: 'INVALID_FRAME_DIMENSIONS' });

    expect(validateFeatureVector(new Float32Array(133))).toBe(true);
    expect(validateFeatureVector(new Float32Array(126))).toBe(false);
    expect(validateFeatureVector([Number.NaN])).toBe(false);
  });

  it('es determinista y nunca muta las estructuras de entrada de MediaPipe', () => {
    const hand = buildSyntheticHand({ handedness: 'Right' });
    const frozenLandmarks = hand.landmarks.map((pt) => Object.freeze({ ...pt }));
    const frozenHand: DetectedHand = Object.freeze({
      ...hand,
      landmarks: Object.freeze(frozenLandmarks),
    });

    const first = extractHandFeatures({
      hands: [frozenHand],
      frameDimensions: { width: 1280, height: 720 },
    });
    const second = extractHandFeatures({
      hands: [frozenHand],
      frameDimensions: { width: 1280, height: 720 },
    });

    expect(first.valid && second.valid).toBe(true);
    if (!first.valid || !second.valid) return;
    expect(Array.from(first.vector)).toEqual(Array.from(second.vector));
  });

  it('cumple exactamente todos los casos sintéticos de referencia para paridad futura con Python (tolerancia <= 1e-5)', () => {
    const tolerance = referenceFixtures.metadata.tolerance;
    expect(referenceFixtures.metadata.dataOrigin).toBe('SYNTHETIC_GEOMETRIC_ONLY');

    for (const testCase of referenceFixtures.cases) {
      const result = extractHandFeatures({
        hands: testCase.input.hands as DetectedHand[],
        frameDimensions: testCase.input.frameDimensions,
      });

      expect(result.valid, `Caso ${testCase.id}`).toBe(testCase.expected.valid);

      if (testCase.expected.valid && result.valid) {
        expect(result.dimension).toBe(testCase.expected.dimension);
        expect(result.presenceMask).toEqual(testCase.expected.presenceMask);

        const keyIndices = (testCase.expected.keyIndices ?? {}) as Record<string, number>;
        for (const [idxStr, expectedVal] of Object.entries(keyIndices)) {
          const idx = Number(idxStr);
          const actualVal = result.vector[idx]!;
          expect(
            Math.abs(actualVal - expectedVal),
            `Caso ${testCase.id} índice ${idx}: actual=${actualVal}, esperado=${expectedVal}`,
          ).toBeLessThanOrEqual(tolerance);
        }
      } else if (!testCase.expected.valid && !result.valid) {
        expect(result.reason, `Caso ${testCase.id}`).toBe(testCase.expected.reason);
      }
    }
  });
});
