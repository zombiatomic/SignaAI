import { act, render, renderHook, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RecognitionResult } from '@/features/recognition/RecognitionResult';
import {
  createEmptyDiagnosticCounters,
  ExtractionVisualStabilizer,
} from '@/features/recognition/vision/extractionVisualStabilizer';
import {
  FEATURE_SCHEMA_VERSION,
  FEATURE_VECTOR_DIMENSION,
} from '@/features/recognition/vision/featureExtractor';
import {
  HandLandmarkerService,
  type HandLandmarkerInstanceLike,
  type HandLandmarkerRuntimeLoader,
} from '@/features/recognition/vision/handLandmarkerService';
import { useHandLandmarkerLoop } from '@/hooks/useHandLandmarkerLoop';
import type { FeatureExtractionTelemetry, FeatureVisualStatus } from '@/types/features';
import type { CameraStatus } from '@/types/vision';

/**
 * PRUEBAS SINTÉTICAS DE ESTABILIZACIÓN VISUAL E INTEGRIDAD DE VECTORES (PROMPT 09.1).
 *
 * Todos los landmarks y fotogramas son exclusivamente geométricos sintéticos (mocks).
 * Verifican que la estabilización visual nunca reutilice vectores inválidos ni oculte
 * la dimensión fija del contrato (133 float32).
 */

function makeSyntheticLandmarks(originX: number) {
  const offsets: readonly (readonly [number, number, number])[] = [
    [0.0, 0.0, 0.0],
    [-0.06, -0.04, -0.02],
    [-0.1, -0.08, -0.02],
    [-0.12, -0.12, -0.02],
    [-0.14, -0.16, -0.02],
    [-0.1, -0.2, 0.0],
    [-0.1, -0.26, -0.01],
    [-0.1, -0.3, -0.01],
    [-0.1, -0.34, -0.01],
    [0.0, -0.2, 0.0],
    [0.0, -0.28, -0.01],
    [0.0, -0.32, -0.01],
    [0.0, -0.36, -0.01],
    [0.05, -0.2, 0.0],
    [0.05, -0.26, -0.01],
    [0.05, -0.3, -0.01],
    [0.05, -0.34, -0.01],
    [0.1, -0.2, 0.0],
    [0.1, -0.24, -0.01],
    [0.1, -0.28, -0.01],
    [0.1, -0.32, -0.01],
  ];
  return offsets.map(([dx, dy, dz]) => ({ x: originX + dx, y: 0.5 + dy, z: dz }));
}

function makeTelemetry(visualStatus: FeatureVisualStatus): FeatureExtractionTelemetry {
  return {
    status:
      visualStatus === 'valid'
        ? 'valid'
        : visualStatus === 'temporarily_invalid'
          ? 'rejected'
          : 'idle',
    visualStatus,
    hasValidVectorNow: visualStatus === 'valid',
    schemaVersion: FEATURE_SCHEMA_VERSION,
    contractDimension: FEATURE_VECTOR_DIMENSION,
    hasLeft: visualStatus === 'valid',
    hasRight: visualStatus === 'valid',
    rejectionReason: visualStatus === 'temporarily_invalid' ? 'DUPLICATE_HANDEDNESS' : null,
    lastExtractionTimeMs: visualStatus === 'camera_off' ? null : 0.02,
    diagnostics: createEmptyDiagnosticCounters(),
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('PROMPT 09.1 – Estabilizador visual y separación permanente de dimensión del contrato', () => {
  it('muestra permanentemente 133 float32 desde el contrato independientemente del estado de validez', () => {
    const states: Array<{ visual: FeatureVisualStatus; label: RegExp }> = [
      { visual: 'camera_off', label: /Cámara desactivada/i },
      { visual: 'waiting_hands', label: /En espera de manos/i },
      { visual: 'valid', label: /Vector válido/i },
      { visual: 'unstable', label: /Detección inestable/i },
      { visual: 'temporarily_invalid', label: /Entrada temporalmente no válida/i },
    ];

    for (const item of states) {
      const { unmount } = render(
        <RecognitionResult
          state={{
            status: 'pending_model',
            label: null,
            confidencePercent: null,
            confidenceLevel: 'none',
            helperText:
              'La detección de manos funciona correctamente. El modelo de reconocimiento de señas todavía no está integrado.',
          }}
          featureTelemetry={makeTelemetry(item.visual)}
        />,
      );

      expect(screen.getByTestId('feature-vector-dimension')).toHaveTextContent('133 float32');
      expect(screen.getByTestId('feature-extraction-status')).toHaveTextContent(item.label);
      expect(screen.getByText(/Reconocimiento de señas pendiente/i)).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /Confirmar y agregar al mensaje/i }),
      ).toBeDisabled();
      unmount();
    }
  });

  it('estabiliza alternancia rápida válido/inválido como Detección inestable, confirma rechazo persistente y limpia de inmediato en reset', () => {
    const stabilizer = new ExtractionVisualStabilizer({
      instabilityWindowMs: 350,
      invalidConfirmMs: 350,
      noHandsGraceMs: 180,
      stableRecoveryFrames: 3,
    });

    // 1. Fotograma válido inicial -> valid
    const r1 = stabilizer.update({
      cameraActive: true,
      instantStatus: 'valid',
      rejectionReason: null,
      timestampMs: 1000,
    });
    expect(r1.visualStatus).toBe('valid');

    // 2. Alternancia puntual por lateralidad duplicada (60 ms después) -> unstable (sin parpadear)
    const r2 = stabilizer.update({
      cameraActive: true,
      instantStatus: 'rejected',
      rejectionReason: 'DUPLICATE_HANDEDNESS',
      timestampMs: 1060,
    });
    expect(r2.visualStatus).toBe('unstable');
    expect(r2.diagnostics.rejectedVectors).toBe(1);
    expect(r2.diagnostics.rejectionCounts.DUPLICATE_HANDEDNESS).toBe(1);

    // 3. Un fotograma válido aislado justo tras el rechazo sigue en unstable hasta recuperar estabilidad (3 válidos)
    const r3 = stabilizer.update({
      cameraActive: true,
      instantStatus: 'valid',
      rejectionReason: null,
      timestampMs: 1120,
    });
    expect(r3.visualStatus).toBe('unstable');

    // 4. Dos fotogramas válidos consecutivos más -> vuelve a valid estable
    stabilizer.update({
      cameraActive: true,
      instantStatus: 'valid',
      rejectionReason: null,
      timestampMs: 1180,
    });
    const r5 = stabilizer.update({
      cameraActive: true,
      instantStatus: 'valid',
      rejectionReason: null,
      timestampMs: 1240,
    });
    expect(r5.visualStatus).toBe('valid');

    // 5. Rechazos continuos persistentes >= 350 ms -> temporarily_invalid
    stabilizer.update({
      cameraActive: true,
      instantStatus: 'rejected',
      rejectionReason: 'AMBIGUOUS_HANDEDNESS',
      timestampMs: 1300,
    });
    const rPersist = stabilizer.update({
      cameraActive: true,
      instantStatus: 'rejected',
      rejectionReason: 'AMBIGUOUS_HANDEDNESS',
      timestampMs: 1700,
    });
    expect(rPersist.visualStatus).toBe('temporarily_invalid');
    expect(rPersist.diagnostics.rejectionCounts.AMBIGUOUS_HANDEDNESS).toBe(2);

    // 6. Al desactivar/pausar cámara limpia inmediatamente estado y contadores
    const rOff = stabilizer.update({
      cameraActive: false,
      instantStatus: 'idle',
      rejectionReason: null,
      timestampMs: 1750,
    });
    expect(rOff.visualStatus).toBe('camera_off');
    expect(rOff.diagnostics.framesProcessed).toBe(0);
    expect(rOff.diagnostics.validVectors).toBe(0);
    expect(rOff.diagnostics.rejectedVectors).toBe(0);
  });

  it('invalida inmediatamente el vector técnico ante fotograma inválido (sin reutilizar el anterior) y limpia al pausar o detener', async () => {
    const rafCallbacks: FrameRequestCallback[] = [];
    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn((cb: FrameRequestCallback) => {
        rafCallbacks.push(cb);
        return rafCallbacks.length;
      }),
    );
    vi.stubGlobal('cancelAnimationFrame', vi.fn());

    const detectForVideoMock = vi
      .fn()
      // Fotograma 1: 1 mano válida (Left)
      .mockReturnValueOnce({
        landmarks: [makeSyntheticLandmarks(0.3)],
        handedness: [[{ categoryName: 'Left', score: 0.96 }]],
      })
      // Fotograma 2: 2 manos válidas (Left + Right)
      .mockReturnValueOnce({
        landmarks: [makeSyntheticLandmarks(0.25), makeSyntheticLandmarks(0.75)],
        handedness: [
          [{ categoryName: 'Left', score: 0.95 }],
          [{ categoryName: 'Right', score: 0.94 }],
        ],
      })
      // Fotograma 3: 2 manos con lateralidad duplicada (Right + Right -> rechazado)
      .mockReturnValueOnce({
        landmarks: [makeSyntheticLandmarks(0.25), makeSyntheticLandmarks(0.75)],
        handedness: [
          [{ categoryName: 'Right', score: 0.88 }],
          [{ categoryName: 'Right', score: 0.84 }],
        ],
      });

    const fakeInstance: HandLandmarkerInstanceLike = {
      detectForVideo: detectForVideoMock,
      close: vi.fn(),
    };
    const loader: HandLandmarkerRuntimeLoader = {
      loadWasmFileset: vi.fn().mockResolvedValue({ wasm: 'local' }),
      createHandLandmarker: vi.fn().mockResolvedValue(fakeInstance),
    };
    const serviceFactory = () => new HandLandmarkerService({}, loader);

    const videoEl = document.createElement('video');
    let mockCurrentTime = 0.1;
    Object.defineProperty(videoEl, 'readyState', { configurable: true, value: 4 });
    Object.defineProperty(videoEl, 'paused', { configurable: true, value: false });
    Object.defineProperty(videoEl, 'ended', { configurable: true, value: false });
    Object.defineProperty(videoEl, 'videoWidth', { configurable: true, value: 1280 });
    Object.defineProperty(videoEl, 'videoHeight', { configurable: true, value: 720 });
    Object.defineProperty(videoEl, 'currentTime', {
      configurable: true,
      get: () => mockCurrentTime,
    });

    const canvasEl = document.createElement('canvas');
    const fakeStream = { getTracks: () => [] } as unknown as MediaStream;
    const videoRef = { current: videoEl };
    const canvasRef = { current: canvasEl };

    const { result, rerender } = renderHook(
      ({ status, stream }: { status: CameraStatus; stream: MediaStream | null }) =>
        useHandLandmarkerLoop({
          cameraStatus: status,
          stream,
          videoRef,
          canvasRef,
          mirrored: true,
          serviceFactory,
        }),
      {
        initialProps: {
          status: 'active' as CameraStatus,
          stream: fakeStream as MediaStream | null,
        },
      },
    );

    await waitFor(() => {
      expect(result.current.detectorStatus).toBe('ready');
    });
    expect(rafCallbacks.length).toBeGreaterThan(0);

    // Fotograma 1 (1 mano válida)
    act(() => {
      mockCurrentTime = 0.2;
      rafCallbacks.shift()?.(1000);
    });
    const vec1 = result.current.getLatestValidVector();
    expect(vec1).toBeInstanceOf(Float32Array);
    expect(vec1?.length).toBe(133);
    expect(vec1?.[126]).toBe(1);
    expect(vec1?.[127]).toBe(0);
    expect(result.current.featureTelemetry.visualStatus).toBe('valid');
    expect(result.current.featureTelemetry.contractDimension).toBe(133);

    // Fotograma 2 (2 manos válidas)
    act(() => {
      mockCurrentTime = 0.3;
      rafCallbacks.shift()?.(1060);
    });
    const vec2 = result.current.getLatestValidVector();
    expect(vec2).toBeInstanceOf(Float32Array);
    expect(vec2?.[126]).toBe(1);
    expect(vec2?.[127]).toBe(1);
    expect(result.current.featureTelemetry.visualStatus).toBe('valid');

    // Fotograma 3 (DUPLICATE_HANDEDNESS): el vector técnico DEBE invalidarse de inmediato (null, sin reutilizar vec2)
    act(() => {
      mockCurrentTime = 0.4;
      rafCallbacks.shift()?.(1120);
    });
    expect(result.current.getLatestValidVector()).toBeNull();
    expect(result.current.featureTelemetry.hasValidVectorNow).toBe(false);
    expect(result.current.featureTelemetry.status).toBe('rejected');
    expect(result.current.featureTelemetry.visualStatus).toBe('unstable');
    expect(result.current.featureTelemetry.contractDimension).toBe(133);
    expect(result.current.featureTelemetry.diagnostics.rejectionCounts.DUPLICATE_HANDEDNESS).toBe(
      1,
    );

    // Al pausar la cámara se limpia inmediatamente el vector y el estado visual vuelve a camera_off
    rerender({ status: 'paused', stream: null });
    expect(result.current.getLatestValidVector()).toBeNull();
    expect(result.current.featureTelemetry.visualStatus).toBe('camera_off');
    expect(result.current.featureTelemetry.contractDimension).toBe(133);
    expect(result.current.featureTelemetry.diagnostics.framesProcessed).toBe(0);

    // Al detener la cámara permanece completamente limpio
    rerender({ status: 'idle', stream: null });
    expect(result.current.getLatestValidVector()).toBeNull();
    expect(result.current.featureTelemetry.visualStatus).toBe('camera_off');
  });
});
