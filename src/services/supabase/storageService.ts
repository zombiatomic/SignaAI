import type { StorageBucketName } from '../../types/database';
import { getSupabaseClient, getSupabaseStatus, type SignaSupabaseClient } from './client';
import {
  createNotConfiguredError,
  createValidationError,
  mapBackendError,
  type BackendServiceResult,
} from './errors';

export interface BucketPolicyRule {
  readonly maxBytes: number;
  readonly allowedMimeTypes: readonly string[];
  readonly pathPattern: RegExp;
  readonly maxSignedUrlSeconds: number;
}

/**
 * Reglas locales espejo de la migración 0006 para validación preventiva antes de
 * invocar Storage. La autoridad definitiva reside siempre en las políticas RLS
 * de Supabase Storage en servidor.
 *
 * Nota de seguridad: NO se admite SVG subido por usuarios (solo PNG, JPEG, WebP).
 */
export const STORAGE_BUCKET_RULES: Readonly<Record<StorageBucketName, BucketPolicyRule>> = {
  'recursos-educativos': {
    maxBytes: 2 * 1024 * 1024,
    allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
    pathPattern:
      /^senas\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[A-Za-z0-9._-]+\.(png|jpe?g|webp)$/i,
    maxSignedUrlSeconds: 900,
  },
  'recursos-pendientes': {
    maxBytes: 2 * 1024 * 1024,
    allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
    pathPattern:
      /^borradores\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[A-Za-z0-9._-]+\.(png|jpe?g|webp)$/i,
    maxSignedUrlSeconds: 600,
  },
  'muestras-privadas': {
    maxBytes: 5 * 1024 * 1024,
    allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
    pathPattern:
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[A-Za-z0-9._-]+\.(png|jpe?g|webp)$/i,
    maxSignedUrlSeconds: 900, // Máximo 15 minutos conforme a RNF03
  },
  'modelos-ia': {
    maxBytes: 5 * 1024 * 1024,
    allowedMimeTypes: ['application/octet-stream', 'application/json'],
    pathPattern: /^v[0-9]+\.[0-9]+\.[0-9]+\/[A-Za-z0-9._-]+\.(onnx|json)$/i,
    maxSignedUrlSeconds: 300,
  },
};

export function isSafeStoragePath(bucket: StorageBucketName, objectPath: string): boolean {
  const trimmed = objectPath.trim();
  if (!trimmed || trimmed.includes('..') || trimmed.startsWith('/') || trimmed.includes('\\')) {
    return false;
  }
  return STORAGE_BUCKET_RULES[bucket].pathPattern.test(trimmed);
}

/**
 * Verifica los bytes mágicos (firma binaria) de imágenes PNG, JPEG y WebP.
 * El tipo MIME declarado por el cliente NO garantiza la seguridad del archivo.
 */
export function hasValidImageMagicBytes(bytes: Uint8Array, declaredMime: string): boolean {
  if (declaredMime === 'image/png') {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  if (declaredMime === 'image/jpeg') {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  if (declaredMime === 'image/webp') {
    return (
      bytes.length >= 12 &&
      bytes[0] === 0x52 && // R
      bytes[1] === 0x49 && // I
      bytes[2] === 0x46 && // F
      bytes[3] === 0x46 && // F
      bytes[8] === 0x57 && // W
      bytes[9] === 0x45 && // E
      bytes[10] === 0x42 && // B
      bytes[11] === 0x50 // P
    );
  }

  return false;
}

/**
 * Valida preventivamente archivo, tamaño, MIME y firma binaria antes de futuras cargas.
 */
export function validateStorageUploadCandidate(
  bucket: StorageBucketName,
  objectPath: string,
  mimeType: string,
  sizeBytes: number,
  headerBytes?: Uint8Array,
): BackendServiceResult<true> {
  if (!isSafeStoragePath(bucket, objectPath)) {
    return {
      ok: false,
      error: createValidationError(
        'La ruta de almacenamiento no cumple el formato seguro requerido para este bucket.',
      ),
    };
  }

  const rule = STORAGE_BUCKET_RULES[bucket];
  if (sizeBytes <= 0 || sizeBytes > rule.maxBytes) {
    return {
      ok: false,
      error: createValidationError(
        `El tamaño del archivo excede el límite permitido (${Math.round(rule.maxBytes / (1024 * 1024))} MB).`,
      ),
    };
  }

  if (!rule.allowedMimeTypes.includes(mimeType)) {
    return {
      ok: false,
      error: createValidationError(
        'El tipo de archivo declarado no está autorizado para este bucket.',
      ),
    };
  }

  if (mimeType.startsWith('image/') && headerBytes) {
    if (!hasValidImageMagicBytes(headerBytes, mimeType)) {
      return {
        ok: false,
        error: createValidationError(
          'La firma binaria del archivo no coincide con una imagen PNG, JPEG o WebP válida.',
        ),
      };
    }
  }

  return { ok: true, data: true };
}

/**
 * Solicita una URL firmada temporal de vida acotada (máximo 15 minutos en buckets
 * privados). Nota: una URL firmada es un permiso temporal acotado, NO una
 * autorización permanente ni sustituye la verificación RLS en el servidor.
 */
export async function createTemporarySignedUrl(
  bucket: StorageBucketName,
  objectPath: string,
  expiresInSeconds = 300,
  clientOverride?: SignaSupabaseClient | null,
): Promise<
  BackendServiceResult<{ readonly signedUrl: string; readonly expiresInSeconds: number }>
> {
  if (!isSafeStoragePath(bucket, objectPath)) {
    return {
      ok: false,
      error: createValidationError('Ruta de objeto de almacenamiento no válida.'),
    };
  }

  const maxSeconds = STORAGE_BUCKET_RULES[bucket].maxSignedUrlSeconds;
  if (
    !Number.isInteger(expiresInSeconds) ||
    expiresInSeconds < 30 ||
    expiresInSeconds > maxSeconds
  ) {
    return {
      ok: false,
      error: createValidationError(
        `La vigencia de la URL firmada debe estar entre 30 y ${maxSeconds} segundos.`,
      ),
    };
  }

  const client = clientOverride !== undefined ? clientOverride : getSupabaseClient();
  if (!client) {
    return { ok: false, error: createNotConfiguredError(getSupabaseStatus().issues) };
  }

  try {
    const { data, error } = await client.storage
      .from(bucket)
      .createSignedUrl(objectPath, expiresInSeconds);

    if (error || !data?.signedUrl) {
      return { ok: false, error: mapBackendError(error) };
    }

    return {
      ok: true,
      data: {
        signedUrl: data.signedUrl,
        expiresInSeconds,
      },
    };
  } catch (err) {
    return { ok: false, error: mapBackendError(err) };
  }
}

/**
 * Descarga un objeto autorizado de Storage respetando las políticas RLS del servidor.
 */
export async function downloadAuthorizedStorageObject(
  bucket: StorageBucketName,
  objectPath: string,
  clientOverride?: SignaSupabaseClient | null,
): Promise<BackendServiceResult<Blob>> {
  if (!isSafeStoragePath(bucket, objectPath)) {
    return {
      ok: false,
      error: createValidationError('Ruta de objeto de almacenamiento no válida.'),
    };
  }

  const client = clientOverride !== undefined ? clientOverride : getSupabaseClient();
  if (!client) {
    return { ok: false, error: createNotConfiguredError(getSupabaseStatus().issues) };
  }

  try {
    const { data, error } = await client.storage.from(bucket).download(objectPath);
    if (error || !data) {
      return { ok: false, error: mapBackendError(error) };
    }

    return { ok: true, data };
  } catch (err) {
    return { ok: false, error: mapBackendError(err) };
  }
}
