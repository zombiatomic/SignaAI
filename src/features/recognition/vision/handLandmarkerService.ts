import type {
  DetectedHand,
  HandDetectionFrame,
  HandednessLabel,
  HandLandmarkerDelegate,
  HandLandmarkerTechnicalConfig,
} from '@/types/vision';

/**
 * Parámetros técnicos oficiales iniciales de MediaPipe Hand Landmarker.
 * Son parámetros técnicos ajustables del detector de manos (NO umbrales lingüísticos de señas).
 * Todos los recursos se sirven localmente desde /public/mediapipe/ sin dependencias de CDN.
 */
export const DEFAULT_HAND_LANDMARKER_CONFIG: Readonly<HandLandmarkerTechnicalConfig> = {
  wasmRootPath: '/mediapipe/wasm',
  modelAssetPath: '/mediapipe/models/hand_landmarker.task',
  numHands: 2,
  minHandDetectionConfidence: 0.5,
  minHandPresenceConfidence: 0.5,
  minTrackingConfidence: 0.5,
};

export interface MediaPipeRawCategory {
  categoryName?: string;
  score?: number;
}

export interface MediaPipeRawLandmark {
  x: number;
  y: number;
  z: number;
}

export interface MediaPipeRawHandResult {
  landmarks?: MediaPipeRawLandmark[][];
  worldLandmarks?: MediaPipeRawLandmark[][];
  handedness?: MediaPipeRawCategory[][];
  handednesses?: MediaPipeRawCategory[][];
}

export interface HandLandmarkerInstanceLike {
  detectForVideo: (video: HTMLVideoElement, timestampMs: number) => MediaPipeRawHandResult;
  close: () => void;
}

export interface HandLandmarkerRuntimeLoader {
  loadWasmFileset: (wasmRootPath: string) => Promise<unknown>;
  createHandLandmarker: (
    wasmFileset: unknown,
    options: {
      baseOptions: {
        modelAssetPath: string;
        delegate: HandLandmarkerDelegate;
      };
      runningMode: 'VIDEO';
      numHands: number;
      minHandDetectionConfidence: number;
      minHandPresenceConfidence: number;
      minTrackingConfidence: number;
    },
  ) => Promise<HandLandmarkerInstanceLike>;
}

const defaultMediaPipeLoader: HandLandmarkerRuntimeLoader = {
  async loadWasmFileset(wasmRootPath: string) {
    const { FilesetResolver } = await import('@mediapipe/tasks-vision');
    return FilesetResolver.forVisionTasks(wasmRootPath);
  },
  async createHandLandmarker(wasmFileset, options) {
    const { HandLandmarker } = await import('@mediapipe/tasks-vision');
    return HandLandmarker.createFromOptions(
      wasmFileset as Parameters<typeof HandLandmarker.createFromOptions>[0],
      options,
    );
  },
};

function normalizeHandednessLabel(rawName?: string): HandednessLabel {
  if (rawName === 'Left' || rawName === 'Right') return rawName;
  return 'Unknown';
}

export function mapRawResultToHands(
  raw: MediaPipeRawHandResult | null | undefined,
): DetectedHand[] {
  const landmarkGroups = raw?.landmarks ?? [];
  const worldGroups = raw?.worldLandmarks ?? [];
  const handednessGroups = raw?.handedness ?? raw?.handednesses ?? [];

  return landmarkGroups.slice(0, 2).map((points, idx) => {
    const firstCategory = handednessGroups[idx]?.[0];
    const worldPoints = worldGroups[idx];
    const detected: DetectedHand = {
      handIndex: idx,
      handedness: normalizeHandednessLabel(firstCategory?.categoryName),
      handednessScore:
        typeof firstCategory?.score === 'number' && Number.isFinite(firstCategory.score)
          ? firstCategory.score
          : 0,
      landmarks: points.map((pt) => ({ x: pt.x, y: pt.y, z: pt.z })),
    };

    if (worldPoints && worldPoints.length > 0) {
      detected.worldLandmarks = worldPoints.map((pt) => ({ x: pt.x, y: pt.y, z: pt.z }));
    }

    return detected;
  });
}

export interface HandLandmarkerInitResult {
  delegate: HandLandmarkerDelegate;
  usedCpuFallback: boolean;
}

/**
 * Servicio modular para gestionar MediaPipe Hand Landmarker en modo VIDEO (Entrega 2.2).
 * - Deduplica inicializaciones concurrentes (incluyendo doble montaje en React StrictMode).
 * - Intenta delegate GPU y realiza fallback automático a CPU si GPU no está disponible.
 * - Garantiza timestamps monotónicos estrictos para detectForVideo.
 */
export class HandLandmarkerService {
  private readonly config: HandLandmarkerTechnicalConfig;
  private readonly loader: HandLandmarkerRuntimeLoader;
  private instance: HandLandmarkerInstanceLike | null = null;
  private initPromise: Promise<HandLandmarkerInitResult> | null = null;
  private activeDelegate: HandLandmarkerDelegate | null = null;
  private lastTimestampMs = 0;
  private disposed = false;

  constructor(
    config: Partial<HandLandmarkerTechnicalConfig> = {},
    loader: HandLandmarkerRuntimeLoader = defaultMediaPipeLoader,
  ) {
    this.config = { ...DEFAULT_HAND_LANDMARKER_CONFIG, ...config };
    this.loader = loader;
  }

  public getDelegate(): HandLandmarkerDelegate | null {
    return this.activeDelegate;
  }

  public isReady(): boolean {
    return this.instance !== null && !this.disposed;
  }

  public async initialize(): Promise<HandLandmarkerInitResult> {
    if (this.instance && this.activeDelegate) {
      return {
        delegate: this.activeDelegate,
        usedCpuFallback: this.activeDelegate === 'CPU',
      };
    }

    if (this.initPromise) {
      return this.initPromise;
    }

    this.disposed = false;

    const currentPromise = (async (): Promise<HandLandmarkerInitResult> => {
      let wasmFileset: unknown;
      try {
        wasmFileset = await this.loader.loadWasmFileset(this.config.wasmRootPath);
      } catch (err) {
        const detail = err instanceof Error ? err.message : String(err);
        throw new Error(
          `No se pudieron cargar los recursos WebAssembly locales de MediaPipe (${this.config.wasmRootPath}): ${detail}`,
        );
      }

      const buildOptions = (delegate: HandLandmarkerDelegate) => ({
        baseOptions: {
          modelAssetPath: this.config.modelAssetPath,
          delegate,
        },
        runningMode: 'VIDEO' as const,
        numHands: this.config.numHands,
        minHandDetectionConfidence: this.config.minHandDetectionConfidence,
        minHandPresenceConfidence: this.config.minHandPresenceConfidence,
        minTrackingConfidence: this.config.minTrackingConfidence,
      });

      let created: HandLandmarkerInstanceLike | null = null;
      let selectedDelegate: HandLandmarkerDelegate = 'GPU';
      let usedCpuFallback = false;

      try {
        created = await this.loader.createHandLandmarker(wasmFileset, buildOptions('GPU'));
      } catch {
        // Fallback automático a CPU (XNNPACK) si GPU/WebGL no está disponible
        try {
          created = await this.loader.createHandLandmarker(wasmFileset, buildOptions('CPU'));
          selectedDelegate = 'CPU';
          usedCpuFallback = true;
        } catch (cpuErr) {
          const detail = cpuErr instanceof Error ? cpuErr.message : String(cpuErr);
          if (detail.includes('404') || detail.toLowerCase().includes('fetch')) {
            throw new Error(
              `No se encontró el modelo local de manos (${this.config.modelAssetPath}). Verifica que los activos de MediaPipe estén presentes.`,
            );
          }
          throw new Error(
            `No se pudo inicializar el detector local de manos en GPU ni en CPU: ${detail}`,
          );
        }
      }

      // Si close() fue invocado mientras la inicialización estaba en curso, liberar inmediatamente
      if (this.disposed) {
        try {
          created.close();
        } catch {
          // Ignorar errores secundarios al liberar
        }
        throw new Error('La inicialización del detector fue cancelada al cerrar el servicio.');
      }

      this.instance = created;
      this.activeDelegate = selectedDelegate;
      this.lastTimestampMs = 0;

      return { delegate: selectedDelegate, usedCpuFallback };
    })();

    this.initPromise = currentPromise;

    try {
      return await currentPromise;
    } finally {
      if (this.initPromise === currentPromise) {
        this.initPromise = null;
      }
    }
  }

  public detectForVideo(video: HTMLVideoElement, timestampMs: number): HandDetectionFrame {
    if (!this.instance || this.disposed) {
      throw new Error('El detector de manos MediaPipe no está inicializado.');
    }

    // MediaPipe exige marcas temporales estrictamente crecientes en modo VIDEO
    const safeTimestamp = Math.max(Math.round(timestampMs), this.lastTimestampMs + 1);
    this.lastTimestampMs = safeTimestamp;

    const raw = this.instance.detectForVideo(video, safeTimestamp);
    const hands = mapRawResultToHands(raw);
    const handCount = Math.min(hands.length, 2) as 0 | 1 | 2;

    return {
      timestampMs: safeTimestamp,
      handCount,
      hands,
      detectorStatus: 'ready',
      activeDelegate: this.activeDelegate,
    };
  }

  public close(): void {
    this.disposed = true;
    this.initPromise = null;
    this.lastTimestampMs = 0;
    this.activeDelegate = null;

    if (this.instance) {
      try {
        this.instance.close();
      } catch {
        // Ignorar errores de liberación duplicada
      }
      this.instance = null;
    }
  }
}
