import type { PublicActiveModelRecord, PublicModelManifest } from '../../types/database';
import { getSupabaseClient, getSupabaseStatus, type SignaSupabaseClient } from './client';
import { createNotConfiguredError, mapBackendError, type BackendServiceResult } from './errors';

/**
 * Obtiene los metadatos públicos del único modelo con estado `activo_produccion`
 * mediante la vista `v_modelo_activo_publico` (excluye columnas internas como
 * `registrado_por`, `hiperparametros_json` y `semilla_aleatoria`).
 *
 * Retorna `data: null` de forma honesta si aún no existe un modelo aprobado y activo.
 */
export async function fetchActiveModelMetadata(
  clientOverride?: SignaSupabaseClient | null,
): Promise<BackendServiceResult<PublicActiveModelRecord | null>> {
  const client = clientOverride !== undefined ? clientOverride : getSupabaseClient();
  if (!client) {
    return { ok: false, error: createNotConfiguredError(getSupabaseStatus().issues) };
  }

  try {
    const { data, error } = await client
      .from('v_modelo_activo_publico')
      .select(
        'id, version_semver, algoritmo, esquema_caracteristicas_version, umbral_confianza, umbral_margen, ruta_onnx_storage, manifiesto_clases_json, tamano_bytes, checksum_sha256, activado_en',
      )
      .maybeSingle();

    if (error) {
      return { ok: false, error: mapBackendError(error) };
    }

    return { ok: true, data: data ?? null };
  } catch (err) {
    return { ok: false, error: mapBackendError(err) };
  }
}

/**
 * Extrae el umbral de entropía calibrado (`umbral_entropia`) desde la fuente
 * canónica `manifiesto_clases_json`, validando rango numérico [0, 10] coherente
 * con `chk_modelo_manifiesto_entropia_json` en PostgreSQL.
 */
export function extractEntropyThreshold(manifest: PublicModelManifest | null): number | null {
  if (!manifest || typeof manifest.umbral_entropia !== 'number') {
    return null;
  }
  return Number.isFinite(manifest.umbral_entropia) &&
    manifest.umbral_entropia >= 0 &&
    manifest.umbral_entropia <= 10
    ? manifest.umbral_entropia
    : null;
}
