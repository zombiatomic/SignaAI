import { useCallback, useEffect, useRef, useState } from 'react';
import {
  checkCameraSupport,
  mapCameraError,
  requestLocalVideoStream,
  stopMediaStream,
} from '@/features/recognition/camera/cameraController';
import type { CameraErrorInfo, CameraFacingMode, CameraStatus } from '@/types/vision';

export interface UseCameraControllerOptions {
  /** Indica si el usuario aceptó el aviso de privacidad en la sesión actual. */
  isPrivacyAccepted: boolean;
}

export interface UseCameraControllerReturn {
  status: CameraStatus;
  stream: MediaStream | null;
  error: CameraErrorInfo | null;
  facingMode: CameraFacingMode;
  canSwitchCamera: boolean;
  startCamera: (requestedFacingMode?: CameraFacingMode) => Promise<boolean>;
  pauseCamera: () => void;
  resumeCamera: () => Promise<boolean>;
  stopCamera: () => void;
  switchCamera: () => Promise<boolean>;
}

/**
 * Hook modular para controlar el ciclo de vida de la cámara local (Entrega 2.1).
 *
 * Garantías de privacidad y recursos:
 * - Nunca solicita getUserMedia automáticamente al montar.
 * - Exige aceptación explícita del aviso de privacidad y una acción voluntaria del usuario.
 * - Solicita exclusivamente video (audio: false).
 * - Al pausar, detener, desmontar, ocultar la pestaña o revocar privacidad, ejecuta track.stop()
 *   en todas las pistas activas e invalida solicitudes getUserMedia pendientes.
 */
export function useCameraController({
  isPrivacyAccepted,
}: UseCameraControllerOptions): UseCameraControllerReturn {
  const [status, setStatus] = useState<CameraStatus>('idle');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<CameraErrorInfo | null>(null);
  const [facingMode, setFacingMode] = useState<CameraFacingMode>('user');
  const [canSwitchCamera, setCanSwitchCamera] = useState(false);

  const streamRef = useRef<MediaStream | null>(null);
  const requestIdRef = useRef(0);
  const isMountedRef = useRef(true);
  const isRequestingRef = useRef(false);
  const facingModeRef = useRef<CameraFacingMode>('user');

  const releaseActiveStream = useCallback(() => {
    if (streamRef.current) {
      stopMediaStream(streamRef.current);
      streamRef.current = null;
    }
    if (isMountedRef.current) {
      setStream(null);
    }
  }, []);

  const stopCamera = useCallback(() => {
    // Invalida cualquier solicitud getUserMedia en vuelo
    requestIdRef.current += 1;
    isRequestingRef.current = false;
    releaseActiveStream();
    if (isMountedRef.current) {
      setError(null);
      setStatus('idle');
    }
  }, [releaseActiveStream]);

  const pauseCamera = useCallback(() => {
    // Según el criterio de privacidad aprobado, pausar detiene inferencia y libera las pistas de video
    requestIdRef.current += 1;
    isRequestingRef.current = false;
    releaseActiveStream();
    if (isMountedRef.current) {
      setError(null);
      setStatus('paused');
    }
  }, [releaseActiveStream]);

  const startCamera = useCallback(
    async (requestedFacingMode?: CameraFacingMode): Promise<boolean> => {
      if (!isPrivacyAccepted) {
        return false;
      }

      // Evita solicitudes simultáneas duplicadas
      if (isRequestingRef.current) {
        return false;
      }

      const support = checkCameraSupport();
      if (!support.supported && support.error) {
        releaseActiveStream();
        setError(support.error);
        setStatus('error');
        return false;
      }

      const currentRequestId = requestIdRef.current + 1;
      requestIdRef.current = currentRequestId;
      isRequestingRef.current = true;

      // Libera pistas previas antes de abrir un nuevo flujo (p. ej. cambio de cámara)
      releaseActiveStream();
      setError(null);
      setStatus('requesting');

      const targetFacing: CameraFacingMode = requestedFacingMode ?? facingModeRef.current;

      try {
        const result = await requestLocalVideoStream(targetFacing);

        // Si el componente se desmontó o hubo una cancelación/nueva solicitud mientras getUserMedia resolvía
        if (!isMountedRef.current || requestIdRef.current !== currentRequestId) {
          stopMediaStream(result.stream);
          return false;
        }

        // Si el sistema o el usuario finaliza externamente la pista de video, actualizar estado limpiamente
        for (const videoTrack of result.stream.getVideoTracks()) {
          videoTrack.onended = () => {
            if (isMountedRef.current && streamRef.current === result.stream) {
              streamRef.current = null;
              setStream(null);
              setStatus('idle');
            }
          };
        }

        streamRef.current = result.stream;
        facingModeRef.current = result.facingMode;
        isRequestingRef.current = false;
        setStream(result.stream);
        setFacingMode(result.facingMode);
        setCanSwitchCamera(result.hasMultipleVideoInputs);
        setError(null);
        setStatus('active');
        return true;
      } catch (err) {
        if (!isMountedRef.current || requestIdRef.current !== currentRequestId) {
          return false;
        }
        isRequestingRef.current = false;
        const mapped = mapCameraError(err);
        releaseActiveStream();
        setError(mapped.error);
        setStatus(mapped.status);
        return false;
      }
    },
    [isPrivacyAccepted, releaseActiveStream],
  );

  const resumeCamera = useCallback(async (): Promise<boolean> => {
    return startCamera(facingModeRef.current);
  }, [startCamera]);

  const switchCamera = useCallback(async (): Promise<boolean> => {
    const nextFacing: CameraFacingMode = facingModeRef.current === 'user' ? 'environment' : 'user';
    return startCamera(nextFacing);
  }, [startCamera]);

  // Detiene automáticamente si se retira/rechaza la autorización de privacidad
  useEffect(() => {
    if (!isPrivacyAccepted && (streamRef.current !== null || isRequestingRef.current)) {
      stopCamera();
    }
  }, [isPrivacyAccepted, stopCamera]);

  // Detiene automáticamente cuando la pestaña queda oculta o el usuario abandona la página (iOS/Android)
  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return undefined;
    const handleVisibilityChange = () => {
      if (document.hidden && (streamRef.current !== null || isRequestingRef.current)) {
        stopCamera();
      }
    };
    const handlePageHide = () => {
      if (streamRef.current !== null || isRequestingRef.current) {
        stopCamera();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, [stopCamera]);

  // Limpieza garantizada al desmontar (también invalida solicitudes pendientes de getUserMedia)
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      requestIdRef.current += 1;
      isRequestingRef.current = false;
      if (streamRef.current) {
        stopMediaStream(streamRef.current);
        streamRef.current = null;
      }
    };
  }, []);

  return {
    status,
    stream,
    error,
    facingMode,
    canSwitchCamera,
    startCamera,
    pauseCamera,
    resumeCamera,
    stopCamera,
    switchCamera,
  };
}
