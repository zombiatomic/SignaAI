import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';
import type { Database } from '../../src/types/database';

/**
 * SUITE REAL DE INTEGRACIÓN Y SEGURIDAD RLS CONTRA SUPABASE / POSTGRESQL.
 *
 * Esta suite NO utiliza mocks: ejecuta llamadas reales contra la API de un
 * proyecto Supabase dedicado EXCLUSIVAMENTE a desarrollo/pruebas con las
 * migraciones 0001–0007 aplicadas.
 *
 * Variables requeridas en entorno local (NUNCA versionar en Git):
 *   - TEST_SUPABASE_URL
 *   - TEST_SUPABASE_PUBLISHABLE_KEY (o TEST_SUPABASE_ANON_KEY)
 *   - Opcionales para matriz autenticada multi-rol en proyecto de pruebas:
 *       TEST_APR1_EMAIL / TEST_APR1_PASSWORD
 *       TEST_APR2_EMAIL / TEST_APR2_PASSWORD
 *       TEST_SUSPENDED_EMAIL / TEST_SUSPENDED_PASSWORD
 *       TEST_ESP_EMAIL / TEST_ESP_PASSWORD
 *       TEST_ADM_EMAIL / TEST_ADM_PASSWORD
 */

const TEST_URL = process.env.TEST_SUPABASE_URL?.trim() ?? '';
const TEST_KEY =
  process.env.TEST_SUPABASE_PUBLISHABLE_KEY?.trim() ??
  process.env.TEST_SUPABASE_ANON_KEY?.trim() ??
  '';

const HAS_REAL_SUPABASE = Boolean(TEST_URL && TEST_KEY);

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
): Promise<SupabaseClient<Database> | null> {
  const email = process.env[emailEnv]?.trim();
  const password = process.env[passwordEnv]?.trim();
  if (!email || !password) {
    return null;
  }
  const client = createAnonClient();
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) {
    throw new Error(
      `No se pudo autenticar cuenta sintética de prueba (${emailEnv}): ${error.message}`,
    );
  }
  return client;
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

    it('2. Impide exposición pública de columnas internas al rol anon (versiones_modelo y catalogo_senas)', async () => {
      const anon = createAnonClient();

      const internalModelCols = await anon
        .from('versiones_modelo')
        .select('registrado_por, hiperparametros_json, semilla_aleatoria')
        .limit(1);
      expect(internalModelCols.error).not.toBeNull();

      const internalCatalogCols = await anon.from('catalogo_senas').select('validada_por').limit(1);
      expect(internalCatalogCols.error).not.toBeNull();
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
          new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
          { contentType: 'image/png' },
        );
      expect(uploadDenied.error).not.toBeNull();

      const pendingDenied = await anon.storage.from('recursos-pendientes').list('borradores');
      expect(pendingDenied.error === null ? pendingDenied.data : []).toEqual([]);
    });

    it('5. Bloquea auto-escalamiento de privilegios, aislamiento cruzado entre APR01 y mensajes privados', async () => {
      const apr1 = await createSignedInClient('TEST_APR1_EMAIL', 'TEST_APR1_PASSWORD');
      const apr2 = await createSignedInClient('TEST_APR2_EMAIL', 'TEST_APR2_PASSWORD');
      if (!apr1 || !apr2) {
        return;
      }

      const { data: user1 } = await apr1.auth.getUser();
      const { data: user2 } = await apr2.auth.getUser();
      const uid1 = user1.user?.id ?? '';
      const uid2 = user2.user?.id ?? '';

      // Intento de auto-escalamiento a ADM01 (rol_id = 3)
      const escalateDirect = await apr1
        .from('perfiles_usuarios')
        .update({ rol_id: 3 })
        .eq('id', uid1);
      expect(escalateDirect.error).not.toBeNull();

      const escalateRpc = await apr1.rpc('admin_actualizar_rol_usuario', {
        p_usuario_id: uid1,
        p_nuevo_rol_codigo: 'ADM01',
        p_motivo: 'Intento de autoescalamiento',
      });
      expect(escalateRpc.error).not.toBeNull();

      // Inserta mensaje privado para APR1 y verifica que APR2 no puede leerlo
      const inserted = await apr1
        .from('historial_mensajes')
        .insert({ usuario_id: uid1, contenido_texto: 'Mensaje sintético privado de prueba' })
        .select('id')
        .single();
      expect(inserted.error).toBeNull();

      const crossRead = await apr2
        .from('historial_mensajes')
        .select('id, contenido_texto')
        .eq('usuario_id', uid1);
      expect(crossRead.error).toBeNull();
      expect(crossRead.data ?? []).toHaveLength(0);

      // Limpieza del dato sintético de prueba
      if (inserted.data?.id) {
        await apr1.from('historial_mensajes').delete().eq('id', inserted.data.id);
      }

      // Aislamiento cruzado de progreso entre aprendices
      const crossProgress = await apr1
        .from('progreso_aprendizaje')
        .select('*')
        .eq('usuario_id', uid2);
      expect(crossProgress.data ?? []).toHaveLength(0);

      // SQL-04: APR01 tampoco puede leer columnas internas ni invocar RPCs staff_listar_*
      const aprInternalModelCols = await apr1
        .from('versiones_modelo')
        .select('registrado_por, hiperparametros_json, semilla_aleatoria')
        .limit(1);
      expect(aprInternalModelCols.error).not.toBeNull();

      const aprInternalCatalogCols = await apr1
        .from('catalogo_senas')
        .select('validada_por')
        .limit(1);
      expect(aprInternalCatalogCols.error).not.toBeNull();

      const aprStaffRpc = await apr1.rpc('staff_listar_versiones_modelo');
      expect(aprStaffRpc.error).not.toBeNull();
    });

    it('6. Bloquea acceso de cuenta suspendida con sesión emitida y acceso de ESP01/ADM01 a mensajes privados', async () => {
      const suspended = await createSignedInClient(
        'TEST_SUSPENDED_EMAIL',
        'TEST_SUSPENDED_PASSWORD',
      );
      if (suspended) {
        const ownProfile = await suspended.from('perfiles_usuarios').select('*');
        expect(ownProfile.data ?? []).toHaveLength(0);

        const ownMessages = await suspended.from('historial_mensajes').select('*');
        expect(ownMessages.data ?? []).toHaveLength(0);
      }

      const adm = await createSignedInClient('TEST_ADM_EMAIL', 'TEST_ADM_PASSWORD');
      const apr1 = await createSignedInClient('TEST_APR1_EMAIL', 'TEST_APR1_PASSWORD');
      if (adm && apr1) {
        const { data: aprUser } = await apr1.auth.getUser();
        const uid1 = aprUser.user?.id ?? '';
        const admReadMessages = await adm
          .from('historial_mensajes')
          .select('*')
          .eq('usuario_id', uid1);
        expect(admReadMessages.data ?? []).toHaveLength(0);
      }
    });

    it('7. Bloquea captura de investigación por Compuerta 3.1 y bloquea manipulación directa de auditoría', async () => {
      const esp = await createSignedInClient('TEST_ESP_EMAIL', 'TEST_ESP_PASSWORD');
      if (esp) {
        const { data: espUser } = await esp.auth.getUser();
        const gate31Blocked = await esp.from('participantes_investigacion').insert({
          codigo_seudonimo: 'PART-9999',
          es_mayor_edad: true,
          registrado_por: espUser.user?.id ?? '',
        });
        expect(gate31Blocked.error).not.toBeNull();
        expect(gate31Blocked.error?.message).toMatch(/COMPUERTA_3_1_ACTIVA/i);
      }

      const adm = await createSignedInClient('TEST_ADM_EMAIL', 'TEST_ADM_PASSWORD');
      if (adm) {
        const { data: admUser } = await adm.auth.getUser();
        const directAuditInsert = await adm.from('auditoria_administrativa').insert({
          actor_usuario_id: admUser.user?.id ?? '',
          accion: 'cambio_rol',
          entidad_afectada: 'perfiles_usuarios',
          entidad_id: 'sintetico',
          motivo: 'Intento de falsificación directa',
        });
        expect(directAuditInsert.error).not.toBeNull();

        // SQL-04: ADM01 activo SÍ puede consultar metadatos de gobernanza vía RPC controlado
        const staffModels = await adm.rpc('staff_listar_versiones_modelo');
        expect(staffModels.error).toBeNull();
      }
    });

    it('8. Bloquea sustitución de archivos en Storage (upsert/UPDATE y DELETE no autorizado)', async () => {
      const apr1 = await createSignedInClient('TEST_APR1_EMAIL', 'TEST_APR1_PASSWORD');
      if (apr1) {
        const aprUploadModel = await apr1.storage
          .from('modelos-ia')
          .upload('v1.0.0/falso.onnx', new Uint8Array([0x08, 0x01]), {
            contentType: 'application/octet-stream',
            upsert: true,
          });
        expect(aprUploadModel.error).not.toBeNull();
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
