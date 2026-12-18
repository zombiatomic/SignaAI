import type { CameraErrorInfo, CameraFacingMode, CameraStatus } from '@/types/vision';

export interface CameraRequestResult {
  stream: MediaStream;
  facingMode: CameraFacingMode;
  hasMultipleVideoInputs: boolean;
}

export interface CameraSupportCheck {
  supported: boolean;
  error?: CameraErrorInfo;
  nextStatus?: Extract<CameraStatus, 'error'>;
}

export function isSecureCameraContext(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.isSecureContext) return true;
  const host = window.location?.hostname ?? '';
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
}

export function checkCameraSupport(): CameraSupportCheck {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      supported: false,
      nextStatus: 'error',
      error: {
        code: 'UNSUPPORTED_BROWSER',
        message: 'Este entorno no dispone de acceso a la API de cámara del navegador.',
      },
    };
  }

  if (!isSecureCameraContext()) {
    return {
      supported: false,
      nextStatus: 'error',
      error: {
        code: 'INSECURE_CONTEXT',
        message:
          'El acceso a la cámara requiere una conexión segura (HTTPS) o ejecución local en localhost.',
      },
    };
  }

  if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
    return {
      supported: false,
      nextStatus: 'error',
      error: {
        code: 'UNSUPPORTED_BROWSER',
        message:
          'Tu navegador actual no es compatible con la captura local de video (MediaDevices / getUserMedia).',
      },
    };
  }

  return { supported: true };
}

export function mapCameraError(err: unknown): {
  status: Extract<CameraStatus, 'denied' | 'not_found' | 'error'>;
  error: CameraErrorInfo;
} {
  const name =
    err && typeof err === 'object' && 'name' in err && typeof err.name === 'string' ? err.name : '';

  switch (name) {
    case 'NotAllowedError':
    case 'PermissionDeniedError':
    case 'SecurityError':
      return {
        status: 'denied',
        error: {
          code: 'PERMISSION_DENIED',
          message:
            'Permiso de cámara rechazado. Puedes habilitarlo desde la configuración del navegador e intentarlo de nuevo.',
        },
      };
    case 'NotFoundError':
    case 'DevicesNotFoundError':
      return {
        status: 'not_found',
        error: {
          code: 'NOT_FOUND',
          message:
            'No se detectó ninguna cámara disponible en tu dispositivo. Verifica que esté conectada y habilitada.',
        },
      };
    case 'NotReadableError':
    case 'TrackStartError':
      return {
        status: 'error',
        error: {
          code: 'DEVICE_IN_USE',
          message:
            'No se pudo iniciar la cámara porque está siendo utilizada por otra aplicación o el sistema no pudo leerla.',
        },
      };
    case 'OverconstrainedError':
    case 'ConstraintNotSatisfiedError':
      return {
        status: 'error',
        error: {
          code: 'OVERCONSTRAINED',
          message:
            'La configuración de cámara solicitada no es compatible con este dispositivo. Intenta activar la cámara predeterminada.',
        },
      };
    default:
      return {
        status: 'error',
        error: {
          code: 'UNKNOWN_ERROR',
          message:
            'Ocurrió un error al inicializar la cámara local. Verifica los permisos del sistema e intenta nuevamente.',
        },
      };
  }
}

/**
 * Detiene y libera de forma segura todas las pistas activas de un MediaStream.
 */
export function stopMediaStream(stream: MediaStream | null | undefined): void {
  if (!stream) return;
  for (const track of stream.getTracks()) {
    try {
      track.stop();
    } catch {
      // Ignorar errores secundarios al detener pistas ya finalizadas
    }
  }
}

/**
 * Comprueba si el dispositivo reporta más de una entrada de video (p. ej. frontal y trasera).
 * Nunca lanza error si enumerateDevices no está disponible.
 */
export async function detectMultipleVideoInputs(): Promise<boolean> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices ||
    typeof navigator.mediaDevices.enumerateDevices !== 'function'
  ) {
    return false;
  }
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const videoInputs = devices.filter((device) => device.kind === 'videoinput');
    return videoInputs.length > 1;
  } catch {
    return false;
  }
}

/**
 * Solicita exclusivamente acceso a video local (audio: false obligatorio).
 * Si facingMode falla por OverconstrainedError, realiza un respaldo limpio con { video: true, audio: false }.
 */
export async function requestLocalVideoStream(
  facingMode?: CameraFacingMode,
): Promise<CameraRequestResult> {
  const support = checkCameraSupport();
  if (!support.supported && support.error) {
    const err = new Error(support.error.message);
    err.name =
      support.error.code === 'INSECURE_CONTEXT' ? 'SecurityError' : 'UnsupportedBrowserError';
    throw err;
  }

  const primaryConstraints: MediaStreamConstraints = facingMode
    ? {
        video: {
          facingMode: { ideal: facingMode },
        },
        audio: false,
      }
    : {
        video: true,
        audio: false,
      };

  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia(primaryConstraints);
  } catch (err) {
    const errName =
      err && typeof err === 'object' && 'name' in err && typeof err.name === 'string'
        ? err.name
        : '';
    if (
      facingMode &&
      (errName === 'OverconstrainedError' || errName === 'ConstraintNotSatisfiedError')
    ) {
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    } else {
      throw err;
    }
  }

  // Garantiza por defensa en profundidad que ninguna pista de audio quede activa
  for (const audioTrack of stream.getAudioTracks()) {
    audioTrack.stop();
    if (typeof stream.removeTrack === 'function') {
      stream.removeTrack(audioTrack);
    }
  }

  const hasMultipleVideoInputs = await detectMultipleVideoInputs();
  const activeFacingMode = facingMode ?? 'user';

  return {
    stream,
    facingMode: activeFacingMode,
    hasMultipleVideoInputs,
  };
}
