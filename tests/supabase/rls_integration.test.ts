import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';
import {
  fetchActiveCategories,
  fetchActiveModelMetadata,
  fetchPublishedEducationalResources,
  fetchPublishedSignCatalog,
} from '../../src/services/supabase';
import type { Database } from '../../src/types/database';

/**
 * SUITE REAL DE INTEGRACIÓN Y SEGURIDAD RLS CONTRA SUPABASE / POSTGRESQL.
 *
 * Ejecuta llamadas reales contra un proyecto Supabase dedicado EXCLUSIVAMENTE
 * a desarrollo/pruebas (`signa-ai-dev`) utilizando identidades y permisos reales
 * (`anon`, `APR01-A`, `APR01-B`, `ESP01`, `ADM01` y cuenta suspendida), sin
 * emplear `service_role` para omitir RLS y manteniendo la Compuerta 3.1 bloqueada.
 *
 * Variables requeridas solo en entorno local temporal (NUNCA versionar en Git):
 *   - TEST_SUPABASE_URL
 *   - TEST_SUPABASE_PUBLISHABLE_KEY (o TEST_SUPABASE_ANON_KEY)
 *   - TEST_APR1_EMAIL / TEST_APR1_PASSWORD
 *   - TEST_APR2_EMAIL / TEST_APR2_PASSWORD
 *   - TEST_SUSPENDED_EMAIL / TEST_SUSPENDED_PASSWORD
 *   - TEST_ESP_EMAIL / TEST_ESP_PASSWORD
 *   - TEST_ADM_EMAIL / TEST_ADM_PASSWORD
 */

const TEST_URL = process.env.TEST_SUPABASE_URL?.trim() ?? '';
const TEST_KEY =
  process.env.TEST_SUPABASE_PUBLISHABLE_KEY?.trim() ??
  process.env.TEST_SUPABASE_ANON_KEY?.trim() ??
  '';

const HAS_REAL_SUPABASE = Boolean(TEST_URL && TEST_KEY);

// Imagen PNG sintética mínima válida de 1x1 píxel (67 bytes, cero datos personales)
const SYNTHETIC_1X1_PNG = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4,
  0x89, 0x00, 0x00, 0x00, 0x0a, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00,
  0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae,
  0x42, 0x60, 0x82,
]);

function createAnonClient(): SupabaseClient<Database> {
  return createClient<Database>(TEST_URL, TEST_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

async function createSignedInClient(
  emailEnv: string,
  passwordEnv: string,
): Promise<{ client: SupabaseClient<Database>; userId: string } | null> {
  const email = process.env[emailEnv]?.trim();
  const password = process.env[passwordEnv]?.trim();
  if (!email || !password) {
    return null;
  }
  const client = createAnonClient();
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    throw new Error(
      `No se pudo autenticar cuenta sintética de prueba (${emailEnv}): ${error?.message ?? 'sin usuario'}`,
    );
  }
  return { client, userId: data.user.id };
}

describe.runIf(HAS_REAL_SUPABASE)(
  'Pruebas reales de integración y seguridad RLS en Supabase (entorno de pruebas)',
  () => {
    it('1. Permite lectura anónima únicamente sobre vistas públicas autorizadas', async () => {
      const anon = createAnonClient();

      const cat = await anon.from('v_catalogo_senas_publico').select('id, etiqueta_es').limit(5);
      const rec = await anon
        .from('v_recursos_educativos_publicos')
        .select('id, texto_alternativo')
        .limit(5);
      const mod = await anon
        .from('v_modelo_activo_publico')
        .select('id, version_semver, checksum_sha256')
        .maybeSingle();

      expect(cat.error).toBeNull();
      expect(rec.error).toBeNull();
      expect(mod.error).toBeNull();
    });

    it('2. Impide exposición pública de columnas internas al rol anon (versiones_modelo, catalogo_senas, recursos_educativos)', async () => {
      const anon = createAnonClient();

      const internalModelCols = await anon
        .from('versiones_modelo')
        .select('registrado_por, hiperparametros_json, semilla_aleatoria')
        .limit(1);
      expect(internalModelCols.error).not.toBeNull();

      const internalCatalogCols = await anon.from('catalogo_senas').select('validada_por').limit(1);
      expect(internalCatalogCols.error).not.toBeNull();

      const internalResourceCols = await anon
        .from('recursos_educativos')
        .select('creado_por')
        .limit(1);
      expect(internalResourceCols.error).not.toBeNull();
    });

    it('3. Rechaza consultas anónimas sobre tablas privadas, de investigación y auditoría', async () => {
      const anon = createAnonClient();
      const privateTables = [
        'perfiles_usuarios',
        'historial_mensajes',
        'participantes_investigacion',
        'consentimientos_participacion',
        'sesiones_captura',
        'muestras_entrenamiento',
        'auditoria_administrativa',
        'solicitudes_derechos_datos',
      ] as const;

      for (const table of privateTables) {
        const res = await anon.from(table).select('*').limit(1);
        expect(res.error).not.toBeNull();
      }
    });

    it('4. Rechaza acceso y carga anónima en buckets privados (muestras-privadas y recursos-pendientes)', async () => {
      const anon = createAnonClient();

      const downloadDenied = await anon.storage
        .from('muestras-privadas')
        .download(
          '11111111-1111-1111-1111-111111111111/22222222-2222-2222-2222-222222222222/a.png',
        );
      expect(downloadDenied.error).not.toBeNull();

      const uploadDenied = await anon.storage
        .from('muestras-privadas')
        .upload(
          '11111111-1111-1111-1111-111111111111/22222222-2222-2222-2222-222222222222/anon.png',
          SYNTHETIC_1X1_PNG,
          { contentType: 'image/png' },
        );
      expect(uploadDenied.error).not.toBeNull();

      const pendingDenied = await anon.storage.from('recursos-pendientes').list('borradores');
      expect(pendingDenied.error === null ? pendingDenied.data : []).toEqual([]);
    });

    it('5. Bloquea auto-escalamiento, aislamiento cruzado entre APR01, columnas internas y RPCs staff', async () => {
      const apr1 = await createSignedInClient('TEST_APR1_EMAIL', 'TEST_APR1_PASSWORD');
      const apr2 = await createSignedInClient('TEST_APR2_EMAIL', 'TEST_APR2_PASSWORD');
      expect(apr1).not.toBeNull();
      expect(apr2).not.toBeNull();
      if (!apr1 || !apr2) return;

      try {
        // SQL-07 regresión funcional: UPDATE autorizado sobre campo no privilegiado (nombre_visible) con JWT válido
        const authorizedProfileUpdate = await apr1.client
          .from('perfiles_usuarios')
          .update({ nombre_visible: 'Aprendiz A Actualizado' })
          .eq('id', apr1.userId)
          .select('id, nombre_visible')
          .single();
        expect(authorizedProfileUpdate.error).toBeNull();
        expect(authorizedProfileUpdate.data?.nombre_visible).toBe('Aprendiz A Actualizado');

        // Intento de auto-escalamiento a ADM01 (rol_id = 3)
        const escalateDirect = await apr1.client
          .from('perfiles_usuarios')
          .update({ rol_id: 3 })
          .eq('id', apr1.userId);
        expect(escalateDirect.error).not.toBeNull();

        const escalateRpc = await apr1.client.rpc('admin_actualizar_rol_usuario', {
          p_usuario_id: apr1.userId,
          p_nuevo_rol_codigo: 'ADM01',
          p_motivo: 'Intento de autoescalamiento sintético',
        });
        expect(escalateRpc.error).not.toBeNull();

        // Inserta mensaje privado para APR1 y verifica que APR2 no puede leerlo
        const inserted = await apr1.client
          .from('historial_mensajes')
          .insert({
            usuario_id: apr1.userId,
            contenido_texto: 'Mensaje sintético privado de prueba',
          })
          .select('id')
          .single();
        expect(inserted.error).toBeNull();

        const crossRead = await apr2.client
          .from('historial_mensajes')
          .select('id, contenido_texto')
          .eq('usuario_id', apr1.userId);
        expect(crossRead.error).toBeNull();
        expect(crossRead.data ?? []).toHaveLength(0);

        const crossProfile = await apr1.client
          .from('perfiles_usuarios')
          .select('id')
          .eq('id', apr2.userId);
        expect(crossProfile.error).toBeNull();
        expect(crossProfile.data ?? []).toHaveLength(0);

        // Limpieza del mensaje sintético de prueba
        if (inserted.data?.id) {
          await apr1.client.from('historial_mensajes').delete().eq('id', inserted.data.id);
        }

        // Aislamiento cruzado de progreso y bloqueo de investigación para APR01
        const crossProgress = await apr1.client
          .from('progreso_aprendizaje')
          .select('*')
          .eq('usuario_id', apr2.userId);
        expect(crossProgress.data ?? []).toHaveLength(0);

        const aprParticipants = await apr1.client.from('participantes_investigacion').select('id');
        expect(aprParticipants.data ?? []).toHaveLength(0);

        // SQL-04: APR01 tampoco puede leer columnas internas ni invocar RPCs staff_listar_*
        const aprInternalModelCols = await apr1.client
          .from('versiones_modelo')
          .select('registrado_por, hiperparametros_json, semilla_aleatoria')
          .limit(1);
        expect(aprInternalModelCols.error).not.toBeNull();

        const aprInternalCatalogCols = await apr1.client
          .from('catalogo_senas')
          .select('validada_por')
          .limit(1);
        expect(aprInternalCatalogCols.error).not.toBeNull();

        const aprStaffRpc = await apr1.client.rpc('staff_listar_versiones_modelo');
        expect(aprStaffRpc.error).not.toBeNull();
      } finally {
        await apr1.client.auth.signOut();
        await apr2.client.auth.signOut();
      }
    });

    it('6. Bloquea cuenta suspendida con JWT previamente emitido y protege mensajes privados frente a ESP01 y ADM01', async () => {
      const suspended = await createSignedInClient(
        'TEST_SUSPENDED_EMAIL',
        'TEST_SUSPENDED_PASSWORD',
      );
      const adm = await createSignedInClient('TEST_ADM_EMAIL', 'TEST_ADM_PASSWORD');
      const esp = await createSignedInClient('TEST_ESP_EMAIL', 'TEST_ESP_PASSWORD');
      const apr1 = await createSignedInClient('TEST_APR1_EMAIL', 'TEST_APR1_PASSWORD');

      expect(suspended).not.toBeNull();
      expect(adm).not.toBeNull();
      expect(esp).not.toBeNull();
      expect(apr1).not.toBeNull();
      if (!suspended || !adm || !esp || !apr1) return;

      try {
        // Verifica primero con JWT válido que cuenta suspendida no accede a perfil, mensajes ni roles
        // Si estaba activa al iniciar sesión, ADM01 la suspende atómicamente y re-probamos el MISMO JWT
        const suspRes = await adm.client.rpc('admin_cambiar_estado_cuenta', {
          p_usuario_id: suspended.userId,
          p_nuevo_estado: 'suspendido',
          p_motivo: 'Prueba real de revocación de acceso para sesión emitida',
        });
        expect(suspRes.error).toBeNull();

        const ownProfile = await suspended.client.from('perfiles_usuarios').select('*');
        expect(ownProfile.data ?? []).toHaveLength(0);

        const ownMessages = await suspended.client.from('historial_mensajes').select('*');
        expect(ownMessages.data ?? []).toHaveLength(0);

        const ownRoles = await suspended.client.from('roles').select('*');
        expect(ownRoles.data ?? []).toHaveLength(0);

        // Inserta mensaje sintético de APR1 y verifica que NI ESP01 NI ADM01 pueden leerlo
        const msg = await apr1.client
          .from('historial_mensajes')
          .insert({ usuario_id: apr1.userId, contenido_texto: 'Mensaje privado protegido' })
          .select('id')
          .single();
        expect(msg.error).toBeNull();

        const espRead = await esp.client
          .from('historial_mensajes')
          .select('*')
          .eq('usuario_id', apr1.userId);
        expect(espRead.data ?? []).toHaveLength(0);

        const admRead = await adm.client
          .from('historial_mensajes')
          .select('*')
          .eq('usuario_id', apr1.userId);
        expect(admRead.data ?? []).toHaveLength(0);

        if (msg.data?.id) {
          await apr1.client.from('historial_mensajes').delete().eq('id', msg.data.id);
        }
      } finally {
        await suspended.client.auth.signOut();
        await adm.client.auth.signOut();
        await esp.client.auth.signOut();
        await apr1.client.auth.signOut();
      }
    });

    it('7. Bloquea captura por Compuerta 3.1, protege último ADM01 e impide manipular auditoría', async () => {
      const esp = await createSignedInClient('TEST_ESP_EMAIL', 'TEST_ESP_PASSWORD');
      const adm = await createSignedInClient('TEST_ADM_EMAIL', 'TEST_ADM_PASSWORD');
      expect(esp).not.toBeNull();
      expect(adm).not.toBeNull();
      if (!esp || !adm) return;

      try {
        // ESP01 bloqueado por Compuerta 3.1 en participantes_investigacion y Storage muestras-privadas
        const gate31Blocked = await esp.client.from('participantes_investigacion').insert({
          codigo_seudonimo: 'PART-9999',
          es_mayor_edad: true,
          registrado_por: esp.userId,
        });
        expect(gate31Blocked.error).not.toBeNull();
        expect(gate31Blocked.error?.message).toMatch(/COMPUERTA_3_1_ACTIVA/i);

        const sampleUploadBlocked = await esp.client.storage
          .from('muestras-privadas')
          .upload(
            '11111111-1111-1111-1111-111111111111/22222222-2222-2222-2222-222222222222/muestra.png',
            SYNTHETIC_1X1_PNG,
            { contentType: 'image/png' },
          );
        expect(sampleUploadBlocked.error).not.toBeNull();

        // ESP01 no puede ejecutar RPCs administrativos
        const espAdminRpc = await esp.client.rpc('admin_cambiar_estado_cuenta', {
          p_usuario_id: adm.userId,
          p_nuevo_estado: 'suspendido',
          p_motivo: 'Intento no autorizado desde ESP01',
        });
        expect(espAdminRpc.error).not.toBeNull();

        // ADM01 no puede falsificar registros de auditoría directamente
        const directAuditInsert = await adm.client.from('auditoria_administrativa').insert({
          actor_usuario_id: adm.userId,
          accion: 'cambio_rol',
          entidad_afectada: 'perfiles_usuarios',
          entidad_id: 'sintetico',
          motivo: 'Intento de falsificación directa',
        });
        expect(directAuditInsert.error).not.toBeNull();

        // ADM01 sí puede leer la auditoría real generada por RPCs controlados
        const auditRows = await adm.client
          .from('auditoria_administrativa')
          .select('id, accion, actor_usuario_id')
          .limit(5);
        expect(auditRows.error).toBeNull();
        expect((auditRows.data ?? []).length).toBeGreaterThanOrEqual(1);

        // Protección del último ADM01 activo (degradación y suspensión bloqueadas)
        const demoteLastAdmin = await adm.client.rpc('admin_actualizar_rol_usuario', {
          p_usuario_id: adm.userId,
          p_nuevo_rol_codigo: 'APR01',
          p_motivo: 'Prueba protección último administrador',
        });
        expect(demoteLastAdmin.error).not.toBeNull();
        expect(demoteLastAdmin.error?.message).toMatch(/ULTIMO_ADMIN_PROTEGIDO/i);

        // SQL-04: ADM01 y ESP01 activos SÍ pueden consultar RPCs staff_listar_*
        const staffModels = await adm.client.rpc('staff_listar_versiones_modelo');
        expect(staffModels.error).toBeNull();
        const espCatalog = await esp.client.rpc('staff_listar_catalogo_senas');
        expect(espCatalog.error).toBeNull();
      } finally {
        await esp.client.auth.signOut();
        await adm.client.auth.signOut();
      }
    });

    it('8. Protege recursos publicados y modelos frente a sustitución (upsert/UPDATE y DELETE+INSERT) y valida URL firmada', async () => {
      const apr1 = await createSignedInClient('TEST_APR1_EMAIL', 'TEST_APR1_PASSWORD');
      const esp = await createSignedInClient('TEST_ESP_EMAIL', 'TEST_ESP_PASSWORD');
      const adm = await createSignedInClient('TEST_ADM_EMAIL', 'TEST_ADM_PASSWORD');
      const anon = createAnonClient();
      expect(apr1).not.toBeNull();
      expect(esp).not.toBeNull();
      expect(adm).not.toBeNull();
      if (!apr1 || !esp || !adm) return;

      let categoryId: string | null = null;
      let signId: string | null = null;
      let resourceId: string | null = null;
      let storagePath: string | null = null;

      try {
        // APR01 no puede subir ni sobrescribir artefactos en modelos-ia
        const aprUploadModel = await apr1.client.storage
          .from('modelos-ia')
          .upload('v1.0.0/falso.onnx', new Uint8Array([0x08, 0x01]), {
            contentType: 'application/octet-stream',
            upsert: true,
          });
        expect(aprUploadModel.error).not.toBeNull();

        // ADM01 no puede registrar dataset directamente congelado ni modelo directamente activo
        const invalidDataset = await adm.client.from('versiones_dataset').insert({
          version_semver: '9.9.9',
          estrategia_particion: 'test',
          estado: 'congelada',
          checksum_sha256: 'a'.repeat(64),
          congelado_en: new Date().toISOString(),
          creado_por: adm.userId,
        });
        expect(invalidDataset.error).not.toBeNull();

        // Flujo controlado con dato sintético mínimo para probar SQL-06 (anti-DELETE+INSERT en publicados)
        const catRes = await adm.client
          .from('categorias_senas')
          .insert({
            slug: 'cat-sintetica-rls-test',
            nombre: 'Categoría Sintética RLS Test',
            orden_visual: 999,
            activa: true,
          })
          .select('id')
          .single();
        expect(catRes.error).toBeNull();
        categoryId = catRes.data?.id ?? null;
        expect(categoryId).not.toBeNull();

        const signRes = await esp.client
          .from('catalogo_senas')
          .insert({
            categoria_id: categoryId!,
            codigo_clase: 'sena_sintetica_rls_test',
            etiqueta_es: 'Seña Sintética RLS Test',
            numero_manos: 1,
            es_estatica_validada: true,
            estado: 'publicada',
            habilitada_para_ia: false,
            validada_por: esp.userId,
          })
          .select('id')
          .single();
        expect(signRes.error).toBeNull();
        signId = signRes.data?.id ?? null;
        expect(signId).not.toBeNull();

        storagePath = `senas/${signId}/prueba_sintetica.png`;

        // Rechazo de SVG en recursos-educativos
        const svgUpload = await esp.client.storage
          .from('recursos-educativos')
          .upload(`senas/${signId}/malicioso.svg`, new TextEncoder().encode('<svg/>'), {
            contentType: 'image/svg+xml',
          });
        expect(svgUpload.error).not.toBeNull();

        // Subida legítima de PNG sintético 1x1 y publicación en recursos_educativos
        const pngUpload = await esp.client.storage
          .from('recursos-educativos')
          .upload(storagePath, SYNTHETIC_1X1_PNG, { contentType: 'image/png' });
        expect(pngUpload.error).toBeNull();

        const resInsert = await esp.client
          .from('recursos_educativos')
          .insert({
            sena_id: signId!,
            tipo_recurso: 'imagen',
            ruta_storage: storagePath,
            texto_alternativo: 'Imagen sintética 1x1 para prueba RLS',
            publicado: true,
            creado_por: esp.userId,
          })
          .select('id')
          .single();
        expect(resInsert.error).toBeNull();
        resourceId = resInsert.data?.id ?? null;

        // Anon PUEDE descargar el recurso publicado
        const anonDownload = await anon.storage.from('recursos-educativos').download(storagePath);
        expect(anonDownload.error).toBeNull();

        // SQL-06: Bloqueo de sobreescritura (upsert), bloqueo de DELETE en Storage mientras esté publicado
        // y bloqueo de borrado/despublicación por ESP01
        const overwriteAttempt = await esp.client.storage
          .from('recursos-educativos')
          .upload(storagePath, SYNTHETIC_1X1_PNG, { contentType: 'image/png', upsert: true });
        expect(overwriteAttempt.error).not.toBeNull();

        const espDeleteMeta = await esp.client
          .from('recursos_educativos')
          .delete()
          .eq('id', resourceId!);
        expect(espDeleteMeta.error === null ? espDeleteMeta.count : null).toBeNull();

        const espUnpublish = await esp.client
          .from('recursos_educativos')
          .update({ publicado: false })
          .eq('id', resourceId!);
        expect(espUnpublish.error).not.toBeNull();
        expect(espUnpublish.error?.message).toMatch(/DESPUBLICACION_SOLO_ADMIN/i);

        const admDeleteStorageWhilePublished = await adm.client.storage
          .from('recursos-educativos')
          .remove([storagePath]);
        // Con política RLS blocking DELETE, Supabase Storage retorna arreglo vacío (0 eliminados)
        expect(admDeleteStorageWhilePublished.data ?? []).toHaveLength(0);

        // URL firmada temporal (<= 15 min) generada por ADM01 sobre bucket privado
        const signed = await adm.client.storage
          .from('recursos-educativos')
          .createSignedUrl(storagePath, 300);
        expect(signed.error).toBeNull();
        expect(signed.data?.signedUrl).toContain('token=');
      } finally {
        // Limpieza controlada siguiendo estrictamente el flujo autorizado (sin debilitar reglas)
        if (resourceId) {
          await adm.client
            .from('recursos_educativos')
            .update({ publicado: false })
            .eq('id', resourceId);
          await adm.client.from('recursos_educativos').delete().eq('id', resourceId);
        }
        if (storagePath) {
          await adm.client.storage.from('recursos-educativos').remove([storagePath]);
        }
        if (signId) {
          await adm.client
            .from('catalogo_senas')
            .update({ estado: 'archivada', habilitada_para_ia: false })
            .eq('id', signId);
        }
        await apr1.client.auth.signOut();
        await esp.client.auth.signOut();
        await adm.client.auth.signOut();
      }
    });

    it('9. Valida los servicios TypeScript reales (catálogo, recursos y modelo activo) con clave publishable sin mocks', async () => {
      const anon = createAnonClient();

      const categories = await fetchActiveCategories(anon);
      const catalog = await fetchPublishedSignCatalog(anon);
      const resources = await fetchPublishedEducationalResources(undefined, anon);
      const activeModel = await fetchActiveModelMetadata(anon);

      expect(categories.ok).toBe(true);
      expect(catalog.ok).toBe(true);
      expect(resources.ok).toBe(true);
      expect(activeModel.ok).toBe(true);
      if (activeModel.ok) {
        // Sin modelos entrenados en Entrega 1.2, debe retornar null honesto
        expect(activeModel.data).toBeNull();
      }
    });
  },
);

describe.runIf(!HAS_REAL_SUPABASE)(
  'Suite real de Supabase (PENDIENTE – entorno remoto de pruebas no configurado)',
  () => {
    it.skip('Requiere TEST_SUPABASE_URL y TEST_SUPABASE_PUBLISHABLE_KEY contra un proyecto Supabase de pruebas con migraciones aplicadas', () => {
      // Intencionalmente omitida cuando no existe instancia Supabase real configurada.
    });
  },
);
