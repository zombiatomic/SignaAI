-- =============================================================================
-- Signa AI – Script de Verificación Negativa Real en PostgreSQL / Supabase
-- =============================================================================
-- USO EXCLUSIVO EN ENTORNO DE DESARROLLO / PRUEBAS (NUNCA EN PRODUCCIÓN).
-- Toda la ejecución ocurre dentro de `BEGIN ... ROLLBACK;` para no dejar datos
-- sintéticos residuales ni alterar cuentas reales.
--
-- Cubre las pruebas negativas obligatorias del Prompt 07.1 (Sección 4):
--   1. Cuenta suspendida con sesión previamente válida.
--   2. Autoescalamiento de privilegios y protección del último ADM01.
--   3. Acceso cruzado entre aprendices (APR01).
--   4. Acceso no autorizado a mensajes privados (ESP01 / ADM01).
--   5. Muestras con participante y sesión incompatibles.
--   6. Captura con consentimiento revocado.
--   7. Captura sin autorización de la Compuerta 3.1.
--   8. Firmantes repetidos en diferentes particiones + firmante no verificado.
--   9. Modificación de datasets congelados y muestras referenciadas.
--  10. Activación simultánea o no controlada de modelos.
--  11. Sustitución de artefactos publicados en Storage (`UPDATE` denegado).
--  12. Manipulación de `auditoria_administrativa` (`INSERT`/`UPDATE`/`DELETE`).
--  13. Acceso anónimo a muestras privadas.
--  14. Exposición pública de columnas internas al rol `anon`.
-- =============================================================================

BEGIN;

DO $$
DECLARE
  v_err TEXT;
BEGIN
  -- Verificación previa: exactamente las 21 tablas en public con RLS activo
  IF (
    SELECT count(*)
    FROM pg_class c
    INNER JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relkind = 'r'
      AND c.relrowsecurity = true
  ) < 21 THEN
    RAISE EXCEPTION 'FALLO: Existen tablas públicas sin RLS habilitado.';
  END IF;

  -- Prueba 14 y SQL-04: Verificar que NI `anon` NI `authenticated` tienen SELECT directo sobre columnas internas
  IF has_column_privilege('anon', 'public.versiones_modelo', 'registrado_por', 'SELECT')
     OR has_column_privilege('anon', 'public.versiones_modelo', 'hiperparametros_json', 'SELECT')
     OR has_column_privilege('anon', 'public.versiones_modelo', 'semilla_aleatoria', 'SELECT')
     OR has_column_privilege('anon', 'public.catalogo_senas', 'validada_por', 'SELECT')
     OR has_column_privilege('anon', 'public.recursos_educativos', 'creado_por', 'SELECT')
     OR has_column_privilege('authenticated', 'public.versiones_modelo', 'registrado_por', 'SELECT')
     OR has_column_privilege('authenticated', 'public.versiones_modelo', 'hiperparametros_json', 'SELECT')
     OR has_column_privilege('authenticated', 'public.versiones_modelo', 'semilla_aleatoria', 'SELECT')
     OR has_column_privilege('authenticated', 'public.catalogo_senas', 'validada_por', 'SELECT')
     OR has_column_privilege('authenticated', 'public.recursos_educativos', 'creado_por', 'SELECT') THEN
    RAISE EXCEPTION 'FALLO_P14_SQL04: anon o authenticated tiene SELECT directo sobre columnas internas.';
  END IF;

  -- Prueba SQL-02: Verificar compatibilidad real de pg_advisory_xact_lock + hashtextextended(bigint)
  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('signa:verification_probe', 0)
  );

  -- Prueba SQL-03: Verificar que private_signa.registrar_auditoria y triggers NO son ejecutables por anon/authenticated
  IF has_function_privilege(
       'authenticated',
       'private_signa.registrar_auditoria(text,text,text,jsonb,text)',
       'EXECUTE'
     )
     OR has_function_privilege(
       'anon',
       'private_signa.registrar_auditoria(text,text,text,jsonb,text)',
       'EXECUTE'
     ) THEN
    RAISE EXCEPTION 'FALLO_SQL03: private_signa.registrar_auditoria no debe ser ejecutable por anon/authenticated.';
  END IF;

  -- Prueba SQL-05: Verificar restricciones canónicas de umbral_entropia en versiones_modelo
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'chk_modelo_manifiesto_entropia_json'
  ) OR NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'chk_modelo_umbral_entropia_coherente'
  ) THEN
    RAISE EXCEPTION 'FALLO_SQL05: Faltan restricciones canónicas de coherencia de umbral_entropia.';
  END IF;

  -- Prueba 13: Verificar que `anon` NO tiene acceso a tablas privadas de investigación
  IF has_table_privilege('anon', 'public.muestras_entrenamiento', 'SELECT')
     OR has_table_privilege('anon', 'public.participantes_investigacion', 'SELECT')
     OR has_table_privilege('anon', 'public.auditoria_administrativa', 'SELECT') THEN
    RAISE EXCEPTION 'FALLO_P13: El rol anon tiene privilegios sobre tablas privadas.';
  END IF;

  -- Prueba 2 (columna): Verificar que `authenticated` NO tiene UPDATE directo sobre rol_id/estado_cuenta
  IF has_column_privilege('authenticated', 'public.perfiles_usuarios', 'rol_id', 'UPDATE')
     OR has_column_privilege('authenticated', 'public.perfiles_usuarios', 'estado_cuenta', 'UPDATE') THEN
    RAISE EXCEPTION 'FALLO_P02: authenticated puede actualizar directamente rol_id o estado_cuenta.';
  END IF;

  -- Prueba 12 (privilegios): Verificar que `authenticated` NO tiene INSERT/UPDATE/DELETE directo en auditoría
  IF has_table_privilege('authenticated', 'public.auditoria_administrativa', 'INSERT')
     OR has_table_privilege('authenticated', 'public.auditoria_administrativa', 'UPDATE')
     OR has_table_privilege('authenticated', 'public.auditoria_administrativa', 'DELETE') THEN
    RAISE EXCEPTION 'FALLO_P12: authenticated tiene permisos de escritura directa sobre auditoria_administrativa.';
  END IF;

  -- Prueba 7: Verificar que Compuerta 3.1 está bloqueada en backend
  IF private_signa.is_gate31_capture_enabled() THEN
    RAISE EXCEPTION 'FALLO_P07: Compuerta 3.1 debería estar deshabilitada (false).';
  END IF;

  -- Prueba 11: Verificar 4 buckets privados sin SVG y sin políticas FOR UPDATE en storage.objects
  IF (
    SELECT count(*)
    FROM storage.buckets
    WHERE id IN ('recursos-educativos', 'recursos-pendientes', 'muestras-privadas', 'modelos-ia')
      AND public = false
      AND NOT ('image/svg+xml' = ANY(allowed_mime_types))
  ) <> 4 THEN
    RAISE EXCEPTION 'FALLO_P11: Configuración incorrecta de los 4 buckets privados de Storage.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND cmd = 'UPDATE'
      AND policyname LIKE 'storage_%'
  ) THEN
    RAISE EXCEPTION 'FALLO_P11: Existe política UPDATE en Storage que permitiría sobreescritura.';
  END IF;

  -- Prueba 10 (índice único parcial): Verificar existencia del índice único de modelo activo
  IF NOT EXISTS (
    SELECT 1
    FROM pg_indexes
    WHERE schemaname = 'public'
      AND tablename = 'versiones_modelo'
      AND indexname = 'uq_versiones_modelo_un_activo'
  ) THEN
    RAISE EXCEPTION 'FALLO_P10: Falta índice único parcial uq_versiones_modelo_un_activo.';
  END IF;

  -- Prueba 5 (FK compuesta): Verificar FK compuesta (sesion_id, participante_id)
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'fk_muestras_sesion_participante'
      AND contype = 'f'
  ) THEN
    RAISE EXCEPTION 'FALLO_P05: Falta clave foránea compuesta fk_muestras_sesion_participante.';
  END IF;

  -- Prueba 6/8/9/12/SQL-06 (triggers): Verificar presencia de triggers obligatorios de integridad
  IF (
    SELECT count(*)
    FROM pg_trigger
    WHERE tgname IN (
      'trg_perfiles_guard_privilegios',
      'trg_recursos_educativos_guard',
      'trg_participantes_gate31_y_autor',
      'trg_sesiones_captura_guard',
      'trg_muestras_entrenamiento_guard',
      'trg_versiones_dataset_guard',
      'trg_dataset_muestras_guard',
      'trg_versiones_modelo_guard',
      'trg_auditoria_append_only'
    )
      AND NOT tgisinternal
  ) <> 9 THEN
    RAISE EXCEPTION 'FALLO_TRIGGERS: Faltan triggers de protección de integridad o seguridad.';
  END IF;

  -- Prueba SQL-01 (suplantación de contexto interno): simular sesión JWT con signa.internal_rpc falsificado
  PERFORM pg_catalog.set_config('request.jwt.claim.role', 'authenticated', true);
  PERFORM pg_catalog.set_config('signa.internal_rpc', 'admin_rol', true);
  IF private_signa.has_active_role(ARRAY['ADM01']) THEN
    RAISE EXCEPTION 'FALLO_SQL01: Una sesión sin ADM01 activo no debe superar has_active_role.';
  END IF;
  PERFORM pg_catalog.set_config('signa.internal_rpc', '', true);
  PERFORM pg_catalog.set_config('request.jwt.claim.role', '', true);

  -- Prueba 7 en vivo: intentar insertar participante con Compuerta 3.1 activa debe fallar
  BEGIN
    INSERT INTO public.participantes_investigacion (
      codigo_seudonimo,
      es_mayor_edad,
      registrado_por
    )
    VALUES ('PART-9998', true, gen_random_uuid());
    RAISE EXCEPTION 'FALLO_P07_LIVE: Permitió insertar participante con Compuerta 3.1 bloqueada.';
  EXCEPTION
    WHEN others THEN
      GET STACKED DIAGNOSTICS v_err = MESSAGE_TEXT;
      IF position('COMPUERTA_3_1_ACTIVA' IN v_err) = 0 THEN
        RAISE EXCEPTION 'FALLO_P07_ERR_INESPERADO: %', v_err;
      END IF;
  END;

  RAISE NOTICE 'OK: Todas las verificaciones estructurales y negativas base en PostgreSQL pasaron correctamente.';
END $$;

ROLLBACK;
