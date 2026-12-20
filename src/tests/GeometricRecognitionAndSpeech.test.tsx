import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  classifyGeometricSignFromVector,
  EXPERIMENTAL_SIGN_CATALOG,
} from '@/features/recognition/classifier/geometricSignClassifier';
import {
  createIdleRecognitionDisplayState,
  RecognitionStabilizer,
} from '@/features/recognition/classifier/recognitionStabilizer';
import { MessageComposer } from '@/features/recognition/MessageComposer';
import { RecognitionResult } from '@/features/recognition/RecognitionResult';
import { extractHandFeatures } from '@/features/recognition/vision/featureExtractor';
import {
  selectPreferredSpanishVoice,
  speakMessageText,
  stopSpeechSynthesis,
} from '@/services/speech';
import type { LandmarkPoint3D } from '@/types/vision';

/**
 * PRUEBAS UNITARIAS Y DE INTEGRACIÓN CON FIXTURES GEOMÉTRICOS SINTÉTICOS (PROMPT 11).
 *
 * NOTA DE RIGOR:
 * Todos los landmarks y voces utilizados aquí son sintéticos (mocks). Validan las reglas
 * geométricas, rechazo de ambigüedad/entradas inválidas, estabilización temporal, composición
 * de texto y control de síntesis de voz; NO sustituyen la comprobación física con cámara real
 * ni la validación lingüística de un especialista en LSEC (ESP01).
 */

type PointTuple = readonly [number, number, number];

function buildNormalizedHandVector(
  points: readonly PointTuple[],
  handedness: 'Left' | 'Right' = 'Right',
): Float32Array {
  const landmarks: LandmarkPoint3D[] = points.map(([x, y, z]) => ({
    x: 0.5 + x * 0.2,
    y: 0.65 + y * 0.2,
    z: z * 0.2,
  }));

  const extracted = extractHandFeatures({
    hands: [{ handIndex: 0, handedness, handednessScore: 0.96, landmarks }],
    frameDimensions: { width: 1000, height: 1000 },
  });

  if (!extracted.valid) {
    throw new Error(`Fixture sintético inválido: ${extracted.reason}`);
  }
  return extracted.vector;
}

/** Genera una cadena de 4 articulaciones (MCP, PIP, DIP, TIP) para un dedo extendido hacia arriba. */
function extendedFinger(
  xBase: number,
  yMcp: number,
  dxTip = 0,
): [PointTuple, PointTuple, PointTuple, PointTuple] {
  return [
    [xBase, yMcp, 0],
    [xBase + dxTip * 0.35, yMcp - 0.42, -0.02],
    [xBase + dxTip * 0.7, yMcp - 0.78, -0.03],
    [xBase + dxTip, yMcp - 1.12, -0.04],
  ];
}

/** Genera un dedo plegado firmemente hacia la palma (puño cerrado). */
function foldedFinger(
  xBase: number,
  yMcp: number,
): [PointTuple, PointTuple, PointTuple, PointTuple] {
  return [
    [xBase, yMcp, 0],
    [xBase, yMcp - 0.28, -0.08],
    [xBase, yMcp + 0.02, -0.14],
    [xBase, yMcp + 0.24, -0.08],
  ];
}

/** Genera un dedo encogido/semicerrado frente a la palma (configuración tipo E). */
function clawedFinger(
  xBase: number,
  yMcp: number,
): [PointTuple, PointTuple, PointTuple, PointTuple] {
  return [
    [xBase, yMcp, 0],
    [xBase, yMcp - 0.3, -0.1],
    [xBase, yMcp - 0.14, -0.22],
    [xBase, yMcp + 0.14, -0.18],
  ];
}

/** Genera un dedo curvado en arco frontal (configuración tipo O). */
function archedFinger(
  xBase: number,
  yMcp: number,
  xTip: number,
  yTip: number,
): [PointTuple, PointTuple, PointTuple, PointTuple] {
  return [
    [xBase, yMcp, 0],
    [xBase - 0.02, yMcp - 0.38, -0.14],
    [(xBase + xTip) * 0.5, yMcp - 0.44, -0.26],
    [xTip, yTip, -0.24],
  ];
}

function assembleHand(
  thumb: [PointTuple, PointTuple, PointTuple, PointTuple],
  index: [PointTuple, PointTuple, PointTuple, PointTuple],
  middle: [PointTuple, PointTuple, PointTuple, PointTuple],
  ring: [PointTuple, PointTuple, PointTuple, PointTuple],
  pinky: [PointTuple, PointTuple, PointTuple, PointTuple],
): PointTuple[] {
  return [[0, 0, 0], ...thumb, ...index, ...middle, ...ring, ...pinky];
}

function makePoseA(): PointTuple[] {
  return assembleHand(
    [
      [-0.36, -0.24, -0.04],
      [-0.54, -0.62, -0.06],
      [-0.58, -0.94, -0.06],
      [-0.6, -1.26, -0.06],
    ],
    foldedFinger(-0.38, -1.04),
    foldedFinger(-0.08, -1.1),
    foldedFinger(0.22, -1.04),
    foldedFinger(0.48, -0.94),
  );
}

function makePoseE(): PointTuple[] {
  return assembleHand(
    [
      [-0.34, -0.22, -0.08],
      [-0.42, -0.5, -0.14],
      [-0.22, -0.66, -0.18],
      [-0.04, -0.78, -0.18],
    ],
    clawedFinger(-0.34, -1.02),
    clawedFinger(-0.06, -1.08),
    clawedFinger(0.22, -1.02),
    clawedFinger(0.46, -0.92),
  );
}

function makePoseI(): PointTuple[] {
  return assembleHand(
    [
      [-0.32, -0.24, -0.06],
      [-0.42, -0.56, -0.1],
      [-0.24, -0.78, -0.14],
      [-0.08, -0.84, -0.14],
    ],
    foldedFinger(-0.38, -1.04),
    foldedFinger(-0.08, -1.1),
    foldedFinger(0.22, -1.04),
    extendedFinger(0.48, -0.94),
  );
}

function makePoseO(): PointTuple[] {
  return assembleHand(
    [
      [-0.34, -0.22, -0.06],
      [-0.48, -0.54, -0.14],
      [-0.44, -0.86, -0.2],
      [-0.32, -1.14, -0.24],
    ],
    archedFinger(-0.36, -1.04, -0.26, -1.16),
    archedFinger(-0.06, -1.1, -0.18, -1.16),
    archedFinger(0.22, -1.04, 0.04, -1.1),
    archedFinger(0.46, -0.94, 0.24, -1.02),
  );
}

function makePoseU(): PointTuple[] {
  return assembleHand(
    [
      [-0.32, -0.24, -0.06],
      [-0.4, -0.56, -0.1],
      [-0.18, -0.76, -0.14],
      [0.02, -0.82, -0.14],
    ],
    extendedFinger(-0.24, -1.06, 0.04),
    extendedFinger(-0.04, -1.1, -0.04),
    foldedFinger(0.24, -1.04),
    foldedFinger(0.48, -0.94),
  );
}

function makePoseL(): PointTuple[] {
  return assembleHand(
    [
      [-0.36, -0.26, -0.04],
      [-0.64, -0.5, -0.04],
      [-0.96, -0.58, -0.04],
      [-1.28, -0.64, -0.04],
    ],
    extendedFinger(-0.34, -1.04),
    foldedFinger(-0.06, -1.1),
    foldedFinger(0.22, -1.04),
    foldedFinger(0.48, -0.94),
  );
}

function makePoseOpenFive(): PointTuple[] {
  return assembleHand(
    [
      [-0.36, -0.24, -0.04],
      [-0.66, -0.52, -0.04],
      [-0.96, -0.74, -0.04],
      [-1.24, -0.92, -0.04],
    ],
    extendedFinger(-0.38, -1.04, -0.18),
    extendedFinger(-0.08, -1.1, -0.02),
    extendedFinger(0.22, -1.04, 0.12),
    extendedFinger(0.48, -0.94, 0.26),
  );
}

function makePoseSpreadV(): PointTuple[] {
  return assembleHand(
    [
      [-0.32, -0.24, -0.06],
      [-0.4, -0.56, -0.1],
      [-0.18, -0.76, -0.14],
      [0.02, -0.82, -0.14],
    ],
    extendedFinger(-0.34, -1.06, -0.34),
    extendedFinger(-0.04, -1.1, 0.28),
    foldedFinger(0.24, -1.04),
    foldedFinger(0.48, -0.94),
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('PROMPT 11 – Clasificador geométrico experimental sobre contrato v2 (132 float32)', () => {
  it('clasifica correctamente los 6 fixtures sintéticos experimentales (A, E, I, O, U, L) en mano derecha e izquierda', () => {
    expect(EXPERIMENTAL_SIGN_CATALOG).toHaveLength(6);

    const cases: Array<{ expected: 'A' | 'E' | 'I' | 'O' | 'U' | 'L'; pose: PointTuple[] }> = [
      { expected: 'A', pose: makePoseA() },
      { expected: 'E', pose: makePoseE() },
      { expected: 'I', pose: makePoseI() },
      { expected: 'O', pose: makePoseO() },
      { expected: 'U', pose: makePoseU() },
      { expected: 'L', pose: makePoseL() },
    ];

    for (const item of cases) {
      const vecRight = buildNormalizedHandVector(item.pose, 'Right');
      const resRight = classifyGeometricSignFromVector(vecRight);
      expect(resRight.status, `Falló ${item.expected} (Right): ${JSON.stringify(resRight)}`).toBe(
        'matched',
      );
      expect(resRight.label).toBe(item.expected);
      expect(resRight.handUsed).toBe('right');

      const vecLeft = buildNormalizedHandVector(item.pose, 'Left');
      const resLeft = classifyGeometricSignFromVector(vecLeft);
      expect(resLeft.status, `Falló ${item.expected} (Left): ${JSON.stringify(resLeft)}`).toBe(
        'matched',
      );
      expect(resLeft.label).toBe(item.expected);
      expect(resLeft.handUsed).toBe('left');
    }
  });

  it('rechaza entradas inválidas, ausencia de manos, dos manos y gestos fuera del vocabulario (mano abierta, V abierta)', () => {
    expect(classifyGeometricSignFromVector(null)).toMatchObject({
      status: 'no_hands',
      label: null,
      reason: 'NO_HANDS_DETECTED',
    });

    const wrongLength = new Float32Array(133);
    expect(classifyGeometricSignFromVector(wrongLength)).toMatchObject({
      status: 'invalid_input',
      label: null,
      reason: 'INVALID_FEATURE_VECTOR',
    });

    const nanVec = buildNormalizedHandVector(makePoseI(), 'Right');
    nanVec[70] = Number.NaN;
    expect(classifyGeometricSignFromVector(nanVec)).toMatchObject({
      status: 'invalid_input',
      label: null,
      reason: 'INVALID_FEATURE_VECTOR',
    });

    const zeroHands = new Float32Array(132);
    expect(classifyGeometricSignFromVector(zeroHands)).toMatchObject({
      status: 'no_hands',
      label: null,
      reason: 'NO_HANDS_DETECTED',
    });

    // Dos manos juntas se reportan como gesto no soportado en el modo experimental actual
    const twoHands = buildNormalizedHandVector(makePoseI(), 'Right');
    twoHands[126] = 1;
    twoHands[127] = 1;
    expect(classifyGeometricSignFromVector(twoHands)).toMatchObject({
      status: 'unknown',
      label: null,
      reason: 'TWO_HANDS_NOT_SUPPORTED',
    });

    // Mano abierta (5) -> desconocido
    const openFive = buildNormalizedHandVector(makePoseOpenFive(), 'Right');
    expect(classifyGeometricSignFromVector(openFive)).toMatchObject({
      status: 'unknown',
      label: null,
      reason: 'NO_RULE_MATCHED',
    });

    // Dedos índice y medio abiertos en V -> rechazado como desconocido (no confundido con U)
    const spreadV = buildNormalizedHandVector(makePoseSpreadV(), 'Right');
    expect(classifyGeometricSignFromVector(spreadV)).toMatchObject({
      status: 'unknown',
      label: null,
      reason: 'NO_RULE_MATCHED',
    });
  });

  it('rechaza configuraciones ambiguas cuando más de una regla coincide simultáneamente', () => {
    // Postura sintética en frontera exacta entre O y E (pulgar ligeramente bajo nudillos pero tocando yemas arqueadas altas)
    const ambiguousPose = assembleHand(
      [
        [-0.34, -0.22, -0.06],
        [-0.44, -0.5, -0.14],
        [-0.26, -0.78, -0.18],
        [-0.14, -0.94, -0.2],
      ],
      [
        [-0.36, -1.04, 0],
        [-0.36, -1.36, -0.12],
        [-0.26, -1.2, -0.24],
        [-0.18, -1.0, -0.22],
      ],
      [
        [-0.06, -1.1, 0],
        [-0.06, -1.42, -0.12],
        [-0.08, -1.24, -0.24],
        [-0.1, -1.04, -0.22],
      ],
      clawedFinger(0.22, -1.04),
      clawedFinger(0.46, -0.94),
    );

    const vec = buildNormalizedHandVector(ambiguousPose, 'Right');
    const result = classifyGeometricSignFromVector(vec);
    expect(result.status).toBe('ambiguous');
    expect(result.label).toBeNull();
    expect(result.competingLabels.length).toBeGreaterThanOrEqual(2);
    expect(result.reason).toBe('AMBIGUOUS_CONFIGURATION');
  });

  it('diferencia con claridad variantes de A y E en ambas manos y rechaza posturas intermedias de pulgar', () => {
    // A con pulgar pegado al borde lateral del índice (no tan alejado hacia afuera)
    const tightLateralA = assembleHand(
      [
        [-0.36, -0.24, -0.04],
        [-0.46, -0.58, -0.06],
        [-0.44, -0.84, -0.06],
        [-0.42, -1.06, -0.06],
      ],
      foldedFinger(-0.38, -1.04),
      foldedFinger(-0.08, -1.1),
      foldedFinger(0.22, -1.04),
      foldedFinger(0.48, -0.94),
    );

    // E con pulgar doblado medialmente bajo las yemas (dedos algo menos apretados)
    const relaxedE = assembleHand(
      [
        [-0.34, -0.22, -0.08],
        [-0.4, -0.48, -0.14],
        [-0.2, -0.66, -0.18],
        [-0.02, -0.82, -0.18],
      ],
      clawedFinger(-0.34, -1.02),
      clawedFinger(-0.06, -1.08),
      clawedFinger(0.22, -1.02),
      clawedFinger(0.46, -0.92),
    );

    // Postura intermedia (puño cerrado con pulgar en zona media indefinida): no debe adivinar ni A ni E
    const borderlineFist = assembleHand(
      [
        [-0.34, -0.22, -0.08],
        [-0.42, -0.52, -0.12],
        [-0.3, -0.76, -0.14],
        [-0.24, -0.94, -0.14],
      ],
      foldedFinger(-0.38, -1.04),
      foldedFinger(-0.08, -1.1),
      foldedFinger(0.22, -1.04),
      foldedFinger(0.48, -0.94),
    );

    for (const hand of ['Right', 'Left'] as const) {
      expect(
        classifyGeometricSignFromVector(buildNormalizedHandVector(tightLateralA, hand)),
      ).toMatchObject({
        status: 'matched',
        label: 'A',
      });
      expect(
        classifyGeometricSignFromVector(buildNormalizedHandVector(relaxedE, hand)),
      ).toMatchObject({
        status: 'matched',
        label: 'E',
      });
      const borderlineResult = classifyGeometricSignFromVector(
        buildNormalizedHandVector(borderlineFist, hand),
      );
      expect(borderlineResult.label).toBeNull();
      expect(['unknown', 'ambiguous']).toContain(borderlineResult.status);
    }
  });

  it('reconoce variaciones geométricas razonables de O (jitter de profundidad Z y giro leve) sin confundir con OK ni E', () => {
    // O con leve separación en profundidad Z (ruido típico de cámara frontal) y arco ligeramente más bajo
    const oWithDepthJitter = assembleHand(
      [
        [-0.34, -0.22, -0.06],
        [-0.46, -0.52, -0.12],
        [-0.42, -0.82, -0.14],
        [-0.32, -1.04, -0.1],
      ],
      archedFinger(-0.36, -1.04, -0.24, -1.06),
      archedFinger(-0.06, -1.1, -0.16, -1.06),
      archedFinger(0.22, -1.04, 0.06, -1.02),
      archedFinger(0.46, -0.94, 0.24, -0.96),
    );

    // Gesto OK (índice y pulgar en círculo, pero medio/anular/meñique extendidos) -> debe rechazarse como desconocido
    const gestureOk = assembleHand(
      [
        [-0.34, -0.22, -0.06],
        [-0.48, -0.54, -0.14],
        [-0.44, -0.86, -0.2],
        [-0.32, -1.14, -0.24],
      ],
      archedFinger(-0.36, -1.04, -0.26, -1.16),
      extendedFinger(-0.06, -1.1),
      extendedFinger(0.22, -1.04),
      extendedFinger(0.48, -0.94),
    );

    for (const hand of ['Right', 'Left'] as const) {
      expect(
        classifyGeometricSignFromVector(buildNormalizedHandVector(oWithDepthJitter, hand)),
      ).toMatchObject({
        status: 'matched',
        label: 'O',
      });
      expect(
        classifyGeometricSignFromVector(buildNormalizedHandVector(gestureOk, hand)),
      ).toMatchObject({
        status: 'unknown',
        label: null,
      });
    }
  });
});

describe('PROMPT 11 – Estabilizador temporal y limpieza inmediata de predicciones', () => {
  it('exige estabilidad sostenida antes de habilitar letra candidata, soporta descarte y limpia de inmediato al detener o recibir entrada inválida', () => {
    const stabilizer = new RecognitionStabilizer({
      holdDurationMs: 400,
      minConsistentFrames: 3,
    });

    const matchA = {
      status: 'matched' as const,
      label: 'A' as const,
      handUsed: 'right' as const,
      competingLabels: [],
      reason: null,
    };

    // Fotograma 1 y 2: aún estabilizando (no confirmable)
    const s1 = stabilizer.update({ cameraActive: true, classification: matchA, timestampMs: 1000 });
    expect(s1.status).toBe('stabilizing');
    expect(s1.candidateLabel).toBeNull();
    expect(s1.pendingLabel).toBe('A');

    const s2 = stabilizer.update({ cameraActive: true, classification: matchA, timestampMs: 1200 });
    expect(s2.status).toBe('stabilizing');
    expect(s2.candidateLabel).toBeNull();

    // Fotograma 3 a los 450 ms: estable y lista para confirmar
    const s3 = stabilizer.update({ cameraActive: true, classification: matchA, timestampMs: 1450 });
    expect(s3.status).toBe('ready');
    expect(s3.candidateLabel).toBe('A');
    expect(s3.stabilityProgress).toBe(100);

    // Descarte exige soltar o cambiar de postura antes de volver a proponer 'A'
    stabilizer.discardCurrentCandidate();
    const sAfterDiscard = stabilizer.update({
      cameraActive: true,
      classification: matchA,
      timestampMs: 2000,
    });
    expect(sAfterDiscard.candidateLabel).toBeNull();
    expect(sAfterDiscard.status).toBe('waiting_hands');

    // Entrada inválida limpia inmediatamente sin mantener predicción obsoleta
    const sInvalid = stabilizer.update({
      cameraActive: true,
      classification: {
        status: 'invalid_input',
        label: null,
        handUsed: null,
        competingLabels: [],
        reason: 'INVALID_FEATURE_VECTOR',
      },
      timestampMs: 2100,
    });
    expect(sInvalid.status).toBe('invalid_input');
    expect(sInvalid.candidateLabel).toBeNull();

    // Detener cámara limpia inmediatamente
    const sOff = stabilizer.update({
      cameraActive: false,
      classification: matchA,
      timestampMs: 2200,
    });
    expect(sOff.status).toBe('camera_off');
    expect(sOff.candidateLabel).toBeNull();
  });
});

describe('PROMPT 11 – Confirmación de letras, composición de texto y síntesis de voz (mocks)', () => {
  it('habilita Confirmar letra y Descartar únicamente cuando existe una candidata estable', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onDiscard = vi.fn();

    const { rerender } = render(
      <RecognitionResult
        state={createIdleRecognitionDisplayState(false)}
        onConfirmLetter={onConfirm}
        onDiscardLetter={onDiscard}
      />,
    );

    expect(screen.getByTestId('experimental-rules-notice')).toHaveTextContent(
      /Reconocimiento experimental mediante reglas geométricas\. Pendiente de validación lingüística\./i,
    );
    expect(screen.getByRole('button', { name: /Confirmar letra/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Descartar/i })).toBeDisabled();

    rerender(
      <RecognitionResult
        state={{
          status: 'ready',
          candidateLabel: 'O',
          pendingLabel: 'O',
          stabilityProgress: 100,
          consistentFrames: 5,
          handUsed: 'right',
          competingLabels: [],
          helperText: 'Configuración estable para la letra «O».',
        }}
        onConfirmLetter={onConfirm}
        onDiscardLetter={onDiscard}
      />,
    );

    await user.click(screen.getByRole('button', { name: /Confirmar letra «O»/i }));
    expect(onConfirm).toHaveBeenCalledWith('O');

    await user.click(screen.getByRole('button', { name: /Descartar/i }));
    expect(onDiscard).toHaveBeenCalledTimes(1);
  });

  it('permite agregar espacio, borrar último carácter, editar, copiar, limpiar y reproducir/detener voz con Web Speech API mockeada', async () => {
    const speakMock = vi.fn();
    const cancelMock = vi.fn();
    const localSpanishVoice = {
      name: 'Microsoft Sabina',
      lang: 'es-MX',
      localService: true,
      default: false,
      voiceURI: 'es-MX',
    } as SpeechSynthesisVoice;
    const remoteSpanishVoice = {
      name: 'Google español',
      lang: 'es-ES',
      localService: false,
      default: true,
      voiceURI: 'es-ES',
    } as SpeechSynthesisVoice;

    // Verificar prioridad estricta de voz local en español sobre voz remota
    expect(selectPreferredSpanishVoice([remoteSpanishVoice, localSpanishVoice])?.name).toBe(
      'Microsoft Sabina',
    );

    class MockUtterance {
      text: string;
      lang = '';
      rate = 1;
      voice: SpeechSynthesisVoice | null = null;
      onstart: (() => void) | null = null;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }

    vi.stubGlobal('SpeechSynthesisUtterance', MockUtterance);
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        speak: speakMock,
        cancel: cancelMock,
        getVoices: () => [remoteSpanishVoice, localSpanishVoice],
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      },
    });

    const user = userEvent.setup();
    render(<MessageComposer initialText="OL" />);

    const textarea = screen.getByLabelText(/Mensaje en construcción/i);
    expect(textarea).toHaveValue('OL');

    await user.type(textarea, 'A');
    expect(textarea).toHaveValue('OLA');

    await user.click(screen.getByRole('button', { name: /Agregar espacio/i }));
    expect(textarea).toHaveValue('OLA ');

    await user.click(screen.getByRole('button', { name: /Borrar último/i }));
    expect(textarea).toHaveValue('OLA');

    // Reproducir voz y detener reproducción
    await user.click(screen.getByRole('button', { name: /Reproducir voz/i }));
    expect(speakMock).toHaveBeenCalledTimes(1);
    const spokenUtterance = speakMock.mock.calls[0]?.[0] as MockUtterance;
    expect(spokenUtterance.text).toBe('OLA');
    expect(spokenUtterance.voice?.name).toBe('Microsoft Sabina');

    const stopBtn = screen.getByRole('button', { name: /Detener reproducción/i });
    expect(stopBtn).toBeEnabled();
    await user.click(stopBtn);
    expect(cancelMock).toHaveBeenCalled();

    // Limpiar texto y confirmar ausencia de persistencia automática
    await user.click(screen.getByRole('button', { name: /Limpiar/i }));
    expect(textarea).toHaveValue('');
    expect(window.localStorage.length).toBe(0);
  });

  it('maneja texto vacío, navegador incompatible y ausencia de voces sin lanzar errores', () => {
    expect(speakMessageText('   ')).toMatchObject({ ok: false, code: 'EMPTY_TEXT' });

    // Navegador sin SpeechSynthesisUtterance
    vi.stubGlobal('SpeechSynthesisUtterance', undefined);
    expect(speakMessageText('Hola')).toMatchObject({ ok: false, code: 'UNSUPPORTED' });

    // Navegador compatible pero sin voces disponibles
    class MockUtterance {
      constructor(public text: string) {}
    }
    vi.stubGlobal('SpeechSynthesisUtterance', MockUtterance);
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        speak: vi.fn(),
        cancel: vi.fn(),
        getVoices: () => [],
      },
    });
    expect(speakMessageText('Hola')).toMatchObject({ ok: false, code: 'NO_VOICES' });
    expect(() => stopSpeechSynthesis()).not.toThrow();
  });
});
