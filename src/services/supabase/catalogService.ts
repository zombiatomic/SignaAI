import type {
  PublicCategoryRecord,
  PublicEducationalResourceRecord,
  PublicSignCatalogRecord,
} from '../../types/database';
import { getSupabaseClient, getSupabaseStatus, type SignaSupabaseClient } from './client';
import {
  createNotConfiguredError,
  createValidationError,
  mapBackendError,
  type BackendServiceResult,
} from './errors';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Consulta categorías educativas activas de LSEC.
 * Retorna un error explícito `NOT_CONFIGURED` si Supabase no está configurado.
 */
export async function fetchActiveCategories(
  clientOverride?: SignaSupabaseClient | null,
): Promise<BackendServiceResult<readonly PublicCategoryRecord[]>> {
  const client = clientOverride !== undefined ? clientOverride : getSupabaseClient();
  if (!client) {
    return { ok: false, error: createNotConfiguredError(getSupabaseStatus().issues) };
  }

  try {
    const { data, error } = await client
      .from('categorias_senas')
      .select('id, slug, nombre, descripcion, orden_visual, activa')
      .eq('activa', true)
      .order('orden_visual', { ascending: true });

    if (error) {
      return { ok: false, error: mapBackendError(error) };
    }

    return { ok: true, data: data ?? [] };
  } catch (err) {
    return { ok: false, error: mapBackendError(err) };
  }
}

/**
 * Consulta únicamente señas LSEC publicadas y validadas mediante la vista pública
 * `v_catalogo_senas_publico` (sin exponer columnas internas como `validada_por`).
 */
export async function fetchPublishedSignCatalog(
  clientOverride?: SignaSupabaseClient | null,
): Promise<BackendServiceResult<readonly PublicSignCatalogRecord[]>> {
  const client = clientOverride !== undefined ? clientOverride : getSupabaseClient();
  if (!client) {
    return { ok: false, error: createNotConfiguredError(getSupabaseStatus().issues) };
  }

  try {
    const { data, error } = await client
      .from('v_catalogo_senas_publico')
      .select(
        'id, categoria_id, categoria_slug, categoria_nombre, codigo_clase, etiqueta_es, descripcion_postura, numero_manos, es_estatica_validada, referencia_lsec, habilitada_para_ia',
      )
      .order('etiqueta_es', { ascending: true });

    if (error) {
      return { ok: false, error: mapBackendError(error) };
    }

    return { ok: true, data: data ?? [] };
  } catch (err) {
    return { ok: false, error: mapBackendError(err) };
  }
}

/**
 * Consulta únicamente recursos educativos publicados vinculados a señas publicadas
 * mediante la vista `v_recursos_educativos_publicos` (sin exponer `creado_por`).
 */
export async function fetchPublishedEducationalResources(
  senaId?: string,
  clientOverride?: SignaSupabaseClient | null,
): Promise<BackendServiceResult<readonly PublicEducationalResourceRecord[]>> {
  if (senaId !== undefined && !UUID_REGEX.test(senaId)) {
    return {
      ok: false,
      error: createValidationError('El identificador de seña proporcionado no es válido.'),
    };
  }

  const client = clientOverride !== undefined ? clientOverride : getSupabaseClient();
  if (!client) {
    return { ok: false, error: createNotConfiguredError(getSupabaseStatus().issues) };
  }

  try {
    let query = client
      .from('v_recursos_educativos_publicos')
      .select(
        'id, sena_id, tipo_recurso, ruta_storage, texto_alternativo, creditos_licencia, orden',
      )
      .order('orden', { ascending: true });

    if (senaId) {
      query = query.eq('sena_id', senaId);
    }

    const { data, error } = await query;

    if (error) {
      return { ok: false, error: mapBackendError(error) };
    }

    return { ok: true, data: data ?? [] };
  } catch (err) {
    return { ok: false, error: mapBackendError(err) };
  }
}
