import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resolveSupabaseConfig } from '@/config/supabaseConfig';
import {
  createTemporarySignedUrl,
  downloadAuthorizedStorageObject,
  extractEntropyThreshold,
  fetchActiveCategories,
  fetchActiveModelMetadata,
  fetchPublishedEducationalResources,
  fetchPublishedSignCatalog,
  getSupabaseClient,
  hasValidImageMagicBytes,
  isSafeStoragePath,
  mapBackendError,
  resetSupabaseClientCache,
  validateStorageUploadCandidate,
  type SignaSupabaseClient,
} from '@/services/supabase';

/**
 * PRUEBAS UNITARIAS CON MOCKS AISLADOS (NO SUSTITUYEN VALIDACIÓN REAL EN SUPABASE).
 * Verifica la configuración segura del cliente, el rechazo de secretos, la
 * degradación limpia sin backend y los contratos de servicios TypeScript.
 */

function createFakeJwt(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.firma_sintetica_pruebas`;
}

describe('Configuración segura de Supabase (sin secretos en frontend)', () => {
  beforeEach(() => {
    resetSupabaseClientCache();
  });

  it('reporta estado no configurado sin lanzar excepciones cuando faltan variables', () => {
    const state = resolveSupabaseConfig({});

    expect(state.isConfigured).toBe(false);
    expect(state.url).toBeNull();
    expect(state.publicKey).toBeNull();
    expect(state.keySource).toBe('none');
    expect(state.issues.length).toBeGreaterThanOrEqual(2);
    expect(getSupabaseClient({})).toBeNull();
  });

  it('acepta URL HTTPS y clave publishable moderna o alternativa anon compatible', () => {
    const publishable = resolveSupabaseConfig({
      VITE_SUPABASE_URL: 'https://demo-dev.supabase.co/',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_demo_public_key',
    });

    expect(publishable.isConfigured).toBe(true);
    expect(publishable.url).toBe('https://demo-dev.supabase.co');
    expect(publishable.keySource).toBe('publishable');

    const anonFallback = resolveSupabaseConfig({
      VITE_SUPABASE_URL: 'http://127.0.0.1:54321',
      VITE_SUPABASE_ANON_KEY: createFakeJwt({ role: 'anon', iss: 'supabase' }),
    });

    expect(anonFallback.isConfigured).toBe(true);
    expect(anonFallback.keySource).toBe('anon');
  });

  it('rechaza claves service_role, sb_secret_ y cadenas de conexión PostgreSQL en frontend', () => {
    const serviceRoleJwt = createFakeJwt({ role: 'service_role', iss: 'supabase' });
    const rejectedJwt = resolveSupabaseConfig({
      VITE_SUPABASE_URL: 'https://demo-dev.supabase.co',
      VITE_SUPABASE_ANON_KEY: serviceRoleJwt,
    });
    expect(rejectedJwt.isConfigured).toBe(false);
    expect(rejectedJwt.issues.some((issue) => /service_role/i.test(issue))).toBe(true);

    const rejectedSecret = resolveSupabaseConfig({
      VITE_SUPABASE_URL: 'https://demo-dev.supabase.co',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_prohibido_en_frontend',
    });
    expect(rejectedSecret.isConfigured).toBe(false);

    const rejectedPgUrl = resolveSupabaseConfig({
      VITE_SUPABASE_URL: 'http://inseguro.example.com',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'postgresql://user:pass@host/db',
    });
    expect(rejectedPgUrl.isConfigured).toBe(false);
  });
});

describe('Servicios backend modulares con degradación segura y mocks aislados', () => {
  it('retorna NOT_CONFIGURED sin simular éxitos cuando Supabase no está configurado', async () => {
    const categories = await fetchActiveCategories(null);
    const catalog = await fetchPublishedSignCatalog(null);
    const resources = await fetchPublishedEducationalResources(undefined, null);
    const model = await fetchActiveModelMetadata(null);
    const signedUrl = await createTemporarySignedUrl(
      'muestras-privadas',
      '11111111-1111-1111-1111-111111111111/22222222-2222-2222-2222-222222222222/muestra.png',
      300,
      null,
    );
    const download = await downloadAuthorizedStorageObject(
      'modelos-ia',
      'v1.0.0/signa_model.onnx',
      null,
    );

    expect(categories.ok).toBe(false);
    expect(catalog.ok).toBe(false);
    expect(resources.ok).toBe(false);
    expect(model.ok).toBe(false);
    expect(signedUrl.ok).toBe(false);
    expect(download.ok).toBe(false);

    if (!categories.ok) expect(categories.error.code).toBe('NOT_CONFIGURED');
    if (!catalog.ok) expect(catalog.error.code).toBe('NOT_CONFIGURED');
    if (!resources.ok) expect(resources.error.code).toBe('NOT_CONFIGURED');
    if (!model.ok) expect(model.error.code).toBe('NOT_CONFIGURED');
    if (!signedUrl.ok) expect(signedUrl.error.code).toBe('NOT_CONFIGURED');
    if (!download.ok) expect(download.error.code).toBe('NOT_CONFIGURED');
  });

  it('consulta vistas públicas autorizadas y devuelve null honesto si no existe modelo activo (mock)', async () => {
    const orderMock = vi.fn().mockResolvedValue({ data: [], error: null });
    const maybeSingleMock = vi.fn().mockResolvedValue({ data: null, error: null });
    const selectMock = vi.fn().mockReturnValue({
      order: orderMock,
      maybeSingle: maybeSingleMock,
    });
    const fromMock = vi.fn().mockReturnValue({ select: selectMock });
    const mockClient = { from: fromMock } as unknown as SignaSupabaseClient;

    const catalogResult = await fetchPublishedSignCatalog(mockClient);
    expect(catalogResult).toEqual({ ok: true, data: [] });
    expect(fromMock).toHaveBeenCalledWith('v_catalogo_senas_publico');

    const modelResult = await fetchActiveModelMetadata(mockClient);
    expect(modelResult).toEqual({ ok: true, data: null });
    expect(fromMock).toHaveBeenCalledWith('v_modelo_activo_publico');
  });

  it('valida UUID al filtrar recursos educativos y mapea errores de Compuerta 3.1 y permisos', async () => {
    const invalidId = await fetchPublishedEducationalResources('no-es-uuid', null);
    expect(invalidId.ok).toBe(false);
    if (!invalidId.ok) {
      expect(invalidId.error.code).toBe('VALIDATION');
    }

    expect(mapBackendError({ message: 'COMPUERTA_3_1_ACTIVA: captura deshabilitada' }).code).toBe(
      'GATE_3_1_LOCKED',
    );
    expect(mapBackendError({ code: '42501', message: 'permission denied' }).code).toBe('FORBIDDEN');
    expect(mapBackendError({ status: 401 }).code).toBe('UNAUTHORIZED');
    expect(mapBackendError({ code: '23514' }).code).toBe('VALIDATION');
    expect(mapBackendError({ message: 'TypeError: Failed to fetch' }).code).toBe('NETWORK');
  });

  it('extrae umbral_entropia del manifiesto canónico solo dentro del rango válido [0, 10]', () => {
    expect(extractEntropyThreshold({ umbral_entropia: 0 })).toBe(0);
    expect(extractEntropyThreshold({ umbral_entropia: 0.72 })).toBe(0.72);
    expect(extractEntropyThreshold({ umbral_entropia: 10 })).toBe(10);
    expect(extractEntropyThreshold({ umbral_entropia: -0.1 })).toBeNull();
    expect(extractEntropyThreshold({ umbral_entropia: 10.5 })).toBeNull();
    expect(extractEntropyThreshold({ umbral_entropia: Number.NaN })).toBeNull();
    expect(extractEntropyThreshold(null)).toBeNull();
  });
});

describe('Validaciones preventivas de Storage (rutas, MIME sin SVG y firma binaria)', () => {
  const validSignUuid = '11111111-1111-1111-1111-111111111111';
  const validSessionUuid = '22222222-2222-2222-2222-222222222222';

  it('rechaza path traversal, rutas fuera de convención y SVG subidos por usuarios', () => {
    expect(isSafeStoragePath('recursos-educativos', `senas/${validSignUuid}/../otro.png`)).toBe(
      false,
    );
    expect(isSafeStoragePath('recursos-educativos', `senas/${validSignUuid}/ilustracion.svg`)).toBe(
      false,
    );
    expect(isSafeStoragePath('recursos-educativos', `senas/${validSignUuid}/ficha.webp`)).toBe(
      true,
    );
    expect(
      isSafeStoragePath('muestras-privadas', `${validSignUuid}/${validSessionUuid}/captura_01.jpg`),
    ).toBe(true);
    expect(isSafeStoragePath('modelos-ia', 'v1.0.0/signa_model.onnx')).toBe(true);

    const svgAttempt = validateStorageUploadCandidate(
      'recursos-pendientes',
      `borradores/${validSignUuid}/icono.svg`,
      'image/svg+xml',
      1024,
    );
    expect(svgAttempt.ok).toBe(false);
  });

  it('valida magic bytes de PNG/JPEG/WebP y rechaza archivos con MIME falsificado', () => {
    const validPng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
    const validJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
    const validWebp = new Uint8Array([
      0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
    ]);
    const spoofedHtml = new TextEncoder().encode('<script>alert(1)</script>');

    expect(hasValidImageMagicBytes(validPng, 'image/png')).toBe(true);
    expect(hasValidImageMagicBytes(validJpeg, 'image/jpeg')).toBe(true);
    expect(hasValidImageMagicBytes(validWebp, 'image/webp')).toBe(true);
    expect(hasValidImageMagicBytes(spoofedHtml, 'image/png')).toBe(false);

    const rejectedSpoof = validateStorageUploadCandidate(
      'recursos-pendientes',
      `borradores/${validSignUuid}/falsa.png`,
      'image/png',
      512,
      spoofedHtml,
    );
    expect(rejectedSpoof.ok).toBe(false);

    const validCandidate = validateStorageUploadCandidate(
      'recursos-pendientes',
      `borradores/${validSignUuid}/valida.png`,
      'image/png',
      512,
      validPng,
    );
    expect(validCandidate.ok).toBe(true);
  });

  it('rechaza URLs firmadas con vigencia superior a 15 minutos en muestras privadas', async () => {
    const result = await createTemporarySignedUrl(
      'muestras-privadas',
      `${validSignUuid}/${validSessionUuid}/captura.png`,
      1200,
      null,
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('VALIDATION');
    }
  });
});
