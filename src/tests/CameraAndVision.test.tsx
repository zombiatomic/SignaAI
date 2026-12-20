import { act, renderHook, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  HandLandmarkerService,
  type HandLandmarkerInstanceLike,
  type HandLandmarkerRuntimeLoader,
} from '@/features/recognition/vision/handLandmarkerService';
import {
  clearLandmarkCanvas,
  OFFICIAL_HAND_CONNECTIONS,
  projectLandmarkToCanvas,
} from '@/features/recognition/vision/landmarkRenderer';
import { useCameraController } from '@/hooks/useCameraController';
import { renderAppAt } from './testUtils';

/**
 * PRUEBAS UNITARIAS Y DE INTEGRACIÓN SIMULADAS (MOCKS) – ENTREGAS 1.3 REDUCIDA, 2.1 Y 2.2.
 *
 * NOTA METODOLÓGICA:
 * Todas las pruebas de MediaStream y MediaPipe de este archivo utilizan mocks controlados
 * en jsdom. Validan el ciclo de vida, privacidad, manejo de errores, fallback GPU→CPU y
 * contratos de datos; NO sustituyen la comprobación manual con cámara física real.
 */

function createMockTrack(kind: 'video' | 'audio' = 'video'): MediaStreamTrack {
  const track = {
    kind,
    id: `${kind}-track-${Math.random().toString(36).slice(2, 7)}`,
    readyState: 'live',
    enabled: true,
    onended: null as (() => void) | null,
    stop: vi.fn(function (this: { readyState: string }) {
      this.readyState = 'ended';
    }),
  };
  return track as unknown as MediaStreamTrack;
}

function createMockStream(videoTracks = [createMockTrack('video')]): {
  stream: MediaStream;
  videoTracks: MediaStreamTrack[];
} {
  const stream = {
    id: `stream-${Math.random().toString(36).slice(2, 7)}`,
    getTracks: () => [...videoTracks],
    getVideoTracks: () => [...videoTracks],
    getAudioTracks: () => [],
    removeTrack: vi.fn(),
  } as unknown as MediaStream;

  return { stream, videoTracks };
}

function createMock21Landmarks(offsetX = 0.25) {
  return Array.from({ length: 21 }, (_, idx) => ({
    x: offsetX + idx * 0.01,
    y: 0.3 + idx * 0.01,
    z: -0.02 * (idx % 5),
  }));
}

function setMediaDevicesMock(
  getUserMedia: ReturnType<typeof vi.fn>,
  enumerateDevices?: ReturnType<typeof vi.fn>,
) {
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: {
      getUserMedia,
      enumerateDevices: enumerateDevices ?? vi.fn().mockResolvedValue([{ kind: 'videoinput' }]),
    },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Entrega 2.1 (Mocks) – Controlador de cámara y ciclo de vida con privacidad', () => {
  it('nunca activa la cámara automáticamente ni permite iniciarla sin aceptación de privacidad', async () => {
    const getUserMedia = vi.fn();
    setMediaDevicesMock(getUserMedia);

    const { result } = renderHook(() => useCameraController({ isPrivacyAccepted: false }));

    expect(result.current.status).toBe('idle');
    expect(getUserMedia).not.toHaveBeenCalled();

    let started = false;
    await act(async () => {
      started = await result.current.startCamera();
    });

    expect(started).toBe(false);
    expect(getUserMedia).not.toHaveBeenCalled();
    expect(result.current.status).toBe('idle');
  });

  it('solicita exclusivamente video (audio: false), activa, pausa liberando pistas, reanuda y detiene', async () => {
    const first = createMockStream();
    const second = createMockStream();
    const getUserMedia = vi
      .fn()
      .mockResolvedValueOnce(first.stream)
      .mockResolvedValueOnce(second.stream);
    setMediaDevicesMock(getUserMedia);

    const { result } = renderHook(() => useCameraController({ isPrivacyAccepted: true }));

    // Activar voluntariamente
    await act(async () => {
      const ok = await result.current.startCamera();
      expect(ok).toBe(true);
    });

    expect(getUserMedia).toHaveBeenCalledTimes(1);
    expect(getUserMedia).toHaveBeenCalledWith({
      video: { facingMode: { ideal: 'user' } },
      audio: false,
    });
    expect(result.current.status).toBe('active');
    expect(result.current.stream).toBe(first.stream);

    // Pausar libera las pistas según el criterio de privacidad
    act(() => {
      result.current.pauseCamera();
    });
    expect(result.current.status).toBe('paused');
    expect(result.current.stream).toBeNull();
    expect(first.videoTracks[0]?.stop).toHaveBeenCalledTimes(1);

    // Reanudar requiere acción explícita y vuelve a solicitar video sin audio
    await act(async () => {
      const resumed = await result.current.resumeCamera();
      expect(resumed).toBe(true);
    });
    expect(getUserMedia).toHaveBeenCalledTimes(2);
    expect(getUserMedia.mock.calls[1]?.[0]).toMatchObject({ audio: false });
    expect(result.current.status).toBe('active');

    // Detener libera todas las pistas
    act(() => {
      result.current.stopCamera();
    });
    expect(result.current.status).toBe('idle');
    expect(result.current.stream).toBeNull();
    expect(second.videoTracks[0]?.stop).toHaveBeenCalledTimes(1);
  });

  it('gestiona permiso rechazado (NotAllowedError), cámara no disponible (NotFoundError) y cámara ocupada', async () => {
    const deniedErr = new Error('Permission denied');
    deniedErr.name = 'NotAllowedError';

    const notFoundErr = new Error('No camera');
    notFoundErr.name = 'NotFoundError';

    const busyErr = new Error('In use');
    busyErr.name = 'NotReadableError';

    const getUserMedia = vi
      .fn()
      .mockRejectedValueOnce(deniedErr)
      .mockRejectedValueOnce(notFoundErr)
      .mockRejectedValueOnce(busyErr);
    setMediaDevicesMock(getUserMedia);

    const { result } = renderHook(() => useCameraController({ isPrivacyAccepted: true }));

    await act(async () => {
      await result.current.startCamera();
    });
    expect(result.current.status).toBe('denied');
    expect(result.current.error?.code).toBe('PERMISSION_DENIED');

    await act(async () => {
      await result.current.startCamera();
    });
    expect(result.current.status).toBe('not_found');
    expect(result.current.error?.code).toBe('NOT_FOUND');

    await act(async () => {
      await result.current.startCamera();
    });
    expect(result.current.status).toBe('error');
    expect(result.current.error?.code).toBe('DEVICE_IN_USE');
  });

  it('libera pistas activas al desmontar el componente, al ocultar la pestaña o al revocar privacidad', async () => {
    const first = createMockStream();
    const second = createMockStream();
    const third = createMockStream();
    const getUserMedia = vi
      .fn()
      .mockResolvedValueOnce(first.stream)
      .mockResolvedValueOnce(second.stream)
      .mockResolvedValueOnce(third.stream);
    setMediaDevicesMock(getUserMedia);

    const { result, rerender, unmount } = renderHook(
      ({ accepted }: { accepted: boolean }) => useCameraController({ isPrivacyAccepted: accepted }),
      { initialProps: { accepted: true } },
    );

    // 1. Ocultar pestaña (visibilitychange)
    await act(async () => {
      await result.current.startCamera();
    });
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(first.videoTracks[0]?.stop).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe('idle');
    Object.defineProperty(document, 'hidden', { configurable: true, value: false });

    // 2. Revocación de privacidad detiene la cámara
    await act(async () => {
      await result.current.startCamera();
    });
    rerender({ accepted: false });
    expect(second.videoTracks[0]?.stop).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe('idle');

    // 3. Desmontaje del componente detiene pistas activas
    rerender({ accepted: true });
    await act(async () => {
      await result.current.startCamera();
    });
    unmount();
    expect(third.videoTracks[0]?.stop).toHaveBeenCalledTimes(1);
  });

  it('detiene inmediatamente el stream si getUserMedia resuelve después de desmontar el componente', async () => {
    let resolveDeferred: ((stream: MediaStream) => void) | null = null;
    const pendingPromise = new Promise<MediaStream>((resolve) => {
      resolveDeferred = resolve;
    });

    const getUserMedia = vi.fn().mockReturnValue(pendingPromise);
    setMediaDevicesMock(getUserMedia);

    const { result, unmount } = renderHook(() => useCameraController({ isPrivacyAccepted: true }));

    act(() => {
      void result.current.startCamera();
    });
    expect(result.current.status).toBe('requesting');

    // Desmontaje antes de que el usuario acepte el diálogo del navegador
    unmount();

    const late = createMockStream();
    await act(async () => {
      resolveDeferred?.(late.stream);
      await pendingPromise;
    });

    expect(late.videoTracks[0]?.stop).toHaveBeenCalledTimes(1);
  });
});

describe('Entrega 2.2 (Mocks) – HandLandmarkerService, fallback GPU→CPU, 0/1/2 manos y Canvas', () => {
  it('inicializa MediaPipe con recursos locales, deduplica inicializaciones concurrentes y detecta 0, 1 y 2 manos', async () => {
    const detectForVideoMock = vi
      .fn()
      .mockReturnValueOnce({ landmarks: [], handedness: [] })
      .mockReturnValueOnce({
        landmarks: [createMock21Landmarks(0.2)],
        handedness: [[{ categoryName: 'Right', score: 0.96 }]],
      })
      .mockReturnValueOnce({
        landmarks: [createMock21Landmarks(0.15), createMock21Landmarks(0.6)],
        handedness: [
          [{ categoryName: 'Right', score: 0.94 }],
          [{ categoryName: 'Left', score: 0.91 }],
        ],
      });
    const closeMock = vi.fn();

    const fakeInstance: HandLandmarkerInstanceLike = {
      detectForVideo: detectForVideoMock,
      close: closeMock,
    };

    const loader: HandLandmarkerRuntimeLoader = {
      loadWasmFileset: vi.fn().mockResolvedValue({ wasm: 'local' }),
      createHandLandmarker: vi.fn().mockResolvedValue(fakeInstance),
    };

    const service = new HandLandmarkerService({}, loader);

    // Simula llamadas concurrentes (p. ej. React StrictMode)
    const [initA, initB] = await Promise.all([service.initialize(), service.initialize()]);
    expect(initA).toEqual({ delegate: 'GPU', usedCpuFallback: false });
    expect(initB).toEqual({ delegate: 'GPU', usedCpuFallback: false });
    expect(loader.loadWasmFileset).toHaveBeenCalledTimes(1);
    expect(loader.loadWasmFileset).toHaveBeenCalledWith('/mediapipe/wasm');
    expect(loader.createHandLandmarker).toHaveBeenCalledTimes(1);

    const fakeVideo = document.createElement('video');

    // 0 manos
    const frame0 = service.detectForVideo(fakeVideo, 100);
    expect(frame0.handCount).toBe(0);
    expect(frame0.hands).toHaveLength(0);

    // 1 mano (verifica también monotonicidad si llega el mismo timestamp)
    const frame1 = service.detectForVideo(fakeVideo, 100);
    expect(frame1.timestampMs).toBeGreaterThan(frame0.timestampMs);
    expect(frame1.handCount).toBe(1);
    expect(frame1.hands[0]?.landmarks).toHaveLength(21);
    expect(frame1.hands[0]?.handedness).toBe('Right');

    // 2 manos
    const frame2 = service.detectForVideo(fakeVideo, 133);
    expect(frame2.handCount).toBe(2);
    expect(frame2.hands[0]?.landmarks).toHaveLength(21);
    expect(frame2.hands[1]?.landmarks).toHaveLength(21);

    // Liberación limpia
    service.close();
    expect(closeMock).toHaveBeenCalledTimes(1);
    expect(service.isReady()).toBe(false);
  });

  it('realiza fallback automático de GPU a CPU cuando GPU no está disponible', async () => {
    const fakeInstance: HandLandmarkerInstanceLike = {
      detectForVideo: vi.fn().mockReturnValue({ landmarks: [], handedness: [] }),
      close: vi.fn(),
    };

    const loader: HandLandmarkerRuntimeLoader = {
      loadWasmFileset: vi.fn().mockResolvedValue({ wasm: 'local' }),
      createHandLandmarker: vi
        .fn()
        .mockRejectedValueOnce(new Error('WebGL GPU delegate unavailable'))
        .mockResolvedValueOnce(fakeInstance),
    };

    const service = new HandLandmarkerService({}, loader);
    const result = await service.initialize();

    expect(result).toEqual({ delegate: 'CPU', usedCpuFallback: true });
    expect(service.getDelegate()).toBe('CPU');
    expect(loader.createHandLandmarker).toHaveBeenCalledTimes(2);
  });

  it('reporta error claro cuando fallan tanto GPU como CPU o faltan activos locales', async () => {
    const loader: HandLandmarkerRuntimeLoader = {
      loadWasmFileset: vi.fn().mockResolvedValue({ wasm: 'local' }),
      createHandLandmarker: vi.fn().mockRejectedValue(new Error('HTTP 404 Not Found')),
    };

    const service = new HandLandmarkerService({}, loader);
    await expect(service.initialize()).rejects.toThrow(/No se encontró el modelo local de manos/i);
    expect(service.isReady()).toBe(false);
  });

  it('proyecta landmarks respetando object-fit y espejo visual sin mutar coordenadas crudas', () => {
    const rawPoint = { x: 0.25, y: 0.5, z: -0.01 };
    const snapshot = { ...rawPoint };

    const normal = projectLandmarkToCanvas(rawPoint, {
      videoWidth: 1280,
      videoHeight: 720,
      canvasWidth: 640,
      canvasHeight: 360,
      objectFit: 'cover',
      mirrored: false,
    });
    const mirrored = projectLandmarkToCanvas(rawPoint, {
      videoWidth: 1280,
      videoHeight: 720,
      canvasWidth: 640,
      canvasHeight: 360,
      objectFit: 'cover',
      mirrored: true,
    });

    expect(normal.x).toBeCloseTo(160, 2);
    expect(mirrored.x).toBeCloseTo(480, 2);
    expect(normal.y).toBeCloseTo(180, 2);
    expect(rawPoint).toEqual(snapshot); // El espejado visual nunca muta los datos originales
    expect(OFFICIAL_HAND_CONNECTIONS).toHaveLength(21);

    const canvas = document.createElement('canvas');
    expect(() => clearLandmarkCanvas(canvas)).not.toThrow();
  });
});

describe('Integración UI (Mocks) – RecognitionPage con errores de cámara y cero predicciones ficticias', () => {
  it('muestra error accesible al rechazar permiso y mantiene el mensaje de modelo no integrado', async () => {
    const deniedErr = new Error('Denied');
    deniedErr.name = 'NotAllowedError';
    const getUserMedia = vi.fn().mockRejectedValue(deniedErr);
    setMediaDevicesMock(getUserMedia);

    const user = userEvent.setup();
    renderAppAt('/reconocimiento');

    await user.click(screen.getByRole('button', { name: /Entiendo y continuar/i }));
    expect(getUserMedia).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /^Activar cámara$/i }));

    await waitFor(() => {
      expect(getUserMedia).toHaveBeenCalledWith({
        video: { facingMode: { ideal: 'user' } },
        audio: false,
      });
    });

    expect(screen.getByRole('alert')).toHaveTextContent(/Permiso de cámara rechazado/i);
    expect(
      screen.getByText(
        /Reconocimiento experimental mediante reglas geométricas\. Pendiente de validación lingüística\./i,
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Confirmar letra/i })).toBeDisabled();
  });
});
