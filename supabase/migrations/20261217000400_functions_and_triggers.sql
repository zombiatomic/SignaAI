-- =============================================================================
-- Signa AI – Migración 0004: Funciones seguras, triggers y RPCs transaccionales
-- =============================================================================
-- Controles implementados:
--   - Compuerta Temprana 3.1 efectiva en backend (captura deshabilitada por defecto).
--   - Comprobación obligatoria de `estado_cuenta = 'activo'` en toda operación protegida.
--   - Prevención de auto-escalamiento de rol y protección transaccional sin condición
--     de carrera del último ADM01 activo.
--   - Validación de consentimientos activos y coherencia participante/sesión en muestras.
--   - Derivación en servidor de `grupo_participante` y bloqueo concurrente contra fuga
--     de datos en `dataset_muestras` (RN16).
--   - Inmutabilidad de versiones congeladas y contenido científico referenciado.
--   - Activación y rollback transaccional de modelos con verificación de dataset congelado
--     y métricas experimentales reales (RN18, RN19).
--   - Auditoría controlada por servidor en la misma transacción (sin falsificación cliente).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. FUNCIONES INTERNAS EN ESQUEMA PRIVADO (`private_signa`)
-- -----------------------------------------------------------------------------

-- Compuerta Temprana 3.1: retorna FALSE de forma incondicional en producción/piloto
-- mientras no exista autorización institucional y una migración formal de apertura.
CREATE OR REPLACE FUNCTION private_signa.is_gate31_capture_enabled()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT false;
$$;

-- Retorna el código de rol SOLO si el usuario autenticado tiene estado_cuenta = 'activo'.
-- Cuentas suspendidas o eliminadas con JWT previamente emitido retornan NULL.
CREATE OR REPLACE FUNCTION private_signa.current_active_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT r.codigo
  FROM public.perfiles_usuarios p
  INNER JOIN public.roles r ON r.id = p.rol_id
  WHERE p.id = auth.uid()
    AND p.estado_cuenta = 'activo'
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION private_signa.is_active_user()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT private_signa.current_active_role() IS NOT NULL;
$$;

CREATE OR REPLACE FUNCTION private_signa.has_active_role(p_roles TEXT[])
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT COALESCE(private_signa.current_active_role() = ANY(p_roles), false);
$$;

CREATE OR REPLACE FUNCTION private_signa.own_profile_unchanged(
  p_rol_id SMALLINT,
  p_estado_cuenta TEXT,
  p_referencia_acreditacion_esp TEXT
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.perfiles_usuarios p
    WHERE p.id = auth.uid()
      AND p.estado_cuenta = 'activo'
      AND p.rol_id = p_rol_id
      AND p.estado_cuenta = p_estado_cuenta
      AND p.referencia_acreditacion_esp IS NOT DISTINCT FROM p_referencia_acreditacion_esp
  );
$$;

CREATE OR REPLACE FUNCTION private_signa.usuario_tiene_rol_activo(
  p_usuario_id UUID,
  p_roles TEXT[]
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.perfiles_usuarios p
    INNER JOIN public.roles r ON r.id = p.rol_id
    WHERE p.id = p_usuario_id
      AND p.estado_cuenta = 'activo'
      AND r.codigo = ANY(p_roles)
  );
$$;

CREATE OR REPLACE FUNCTION private_signa.participante_tiene_consentimiento_activo(
  p_participante_id UUID,
  p_tipo TEXT
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.participantes_investigacion part
    INNER JOIN public.consentimientos_participacion cp
      ON cp.participante_id = part.id
    WHERE part.id = p_participante_id
      AND part.estado = 'activo'
      AND part.es_mayor_edad = true
      AND cp.tipo_consentimiento = p_tipo
      AND cp.otorgado = true
      AND cp.fecha_revocacion IS NULL
  );
$$;

-- Helper interno de auditoría (NO se concede EXECUTE a anon/authenticated).
-- Deriva actor_usuario_id estrictamente desde auth.uid() y rechaza PII innecesaria.
CREATE OR REPLACE FUNCTION private_signa.registrar_auditoria(
  p_accion TEXT,
  p_entidad_afectada TEXT,
  p_entidad_id TEXT,
  p_detalle_json JSONB,
  p_motivo TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_actor UUID;
  v_audit_id UUID;
  v_detalle JSONB;
  v_forbidden_keys TEXT[] := ARRAY[
    'contenido_texto',
    'mensaje',
    'email',
    'correo',
    'password',
    'contrasena',
    'cedula',
    'telefono',
    'direccion',
    'landmarks_json'
  ];
  v_key TEXT;
BEGIN
  v_actor := auth.uid();
  IF v_actor IS NULL OR NOT private_signa.has_active_role(ARRAY['ADM01']) THEN
    RAISE EXCEPTION 'AUDITORIA_NO_AUTORIZADA: Solo un ADM01 activo puede generar auditoría administrativa.'
      USING ERRCODE = '42501';
  END IF;

  IF p_motivo IS NULL OR char_length(trim(p_motivo)) < 5 THEN
    RAISE EXCEPTION 'AUDITORIA_MOTIVO_INVALIDO: Se requiere un motivo explícito (mínimo 5 caracteres).'
      USING ERRCODE = '22023';
  END IF;

  v_detalle := COALESCE(p_detalle_json, '{}'::jsonb);
  IF jsonb_typeof(v_detalle) <> 'object' THEN
    RAISE EXCEPTION 'AUDITORIA_DETALLE_INVALIDO: detalle_json debe ser un objeto JSON.'
      USING ERRCODE = '22023';
  END IF;

  FOREACH v_key IN ARRAY v_forbidden_keys LOOP
    IF v_detalle ? v_key THEN
      RAISE EXCEPTION 'AUDITORIA_PII_PROHIBIDA: Clave sensible no permitida en auditoría (%).', v_key
        USING ERRCODE = '22023';
    END IF;
  END LOOP;

  INSERT INTO public.auditoria_administrativa (
    actor_usuario_id,
    accion,
    entidad_afectada,
    entidad_id,
    detalle_json,
    motivo,
    registrado_en
  )
  VALUES (
    v_actor,
    p_accion,
    p_entidad_afectada,
    p_entidad_id,
    v_detalle,
    trim(p_motivo),
    now()
  )
  RETURNING id INTO v_audit_id;

  RETURN v_audit_id;
END;
$$;

-- Nota: los permisos acotados de todas las funciones de `private_signa` se aplican
-- al final de esta migración tras crear también las funciones trigger.

-- -----------------------------------------------------------------------------
-- 2. FUNCIONES TRIGGER DE INTEGRIDAD, SEGURIDAD Y PREVENCIÓN DE FUGA
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION private_signa.fn_set_actualizado_en()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.actualizado_en := now();
  RETURN NEW;
END;
$$;

-- Alta automática de perfil en servidor forzando siempre rol APR01 (RN10).
CREATE OR REPLACE FUNCTION private_signa.fn_handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_apr_rol_id SMALLINT;
  v_nombre TEXT;
BEGIN
  SELECT id INTO v_apr_rol_id
  FROM public.roles
  WHERE codigo = 'APR01';

  IF v_apr_rol_id IS NULL THEN
    RAISE EXCEPTION 'ROL_APR01_NO_INICIALIZADO: Falta catálogo base de roles.'
      USING ERRCODE = 'P0001';
  END IF;

  v_nombre := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'nombre_visible'), ''),
    'Aprendiz Signa AI'
  );
  v_nombre := left(v_nombre, 120);

  INSERT INTO public.perfiles_usuarios (
    id,
    rol_id,
    nombre_visible,
    estado_cuenta,
    referencia_acreditacion_esp,
    preferencias_accesibilidad
  )
  VALUES (
    NEW.id,
    v_apr_rol_id,
    v_nombre,
    'activo',
    NULL,
    '{}'::jsonb
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Guardia de perfiles (SQL-01, SQL-02, SQL-03):
--   - NO utiliza current_user (que siempre sería el propietario en SECURITY DEFINER).
--   - Diferencia sesiones API (JWT/PostgREST) de operaciones de bootstrap administrativo directo.
--   - Exige rol ADM01 activo + contexto interno controlado (nunca solo variable de sesión).
--   - Protege el último ADM01 activo con bloqueo transaccional de 64 bits (hashtextextended).
CREATE OR REPLACE FUNCTION private_signa.fn_guard_perfiles_usuarios()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_adm_rol_id SMALLINT;
  v_active_admins INTEGER;
  v_jwt_role TEXT;
  v_jwt_claims TEXT;
  v_is_api_context BOOLEAN;
  v_is_trusted_bootstrap BOOLEAN;
  v_is_authorized_admin_rpc BOOLEAN;
BEGIN
  v_jwt_role := pg_catalog.nullif(pg_catalog.current_setting('request.jwt.claim.role', true), '');
  v_jwt_claims := pg_catalog.nullif(pg_catalog.current_setting('request.jwt.claims', true), '');
  v_is_api_context := (auth.uid() IS NOT NULL) OR (v_jwt_role IS NOT NULL) OR (v_jwt_claims IS NOT NULL);
  v_is_trusted_bootstrap :=
    (NOT v_is_api_context)
    AND session_user IN ('postgres', 'supabase_admin', 'supabase_auth_admin');

  v_is_authorized_admin_rpc :=
    private_signa.has_active_role(ARRAY['ADM01'])
    AND pg_catalog.current_setting('signa.internal_rpc', true) IN ('admin_rol', 'admin_estado');

  IF TG_OP = 'UPDATE' THEN
    IF (
      NEW.rol_id IS DISTINCT FROM OLD.rol_id
      OR NEW.estado_cuenta IS DISTINCT FROM OLD.estado_cuenta
      OR NEW.referencia_acreditacion_esp IS DISTINCT FROM OLD.referencia_acreditacion_esp
      OR NEW.creado_en IS DISTINCT FROM OLD.creado_en
    ) AND NOT (v_is_trusted_bootstrap OR v_is_authorized_admin_rpc) THEN
      RAISE EXCEPTION 'ESCALAMIENTO_PROHIBIDO_RN10: Los atributos privilegiados solo pueden modificarse mediante procedimiento administrativo controlado por un ADM01 activo.'
        USING ERRCODE = '42501';
    END IF;

    SELECT id INTO v_adm_rol_id
    FROM public.roles
    WHERE codigo = 'ADM01';

    IF v_adm_rol_id IS NOT NULL
       AND OLD.rol_id = v_adm_rol_id
       AND OLD.estado_cuenta = 'activo'
       AND (NEW.rol_id <> v_adm_rol_id OR NEW.estado_cuenta <> 'activo') THEN
      -- Bloqueo transaccional determinista de 64 bits para eliminar condiciones de carrera
      PERFORM pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended('signa:admin_role_guard', 0)
      );

      SELECT count(*)
      INTO v_active_admins
      FROM (
        SELECT id
        FROM public.perfiles_usuarios
        WHERE rol_id = v_adm_rol_id
          AND estado_cuenta = 'activo'
        FOR UPDATE
      ) AS locked_admins;

      IF v_active_admins <= 1 THEN
        RAISE EXCEPTION 'ULTIMO_ADMIN_PROTEGIDO: No se puede degradar ni suspender al último administrador ADM01 activo.'
          USING ERRCODE = 'P0001';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Valida que el validador de una seña del catálogo sea un ESP01 activo.
CREATE OR REPLACE FUNCTION private_signa.fn_guard_catalogo_senas()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.validada_por IS NOT NULL THEN
    IF NOT private_signa.usuario_tiene_rol_activo(NEW.validada_por, ARRAY['ESP01']) THEN
      RAISE EXCEPTION 'VALIDADOR_NO_ESPECIALISTA_RN09: validada_por debe corresponder a un especialista ESP01 activo.'
        USING ERRCODE = '23514';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Guardia de recursos_educativos (SQL-06): impide eludir la protección de archivos
-- publicados mediante eliminación de metadatos o alteración de ruta_storage.
CREATE OR REPLACE FUNCTION private_signa.fn_guard_recursos_educativos()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.publicado = true THEN
      RAISE EXCEPTION 'RECURSO_PUBLICADO_NO_DELETE: No se puede eliminar un recurso educativo mientras permanezca publicado.'
        USING ERRCODE = '42501';
    END IF;
    RETURN OLD;
  END IF;

  IF TG_OP = 'UPDATE' AND OLD.publicado = true THEN
    IF NEW.ruta_storage IS DISTINCT FROM OLD.ruta_storage THEN
      RAISE EXCEPTION 'RECURSO_PUBLICADO_RUTA_INMUTABLE: No se permite sustituir ruta_storage en un recurso ya publicado; crea una nueva versión de recurso.'
        USING ERRCODE = '42501';
    END IF;

    IF NEW.publicado = false AND NOT private_signa.has_active_role(ARRAY['ADM01']) THEN
      RAISE EXCEPTION 'DESPUBLICACION_SOLO_ADMIN: Solo un ADM01 activo puede despublicar un recurso educativo publicado.'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Valida ejercicios: solo activos si la seña está publicada y autor es ESP01/ADM01 activo.
CREATE OR REPLACE FUNCTION private_signa.fn_guard_ejercicios_aprendizaje()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_sena_estado TEXT;
BEGIN
  IF NOT private_signa.usuario_tiene_rol_activo(NEW.creado_por, ARRAY['ESP01', 'ADM01']) THEN
    RAISE EXCEPTION 'AUTOR_EJERCICIO_INVALIDO: creado_por debe corresponder a un ESP01 o ADM01 activo.'
      USING ERRCODE = '23514';
  END IF;

  IF NEW.activo = true THEN
    SELECT estado INTO v_sena_estado
    FROM public.catalogo_senas
    WHERE id = NEW.sena_id;

    IF v_sena_estado IS DISTINCT FROM 'publicada' THEN
      RAISE EXCEPTION 'EJERCICIO_SENA_NO_PUBLICADA: No se puede activar un ejercicio sobre una seña no publicada.'
        USING ERRCODE = '23514';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Guardia Compuerta 3.1 y autor en participantes_investigacion.
CREATE OR REPLACE FUNCTION private_signa.fn_guard_participantes_investigacion()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NOT private_signa.is_gate31_capture_enabled() THEN
    RAISE EXCEPTION 'COMPUERTA_3_1_ACTIVA: El registro de participantes reales está deshabilitado hasta la autorización formal de la Compuerta Temprana 3.1.'
      USING ERRCODE = 'P0001';
  END IF;

  IF NOT private_signa.usuario_tiene_rol_activo(NEW.registrado_por, ARRAY['ESP01', 'ADM01']) THEN
    RAISE EXCEPTION 'REGISTRADOR_INVALIDO: registrado_por debe corresponder a un ESP01 o ADM01 activo.'
      USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END;
$$;

-- Guardia Compuerta 3.1 e inmutabilidad de campos base en consentimientos_participacion.
CREATE OR REPLACE FUNCTION private_signa.fn_guard_consentimientos_participacion()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NOT private_signa.is_gate31_capture_enabled() THEN
      RAISE EXCEPTION 'COMPUERTA_3_1_ACTIVA: El registro de consentimientos de investigación reales está deshabilitado por la Compuerta Temprana 3.1.'
        USING ERRCODE = 'P0001';
    END IF;

    IF NOT private_signa.usuario_tiene_rol_activo(NEW.registrado_por, ARRAY['ESP01', 'ADM01']) THEN
      RAISE EXCEPTION 'REGISTRADOR_CONSENTIMIENTO_INVALIDO: registrado_por debe corresponder a un ESP01 o ADM01 activo.'
        USING ERRCODE = '23514';
    END IF;
  ELSIF TG_OP = 'UPDATE' THEN
    IF NEW.participante_id IS DISTINCT FROM OLD.participante_id
       OR NEW.tipo_consentimiento IS DISTINCT FROM OLD.tipo_consentimiento
       OR NEW.version_documento IS DISTINCT FROM OLD.version_documento
       OR NEW.otorgado IS DISTINCT FROM OLD.otorgado
       OR NEW.fecha_otorgamiento IS DISTINCT FROM OLD.fecha_otorgamiento
       OR NEW.referencia_respaldo IS DISTINCT FROM OLD.referencia_respaldo
       OR NEW.registrado_por IS DISTINCT FROM OLD.registrado_por THEN
      RAISE EXCEPTION 'CONSENTIMIENTO_INMUTABLE: Solo se permite registrar fecha_revocacion sin alterar el registro original.'
        USING ERRCODE = '42501';
    END IF;

    IF OLD.fecha_revocacion IS NOT NULL AND NEW.fecha_revocacion IS DISTINCT FROM OLD.fecha_revocacion THEN
      RAISE EXCEPTION 'REVOCACION_INMUTABLE: Una revocación ya registrada no puede revertirse ni alterarse.'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Guardia de sesiones_captura: Compuerta 3.1 + ESP01 activo + consentimientos activos.
CREATE OR REPLACE FUNCTION private_signa.fn_guard_sesiones_captura()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NOT private_signa.is_gate31_capture_enabled() THEN
    RAISE EXCEPTION 'COMPUERTA_3_1_ACTIVA: La creación de sesiones de captura está deshabilitada por la Compuerta Temprana 3.1.'
      USING ERRCODE = 'P0001';
  END IF;

  IF NOT private_signa.usuario_tiene_rol_activo(NEW.especialista_id, ARRAY['ESP01']) THEN
    RAISE EXCEPTION 'ESPECIALISTA_INVALIDO: especialista_id debe corresponder a un usuario ESP01 activo.'
      USING ERRCODE = '23514';
  END IF;

  IF TG_OP = 'INSERT' OR (
    NEW.participante_id IS DISTINCT FROM OLD.participante_id
    OR (OLD.finalizada_en IS NOT NULL AND NEW.finalizada_en IS NULL)
  ) THEN
    IF NOT private_signa.participante_tiene_consentimiento_activo(NEW.participante_id, 'investigacion_academica')
       OR NOT private_signa.participante_tiene_consentimiento_activo(NEW.participante_id, 'captura_landmarks') THEN
      RAISE EXCEPTION 'CONSENTIMIENTO_INACTIVO_RN05: El participante debe estar activo y contar con consentimientos vigentes de investigacion_academica y captura_landmarks.'
        USING ERRCODE = 'P0001';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Guardia integral de muestras_entrenamiento (Compuerta 3.1, consentimientos, estado y congelamiento).
CREATE OR REPLACE FUNCTION private_signa.fn_guard_muestras_entrenamiento()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_in_frozen_dataset BOOLEAN;
  v_rpc_ctx TEXT;
BEGIN
  v_rpc_ctx := current_setting('signa.internal_rpc', true);

  IF TG_OP = 'INSERT' THEN
    IF NOT private_signa.is_gate31_capture_enabled() THEN
      RAISE EXCEPTION 'COMPUERTA_3_1_ACTIVA: La captura o ingesta de muestras de entrenamiento está deshabilitada por la Compuerta Temprana 3.1.'
        USING ERRCODE = 'P0001';
    END IF;

    IF NEW.estado_validacion <> 'pendiente_validacion' THEN
      RAISE EXCEPTION 'ESTADO_INICIAL_INVALIDO_RN09: Toda muestra nueva debe ingresar en estado pendiente_validacion.'
        USING ERRCODE = '23514';
    END IF;

    IF NEW.origen = 'propia' THEN
      IF NOT private_signa.participante_tiene_consentimiento_activo(NEW.participante_id, 'investigacion_academica')
         OR NOT private_signa.participante_tiene_consentimiento_activo(NEW.participante_id, 'captura_landmarks') THEN
        RAISE EXCEPTION 'CONSENTIMIENTO_INACTIVO_MUESTRA: No se permite capturar muestras sin consentimientos activos (o tras revocación).'
          USING ERRCODE = 'P0001';
      END IF;

      IF NEW.ruta_media_privada IS NOT NULL THEN
        IF NOT private_signa.participante_tiene_consentimiento_activo(NEW.participante_id, 'almacenamiento_imagen_privada') THEN
          RAISE EXCEPTION 'CONSENTIMIENTO_IMAGEN_REQUERIDO_RN08: Se requiere consentimiento activo almacenamiento_imagen_privada para asociar media privada.'
            USING ERRCODE = 'P0001';
        END IF;

        IF split_part(NEW.ruta_media_privada, '/', 1) <> NEW.participante_id::text
           OR split_part(NEW.ruta_media_privada, '/', 2) <> NEW.sesion_id::text THEN
          RAISE EXCEPTION 'RUTA_MEDIA_INCOHERENTE: ruta_media_privada debe corresponder a <participante_id>/<sesion_id>/<archivo>.'
            USING ERRCODE = '23514';
        END IF;
      END IF;
    END IF;

    RETURN NEW;
  END IF;

  -- TG_OP = 'UPDATE' (SQL-03: el contexto interno nunca basta por sí solo; revalida rol activo)
  IF NEW.estado_validacion IS DISTINCT FROM OLD.estado_validacion THEN
    IF NOT (
      (v_rpc_ctx = 'validar_muestra' AND private_signa.has_active_role(ARRAY['ESP01']))
      OR (v_rpc_ctx = 'revocar_participante' AND private_signa.has_active_role(ARRAY['ADM01']))
    ) THEN
      RAISE EXCEPTION 'VALIDACION_NO_CONTROLADA_RN09: El estado de validación solo puede cambiar mediante el procedimiento controlado con rol activo autorizado.'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM public.dataset_muestras dm
    INNER JOIN public.versiones_dataset vd ON vd.id = dm.version_dataset_id
    WHERE dm.muestra_id = OLD.id
      AND vd.estado = 'congelada'
  ) INTO v_in_frozen_dataset;

  IF v_in_frozen_dataset AND NOT (
    NEW.estado_validacion = 'revocada_eliminada'
    AND v_rpc_ctx = 'revocar_participante'
    AND private_signa.has_active_role(ARRAY['ADM01'])
  ) THEN
    RAISE EXCEPTION 'MUESTRA_EN_DATASET_CONGELADO: No se puede modificar el contenido ni metadatos científicos de una muestra referenciada por un dataset congelado.'
      USING ERRCODE = 'P0001';
  END IF;

  IF NEW.estado_validacion <> 'revocada_eliminada' AND NEW.origen = 'propia' THEN
    IF NEW.landmarks_json IS DISTINCT FROM OLD.landmarks_json
       OR NEW.ruta_media_privada IS DISTINCT FROM OLD.ruta_media_privada THEN
      IF NOT private_signa.participante_tiene_consentimiento_activo(NEW.participante_id, 'investigacion_academica')
         OR NOT private_signa.participante_tiene_consentimiento_activo(NEW.participante_id, 'captura_landmarks') THEN
        RAISE EXCEPTION 'CONSENTIMIENTO_REVOCADO_UPDATE: No se pueden modificar datos de una muestra cuyo participante revocó su consentimiento.'
          USING ERRCODE = 'P0001';
      END IF;

      IF NEW.ruta_media_privada IS NOT NULL
         AND NOT private_signa.participante_tiene_consentimiento_activo(NEW.participante_id, 'almacenamiento_imagen_privada') THEN
        RAISE EXCEPTION 'CONSENTIMIENTO_IMAGEN_REVOCADO: No se permite asociar media privada sin consentimiento activo.'
          USING ERRCODE = 'P0001';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Guardia en validaciones_muestras: solo ESP01 activo e inmutable tras registro.
CREATE OR REPLACE FUNCTION private_signa.fn_guard_validaciones_muestras()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') THEN
    RAISE EXCEPTION 'VALIDACION_INMUTABLE: Los dictámenes de especialistas no pueden modificarse ni eliminarse.'
      USING ERRCODE = '42501';
  END IF;

  IF NOT private_signa.usuario_tiene_rol_activo(NEW.especialista_id, ARRAY['ESP01']) THEN
    RAISE EXCEPTION 'ESPECIALISTA_VALIDACION_INVALIDO: especialista_id debe corresponder a un ESP01 activo.'
      USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END;
$$;

-- Guardia de versiones_dataset: solo ADM01 activo e inmutabilidad tras congelamiento.
CREATE OR REPLACE FUNCTION private_signa.fn_guard_versiones_dataset()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NOT private_signa.usuario_tiene_rol_activo(NEW.creado_por, ARRAY['ADM01']) THEN
      RAISE EXCEPTION 'AUTOR_DATASET_INVALIDO: creado_por debe corresponder a un ADM01 activo.'
        USING ERRCODE = '23514';
    END IF;
    IF NEW.estado <> 'borrador' THEN
      RAISE EXCEPTION 'DATASET_ESTADO_INICIAL: Toda nueva versión de dataset debe iniciar en estado borrador.'
        USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
  END IF;

  IF OLD.estado IN ('congelada', 'retirada') THEN
    IF NEW.version_semver IS DISTINCT FROM OLD.version_semver
       OR NEW.fuentes_incluidas IS DISTINCT FROM OLD.fuentes_incluidas
       OR NEW.total_clases IS DISTINCT FROM OLD.total_clases
       OR NEW.total_muestras IS DISTINCT FROM OLD.total_muestras
       OR NEW.total_participantes IS DISTINCT FROM OLD.total_participantes
       OR NEW.estrategia_particion IS DISTINCT FROM OLD.estrategia_particion
       OR NEW.checksum_sha256 IS DISTINCT FROM OLD.checksum_sha256
       OR NEW.congelado_en IS DISTINCT FROM OLD.congelado_en
       OR NEW.creado_por IS DISTINCT FROM OLD.creado_por THEN
      RAISE EXCEPTION 'DATASET_CONGELADO_INMUTABLE: No se pueden alterar metadatos científicos de un dataset congelado o retirado.'
        USING ERRCODE = 'P0001';
    END IF;

    IF OLD.estado = 'retirada' AND NEW.estado <> 'retirada' THEN
      RAISE EXCEPTION 'DATASET_RETIRADO_IRREVERSIBLE: Un dataset retirado no puede reactivarse.'
        USING ERRCODE = 'P0001';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Guardia anti-fuga de datos en dataset_muestras (RN16 + derivación en servidor + lock concurrente).
CREATE OR REPLACE FUNCTION private_signa.fn_guard_dataset_muestras()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_dataset_estado TEXT;
  v_muestra RECORD;
  v_codigo_seudonimo TEXT;
  v_grupo_canonico TEXT;
BEGIN
  IF TG_OP = 'DELETE' THEN
    SELECT estado INTO v_dataset_estado
    FROM public.versiones_dataset
    WHERE id = OLD.version_dataset_id
    FOR SHARE;

    IF v_dataset_estado IN ('congelada', 'retirada') THEN
      RAISE EXCEPTION 'DATASET_CONGELADO_NO_DELETE: No se pueden eliminar muestras de un dataset congelado o retirado.'
        USING ERRCODE = 'P0001';
    END IF;
    RETURN OLD;
  END IF;

  SELECT estado INTO v_dataset_estado
  FROM public.versiones_dataset
  WHERE id = NEW.version_dataset_id
  FOR SHARE;

  IF v_dataset_estado IS NULL THEN
    RAISE EXCEPTION 'DATASET_INEXISTENTE: version_dataset_id no existe.'
      USING ERRCODE = '23503';
  END IF;

  IF v_dataset_estado IN ('congelada', 'retirada') THEN
    RAISE EXCEPTION 'DATASET_CONGELADO_NO_MUTAR: No se pueden insertar ni modificar muestras en un dataset congelado o retirado.'
      USING ERRCODE = 'P0001';
  END IF;

  SELECT
    m.id,
    m.origen,
    m.participante_id,
    m.fuente_publica_ref,
    m.codigo_firmante_externo,
    m.firmante_verificado,
    m.estado_validacion
  INTO v_muestra
  FROM public.muestras_entrenamiento m
  WHERE m.id = NEW.muestra_id
  FOR SHARE;

  IF v_muestra.id IS NULL THEN
    RAISE EXCEPTION 'MUESTRA_INEXISTENTE: muestra_id no existe.'
      USING ERRCODE = '23503';
  END IF;

  IF v_muestra.estado_validacion <> 'aprobada' THEN
    RAISE EXCEPTION 'MUESTRA_NO_APROBADA_RN09: Solo muestras aprobadas por ESP01 pueden integrarse a un dataset.'
      USING ERRCODE = '23514';
  END IF;

  -- Derivación estricta del grupo de participante/firmante en servidor (ignora valores arbitrarios del cliente)
  IF v_muestra.origen = 'propia' THEN
    SELECT p.codigo_seudonimo INTO v_codigo_seudonimo
    FROM public.participantes_investigacion p
    WHERE p.id = v_muestra.participante_id;

    IF v_codigo_seudonimo IS NULL THEN
      RAISE EXCEPTION 'PARTICIPANTE_SIN_SEUDONIMO: No se pudo derivar el código seudonimizado del participante.'
        USING ERRCODE = 'P0001';
    END IF;
    v_grupo_canonico := 'PAR:' || v_codigo_seudonimo;
  ELSIF v_muestra.firmante_verificado = true THEN
    v_grupo_canonico := 'EXT:' || trim(v_muestra.fuente_publica_ref) || ':' || trim(v_muestra.codigo_firmante_externo);
  ELSE
    IF NEW.particion IN ('validation', 'test') THEN
      RAISE EXCEPTION 'FIRMANTE_NO_VERIFICADO_RN16: Muestras públicas sin firmante verificable no pueden ingresar en validation ni test.'
        USING ERRCODE = '23514';
    END IF;
    v_grupo_canonico := 'UNVERIFIED:' || trim(v_muestra.fuente_publica_ref);
  END IF;

  NEW.grupo_participante := v_grupo_canonico;

  -- Serialización transaccional de 64 bits por (version_dataset_id, grupo_participante) (SQL-02)
  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(
      'signa:dataset_muestras:' || NEW.version_dataset_id::text || ':' || v_grupo_canonico,
      0
    )
  );

  IF EXISTS (
    SELECT 1
    FROM public.dataset_muestras dm
    WHERE dm.version_dataset_id = NEW.version_dataset_id
      AND dm.grupo_participante = v_grupo_canonico
      AND dm.particion <> NEW.particion
      AND dm.muestra_id <> NEW.muestra_id
  ) THEN
    RAISE EXCEPTION 'FUGA_DATOS_RN16: El grupo de participante/firmante (%) ya está asignado a otra partición en esta versión de dataset.', v_grupo_canonico
      USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END;
$$;

-- Guardia de versiones_modelo (SQL-03 y SQL-06): controla dataset congelado, estado inicial,
-- revalida ADM01 activo en promociones/rollbacks e impide borrado o alteración de modelos publicados/archivados.
CREATE OR REPLACE FUNCTION private_signa.fn_guard_versiones_modelo()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_dataset_estado TEXT;
  v_rpc_ctx TEXT;
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'MODELO_NO_ELIMINABLE_RN18: Los registros de versiones_modelo no pueden eliminarse físicamente (usa estado obsoleto tras retiro controlado).'
      USING ERRCODE = '42501';
  END IF;

  v_rpc_ctx := pg_catalog.current_setting('signa.internal_rpc', true);

  IF TG_OP = 'INSERT' THEN
    IF NOT private_signa.usuario_tiene_rol_activo(NEW.registrado_por, ARRAY['ADM01']) THEN
      RAISE EXCEPTION 'REGISTRADOR_MODELO_INVALIDO: registrado_por debe corresponder a un ADM01 activo.'
        USING ERRCODE = '23514';
    END IF;

    IF NEW.estado <> 'candidato' THEN
      RAISE EXCEPTION 'MODELO_ESTADO_INICIAL_RN18: Todo modelo nuevo debe registrarse como candidato antes de su activación controlada.'
        USING ERRCODE = '23514';
    END IF;

    SELECT estado INTO v_dataset_estado
    FROM public.versiones_dataset
    WHERE id = NEW.version_dataset_id;

    IF v_dataset_estado IS DISTINCT FROM 'congelada' THEN
      RAISE EXCEPTION 'MODELO_DATASET_NO_CONGELADO: Solo se pueden registrar modelos entrenados sobre una versión de dataset congelada.'
        USING ERRCODE = '23514';
    END IF;

    RETURN NEW;
  END IF;

  -- TG_OP = 'UPDATE' (SQL-03: contexto interno + verificación de rol ADM01 activo)
  IF (NEW.estado = 'activo_produccion' OR OLD.estado = 'activo_produccion')
     AND NEW.estado IS DISTINCT FROM OLD.estado THEN
    IF NOT (
      v_rpc_ctx IN ('activar_modelo', 'rollback_modelo')
      AND private_signa.has_active_role(ARRAY['ADM01'])
    ) THEN
      RAISE EXCEPTION 'ACTIVACION_NO_CONTROLADA_RN18: La promoción, desactivación o rollback de modelos debe ejecutarse mediante RPC transaccional por un ADM01 activo.'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  IF OLD.estado IN ('activo_produccion', 'archivado') THEN
    IF NEW.ruta_onnx_storage IS DISTINCT FROM OLD.ruta_onnx_storage
       OR NEW.checksum_sha256 IS DISTINCT FROM OLD.checksum_sha256
       OR NEW.tamano_bytes IS DISTINCT FROM OLD.tamano_bytes
       OR NEW.manifiesto_clases_json IS DISTINCT FROM OLD.manifiesto_clases_json
       OR NEW.version_dataset_id IS DISTINCT FROM OLD.version_dataset_id
       OR NEW.algoritmo IS DISTINCT FROM OLD.algoritmo
       OR NEW.esquema_caracteristicas_version IS DISTINCT FROM OLD.esquema_caracteristicas_version THEN
      RAISE EXCEPTION 'MODELO_PUBLICADO_INMUTABLE: No se pueden sustituir artefactos ni checksum de un modelo ya publicado o archivado.'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Guardia de auditoria_administrativa: bloquea UPDATE y DELETE ordinarios.
CREATE OR REPLACE FUNCTION private_signa.fn_guard_auditoria_append_only()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  RAISE EXCEPTION 'AUDITORIA_APPEND_ONLY_RNF04: Los registros de auditoria_administrativa no admiten operaciones %.', TG_OP
    USING ERRCODE = '42501';
END;
$$;

-- Registro de triggers sobre las tablas correspondientes
DROP TRIGGER IF EXISTS trg_perfiles_set_actualizado_en ON public.perfiles_usuarios;
CREATE TRIGGER trg_perfiles_set_actualizado_en
  BEFORE UPDATE ON public.perfiles_usuarios
  FOR EACH ROW EXECUTE FUNCTION private_signa.fn_set_actualizado_en();

DROP TRIGGER IF EXISTS trg_catalogo_set_actualizado_en ON public.catalogo_senas;
CREATE TRIGGER trg_catalogo_set_actualizado_en
  BEFORE UPDATE ON public.catalogo_senas
  FOR EACH ROW EXECUTE FUNCTION private_signa.fn_set_actualizado_en();

DROP TRIGGER IF EXISTS trg_auth_users_create_profile ON auth.users;
CREATE TRIGGER trg_auth_users_create_profile
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION private_signa.fn_handle_new_auth_user();

DROP TRIGGER IF EXISTS trg_perfiles_guard_privilegios ON public.perfiles_usuarios;
CREATE TRIGGER trg_perfiles_guard_privilegios
  BEFORE UPDATE ON public.perfiles_usuarios
  FOR EACH ROW EXECUTE FUNCTION private_signa.fn_guard_perfiles_usuarios();

DROP TRIGGER IF EXISTS trg_catalogo_validar_especialista ON public.catalogo_senas;
CREATE TRIGGER trg_catalogo_validar_especialista
  BEFORE INSERT OR UPDATE ON public.catalogo_senas
  FOR EACH ROW EXECUTE FUNCTION private_signa.fn_guard_catalogo_senas();

DROP TRIGGER IF EXISTS trg_recursos_educativos_guard ON public.recursos_educativos;
CREATE TRIGGER trg_recursos_educativos_guard
  BEFORE UPDATE OR DELETE ON public.recursos_educativos
  FOR EACH ROW EXECUTE FUNCTION private_signa.fn_guard_recursos_educativos();

DROP TRIGGER IF EXISTS trg_ejercicios_validar_sena_y_autor ON public.ejercicios_aprendizaje;
CREATE TRIGGER trg_ejercicios_validar_sena_y_autor
  BEFORE INSERT OR UPDATE ON public.ejercicios_aprendizaje
  FOR EACH ROW EXECUTE FUNCTION private_signa.fn_guard_ejercicios_aprendizaje();

DROP TRIGGER IF EXISTS trg_participantes_gate31_y_autor ON public.participantes_investigacion;
CREATE TRIGGER trg_participantes_gate31_y_autor
  BEFORE INSERT OR UPDATE ON public.participantes_investigacion
  FOR EACH ROW EXECUTE FUNCTION private_signa.fn_guard_participantes_investigacion();

DROP TRIGGER IF EXISTS trg_consentimientos_part_guard ON public.consentimientos_participacion;
CREATE TRIGGER trg_consentimientos_part_guard
  BEFORE INSERT OR UPDATE ON public.consentimientos_participacion
  FOR EACH ROW EXECUTE FUNCTION private_signa.fn_guard_consentimientos_participacion();

DROP TRIGGER IF EXISTS trg_sesiones_captura_guard ON public.sesiones_captura;
CREATE TRIGGER trg_sesiones_captura_guard
  BEFORE INSERT OR UPDATE ON public.sesiones_captura
  FOR EACH ROW EXECUTE FUNCTION private_signa.fn_guard_sesiones_captura();

DROP TRIGGER IF EXISTS trg_muestras_entrenamiento_guard ON public.muestras_entrenamiento;
CREATE TRIGGER trg_muestras_entrenamiento_guard
  BEFORE INSERT OR UPDATE ON public.muestras_entrenamiento
  FOR EACH ROW EXECUTE FUNCTION private_signa.fn_guard_muestras_entrenamiento();

DROP TRIGGER IF EXISTS trg_validaciones_muestras_guard ON public.validaciones_muestras;
CREATE TRIGGER trg_validaciones_muestras_guard
  BEFORE INSERT OR UPDATE OR DELETE ON public.validaciones_muestras
  FOR EACH ROW EXECUTE FUNCTION private_signa.fn_guard_validaciones_muestras();

DROP TRIGGER IF EXISTS trg_versiones_dataset_guard ON public.versiones_dataset;
CREATE TRIGGER trg_versiones_dataset_guard
  BEFORE INSERT OR UPDATE ON public.versiones_dataset
  FOR EACH ROW EXECUTE FUNCTION private_signa.fn_guard_versiones_dataset();

DROP TRIGGER IF EXISTS trg_dataset_muestras_guard ON public.dataset_muestras;
CREATE TRIGGER trg_dataset_muestras_guard
  BEFORE INSERT OR UPDATE OR DELETE ON public.dataset_muestras
  FOR EACH ROW EXECUTE FUNCTION private_signa.fn_guard_dataset_muestras();

DROP TRIGGER IF EXISTS trg_versiones_modelo_guard ON public.versiones_modelo;
CREATE TRIGGER trg_versiones_modelo_guard
  BEFORE INSERT OR UPDATE OR DELETE ON public.versiones_modelo
  FOR EACH ROW EXECUTE FUNCTION private_signa.fn_guard_versiones_modelo();

DROP TRIGGER IF EXISTS trg_auditoria_append_only ON public.auditoria_administrativa;
CREATE TRIGGER trg_auditoria_append_only
  BEFORE UPDATE OR DELETE ON public.auditoria_administrativa
  FOR EACH ROW EXECUTE FUNCTION private_signa.fn_guard_auditoria_append_only();

-- -----------------------------------------------------------------------------
-- 3. OPERACIONES RPC TRANSACCIONALES CONTROLADAS POR SERVIDOR
-- -----------------------------------------------------------------------------

-- 3.1 Cambio de rol con auditoría atómica y protección contra auto-escalamiento
CREATE OR REPLACE FUNCTION public.admin_actualizar_rol_usuario(
  p_usuario_id UUID,
  p_nuevo_rol_codigo TEXT,
  p_motivo TEXT,
  p_referencia_acreditacion_esp TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_nuevo_rol_id SMALLINT;
  v_rol_anterior TEXT;
  v_prev_rpc_ctx TEXT;
BEGIN
  IF NOT private_signa.has_active_role(ARRAY['ADM01']) THEN
    RAISE EXCEPTION 'ACCESO_DENEGADO: Solo un ADM01 activo puede modificar roles.'
      USING ERRCODE = '42501';
  END IF;

  SELECT id INTO v_nuevo_rol_id
  FROM public.roles
  WHERE codigo = p_nuevo_rol_codigo;

  IF v_nuevo_rol_id IS NULL THEN
    RAISE EXCEPTION 'ROL_INVALIDO: El código de rol especificado no existe.'
      USING ERRCODE = '22023';
  END IF;

  -- Orden determinista de bloqueos (SQL-02): advisory lock antes de FOR UPDATE
  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('signa:admin_role_guard', 0)
  );

  SELECT r.codigo INTO v_rol_anterior
  FROM public.perfiles_usuarios p
  INNER JOIN public.roles r ON r.id = p.rol_id
  WHERE p.id = p_usuario_id
  FOR UPDATE OF p;

  IF v_rol_anterior IS NULL THEN
    RAISE EXCEPTION 'USUARIO_NO_ENCONTRADO: El perfil especificado no existe.'
      USING ERRCODE = 'P0002';
  END IF;

  v_prev_rpc_ctx := COALESCE(pg_catalog.current_setting('signa.internal_rpc', true), '');
  PERFORM pg_catalog.set_config('signa.internal_rpc', 'admin_rol', true);

  BEGIN
    UPDATE public.perfiles_usuarios
    SET
      rol_id = v_nuevo_rol_id,
      referencia_acreditacion_esp = CASE
        WHEN p_nuevo_rol_codigo = 'ESP01' THEN COALESCE(p_referencia_acreditacion_esp, referencia_acreditacion_esp)
        ELSE NULL
      END
    WHERE id = p_usuario_id;
  EXCEPTION
    WHEN others THEN
      PERFORM pg_catalog.set_config('signa.internal_rpc', v_prev_rpc_ctx, true);
      RAISE;
  END;

  PERFORM pg_catalog.set_config('signa.internal_rpc', v_prev_rpc_ctx, true);

  PERFORM private_signa.registrar_auditoria(
    'cambio_rol',
    'perfiles_usuarios',
    p_usuario_id::text,
    jsonb_build_object(
      'rol_anterior', v_rol_anterior,
      'rol_nuevo', p_nuevo_rol_codigo
    ),
    p_motivo
  );
END;
$$;

-- 3.2 Suspensión o eliminación lógica de cuenta con auditoría atómica
CREATE OR REPLACE FUNCTION public.admin_cambiar_estado_cuenta(
  p_usuario_id UUID,
  p_nuevo_estado TEXT,
  p_motivo TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_estado_anterior TEXT;
  v_prev_rpc_ctx TEXT;
BEGIN
  IF NOT private_signa.has_active_role(ARRAY['ADM01']) THEN
    RAISE EXCEPTION 'ACCESO_DENEGADO: Solo un ADM01 activo puede cambiar el estado de una cuenta.'
      USING ERRCODE = '42501';
  END IF;

  IF p_nuevo_estado NOT IN ('activo', 'suspendido', 'eliminado') THEN
    RAISE EXCEPTION 'ESTADO_CUENTA_INVALIDO: Estado no permitido.'
      USING ERRCODE = '22023';
  END IF;

  -- Orden determinista de bloqueos (SQL-02): advisory lock antes de FOR UPDATE
  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('signa:admin_role_guard', 0)
  );

  SELECT estado_cuenta INTO v_estado_anterior
  FROM public.perfiles_usuarios
  WHERE id = p_usuario_id
  FOR UPDATE;

  IF v_estado_anterior IS NULL THEN
    RAISE EXCEPTION 'USUARIO_NO_ENCONTRADO: El perfil especificado no existe.'
      USING ERRCODE = 'P0002';
  END IF;

  v_prev_rpc_ctx := COALESCE(pg_catalog.current_setting('signa.internal_rpc', true), '');
  PERFORM pg_catalog.set_config('signa.internal_rpc', 'admin_estado', true);

  BEGIN
    IF p_nuevo_estado = 'eliminado' THEN
      DELETE FROM public.historial_mensajes WHERE usuario_id = p_usuario_id;
      DELETE FROM public.resultados_ejercicios WHERE usuario_id = p_usuario_id;
      DELETE FROM public.progreso_aprendizaje WHERE usuario_id = p_usuario_id;

      UPDATE public.perfiles_usuarios
      SET
        estado_cuenta = 'eliminado',
        nombre_visible = 'Cuenta eliminada',
        referencia_acreditacion_esp = NULL,
        preferencias_accesibilidad = '{}'::jsonb
      WHERE id = p_usuario_id;
    ELSE
      UPDATE public.perfiles_usuarios
      SET estado_cuenta = p_nuevo_estado
      WHERE id = p_usuario_id;
    END IF;
  EXCEPTION
    WHEN others THEN
      PERFORM pg_catalog.set_config('signa.internal_rpc', v_prev_rpc_ctx, true);
      RAISE;
  END;

  PERFORM pg_catalog.set_config('signa.internal_rpc', v_prev_rpc_ctx, true);

  PERFORM private_signa.registrar_auditoria(
    'suspender_cuenta',
    'perfiles_usuarios',
    p_usuario_id::text,
    jsonb_build_object(
      'estado_anterior', v_estado_anterior,
      'estado_nuevo', p_nuevo_estado
    ),
    p_motivo
  );
END;
$$;

-- 3.3 Validación lingüística controlada de muestras por ESP01 (RN09)
CREATE OR REPLACE FUNCTION public.especialista_validar_muestra(
  p_muestra_id UUID,
  p_decision TEXT,
  p_sena_asignada_id UUID,
  p_motivo_rechazo TEXT DEFAULT NULL,
  p_observacion TEXT DEFAULT ''
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_especialista_id UUID;
  v_muestra RECORD;
  v_nuevo_estado TEXT;
  v_validacion_id UUID;
  v_prev_rpc_ctx TEXT;
BEGIN
  v_especialista_id := auth.uid();
  IF v_especialista_id IS NULL OR NOT private_signa.has_active_role(ARRAY['ESP01']) THEN
    RAISE EXCEPTION 'ACCESO_DENEGADO_RN09: Solo un especialista ESP01 activo puede dictaminar muestras.'
      USING ERRCODE = '42501';
  END IF;

  IF p_decision NOT IN ('aprobada', 'rechazada', 'reetiquetada', 'requiere_revision') THEN
    RAISE EXCEPTION 'DECISION_INVALIDA: Decisión de validación no permitida.'
      USING ERRCODE = '22023';
  END IF;

  SELECT id, sena_id, estado_validacion
  INTO v_muestra
  FROM public.muestras_entrenamiento
  WHERE id = p_muestra_id
  FOR UPDATE;

  IF v_muestra.id IS NULL THEN
    RAISE EXCEPTION 'MUESTRA_NO_ENCONTRADA: La muestra especificada no existe.'
      USING ERRCODE = 'P0002';
  END IF;

  IF v_muestra.estado_validacion = 'revocada_eliminada' THEN
    RAISE EXCEPTION 'MUESTRA_REVOCADA: No se puede validar una muestra revocada y eliminada.'
      USING ERRCODE = 'P0001';
  END IF;

  v_nuevo_estado := CASE
    WHEN p_decision = 'reetiquetada' THEN 'aprobada'
    ELSE p_decision
  END;

  INSERT INTO public.validaciones_muestras (
    muestra_id,
    especialista_id,
    decision,
    sena_anterior_id,
    sena_asignada_id,
    motivo_rechazo,
    observacion
  )
  VALUES (
    p_muestra_id,
    v_especialista_id,
    p_decision,
    v_muestra.sena_id,
    p_sena_asignada_id,
    p_motivo_rechazo,
    COALESCE(p_observacion, '')
  )
  RETURNING id INTO v_validacion_id;

  v_prev_rpc_ctx := COALESCE(pg_catalog.current_setting('signa.internal_rpc', true), '');
  PERFORM pg_catalog.set_config('signa.internal_rpc', 'validar_muestra', true);

  BEGIN
    UPDATE public.muestras_entrenamiento
    SET
      sena_id = p_sena_asignada_id,
      estado_validacion = v_nuevo_estado
    WHERE id = p_muestra_id;
  EXCEPTION
    WHEN others THEN
      PERFORM pg_catalog.set_config('signa.internal_rpc', v_prev_rpc_ctx, true);
      RAISE;
  END;

  PERFORM pg_catalog.set_config('signa.internal_rpc', v_prev_rpc_ctx, true);

  RETURN v_validacion_id;
END;
$$;

-- 3.4 Congelamiento atómico de versión de dataset con recálculo de totales y auditoría
CREATE OR REPLACE FUNCTION public.admin_congelar_dataset(
  p_version_dataset_id UUID,
  p_checksum_sha256 TEXT,
  p_motivo TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_dataset RECORD;
  v_total_muestras INTEGER;
  v_total_clases INTEGER;
  v_total_participantes INTEGER;
BEGIN
  IF NOT private_signa.has_active_role(ARRAY['ADM01']) THEN
    RAISE EXCEPTION 'ACCESO_DENEGADO: Solo un ADM01 activo puede congelar datasets.'
      USING ERRCODE = '42501';
  END IF;

  SELECT id, version_semver, estado
  INTO v_dataset
  FROM public.versiones_dataset
  WHERE id = p_version_dataset_id
  FOR UPDATE;

  IF v_dataset.id IS NULL THEN
    RAISE EXCEPTION 'DATASET_NO_ENCONTRADO: La versión de dataset no existe.'
      USING ERRCODE = 'P0002';
  END IF;

  IF v_dataset.estado <> 'borrador' THEN
    RAISE EXCEPTION 'DATASET_NO_BORRADOR: Solo se puede congelar una versión en estado borrador.'
      USING ERRCODE = 'P0001';
  END IF;

  SELECT
    count(*),
    count(DISTINCT m.sena_id),
    count(DISTINCT dm.grupo_participante)
  INTO v_total_muestras, v_total_clases, v_total_participantes
  FROM public.dataset_muestras dm
  INNER JOIN public.muestras_entrenamiento m ON m.id = dm.muestra_id
  WHERE dm.version_dataset_id = p_version_dataset_id
    AND m.estado_validacion = 'aprobada';

  IF v_total_muestras = 0 THEN
    RAISE EXCEPTION 'DATASET_VACIO: No se puede congelar un dataset sin muestras aprobadas.'
      USING ERRCODE = '23514';
  END IF;

  UPDATE public.versiones_dataset
  SET
    total_muestras = v_total_muestras,
    total_clases = v_total_clases,
    total_participantes = v_total_participantes,
    checksum_sha256 = p_checksum_sha256,
    estado = 'congelada',
    congelado_en = now()
  WHERE id = p_version_dataset_id;

  PERFORM private_signa.registrar_auditoria(
    'congelar_dataset',
    'versiones_dataset',
    p_version_dataset_id::text,
    jsonb_build_object(
      'version_semver', v_dataset.version_semver,
      'total_muestras', v_total_muestras,
      'total_clases', v_total_clases,
      'total_participantes', v_total_participantes,
      'checksum_sha256', p_checksum_sha256
    ),
    p_motivo
  );
END;
$$;

-- 3.5 Activación transaccional de modelo candidato (RN18, RN19)
CREATE OR REPLACE FUNCTION public.admin_activar_modelo(
  p_version_modelo_id UUID,
  p_motivo TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_modelo RECORD;
  v_dataset_estado TEXT;
  v_tiene_metricas BOOLEAN;
  v_modelo_previo_id UUID;
  v_prev_rpc_ctx TEXT;
BEGIN
  IF NOT private_signa.has_active_role(ARRAY['ADM01']) THEN
    RAISE EXCEPTION 'ACCESO_DENEGADO_RN18: Solo un ADM01 activo puede activar modelos.'
      USING ERRCODE = '42501';
  END IF;

  -- Serializa activaciones/rollbacks concurrentes con llave de 64 bits (SQL-02)
  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('signa:modelo_activo_guard', 0)
  );

  SELECT id, version_semver, version_dataset_id, estado, checksum_sha256
  INTO v_modelo
  FROM public.versiones_modelo
  WHERE id = p_version_modelo_id
  FOR UPDATE;

  IF v_modelo.id IS NULL THEN
    RAISE EXCEPTION 'MODELO_NO_ENCONTRADO: La versión de modelo no existe.'
      USING ERRCODE = 'P0002';
  END IF;

  IF v_modelo.estado <> 'candidato' THEN
    RAISE EXCEPTION 'MODELO_NO_CANDIDATO: Solo un modelo en estado candidato puede activarse (usa rollback para archivados).'
      USING ERRCODE = 'P0001';
  END IF;

  SELECT estado INTO v_dataset_estado
  FROM public.versiones_dataset
  WHERE id = v_modelo.version_dataset_id;

  IF v_dataset_estado IS DISTINCT FROM 'congelada' THEN
    RAISE EXCEPTION 'DATASET_NO_AUTORIZADO: El modelo debe referenciar un dataset en estado congelada.'
      USING ERRCODE = 'P0001';
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM public.metricas_experimentales me
    WHERE me.version_modelo_id = p_version_modelo_id
  ) INTO v_tiene_metricas;

  IF NOT v_tiene_metricas THEN
    RAISE EXCEPTION 'METRICAS_REQUERIDAS_RN18: No se puede activar un modelo sin métricas experimentales reales registradas.'
      USING ERRCODE = 'P0001';
  END IF;

  v_prev_rpc_ctx := COALESCE(pg_catalog.current_setting('signa.internal_rpc', true), '');
  PERFORM pg_catalog.set_config('signa.internal_rpc', 'activar_modelo', true);

  BEGIN
    SELECT id INTO v_modelo_previo_id
    FROM public.versiones_modelo
    WHERE estado = 'activo_produccion'
    FOR UPDATE;

    IF v_modelo_previo_id IS NOT NULL THEN
      UPDATE public.versiones_modelo
      SET estado = 'archivado'
      WHERE id = v_modelo_previo_id;
    END IF;

    UPDATE public.versiones_modelo
    SET
      estado = 'activo_produccion',
      activado_en = now()
    WHERE id = p_version_modelo_id;
  EXCEPTION
    WHEN others THEN
      PERFORM pg_catalog.set_config('signa.internal_rpc', v_prev_rpc_ctx, true);
      RAISE;
  END;

  PERFORM pg_catalog.set_config('signa.internal_rpc', v_prev_rpc_ctx, true);

  PERFORM private_signa.registrar_auditoria(
    'activar_modelo',
    'versiones_modelo',
    p_version_modelo_id::text,
    jsonb_build_object(
      'version_semver', v_modelo.version_semver,
      'checksum_sha256', v_modelo.checksum_sha256,
      'modelo_previo_id', v_modelo_previo_id
    ),
    p_motivo
  );
END;
$$;

-- 3.6 Rollback transaccional auditado hacia modelo archivado previo (RN18)
CREATE OR REPLACE FUNCTION public.admin_rollback_modelo(
  p_version_modelo_id UUID,
  p_motivo TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_modelo RECORD;
  v_dataset_estado TEXT;
  v_modelo_previo_id UUID;
  v_prev_rpc_ctx TEXT;
BEGIN
  IF NOT private_signa.has_active_role(ARRAY['ADM01']) THEN
    RAISE EXCEPTION 'ACCESO_DENEGADO_RN18: Solo un ADM01 activo puede ejecutar rollback de modelos.'
      USING ERRCODE = '42501';
  END IF;

  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('signa:modelo_activo_guard', 0)
  );

  SELECT id, version_semver, version_dataset_id, estado, checksum_sha256
  INTO v_modelo
  FROM public.versiones_modelo
  WHERE id = p_version_modelo_id
  FOR UPDATE;

  IF v_modelo.id IS NULL THEN
    RAISE EXCEPTION 'MODELO_NO_ENCONTRADO: La versión de modelo destino no existe.'
      USING ERRCODE = 'P0002';
  END IF;

  IF v_modelo.estado <> 'archivado' THEN
    RAISE EXCEPTION 'ROLLBACK_SOLO_ARCHIVADO: El rollback solo puede realizarse hacia una versión archivada.'
      USING ERRCODE = 'P0001';
  END IF;

  SELECT estado INTO v_dataset_estado
  FROM public.versiones_dataset
  WHERE id = v_modelo.version_dataset_id;

  IF v_dataset_estado IS DISTINCT FROM 'congelada' THEN
    RAISE EXCEPTION 'DATASET_RETIRADO: No se puede restaurar un modelo cuyo dataset ya fue retirado.'
      USING ERRCODE = 'P0001';
  END IF;

  v_prev_rpc_ctx := COALESCE(pg_catalog.current_setting('signa.internal_rpc', true), '');
  PERFORM pg_catalog.set_config('signa.internal_rpc', 'rollback_modelo', true);

  BEGIN
    SELECT id INTO v_modelo_previo_id
    FROM public.versiones_modelo
    WHERE estado = 'activo_produccion'
    FOR UPDATE;

    IF v_modelo_previo_id IS NOT NULL THEN
      UPDATE public.versiones_modelo
      SET estado = 'archivado'
      WHERE id = v_modelo_previo_id;
    END IF;

    UPDATE public.versiones_modelo
    SET
      estado = 'activo_produccion',
      activado_en = now()
    WHERE id = p_version_modelo_id;
  EXCEPTION
    WHEN others THEN
      PERFORM pg_catalog.set_config('signa.internal_rpc', v_prev_rpc_ctx, true);
      RAISE;
  END;

  PERFORM pg_catalog.set_config('signa.internal_rpc', v_prev_rpc_ctx, true);

  PERFORM private_signa.registrar_auditoria(
    'rollback_modelo',
    'versiones_modelo',
    p_version_modelo_id::text,
    jsonb_build_object(
      'version_semver', v_modelo.version_semver,
      'checksum_sha256', v_modelo.checksum_sha256,
      'modelo_desactivado_id', v_modelo_previo_id
    ),
    p_motivo
  );
END;
$$;

-- 3.7 Atención controlada de solicitudes ARCO+P con auditoría en la misma transacción
CREATE OR REPLACE FUNCTION public.admin_atender_solicitud_arco(
  p_solicitud_id UUID,
  p_nuevo_estado TEXT,
  p_resumen_resolucion TEXT,
  p_motivo TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_solicitud RECORD;
BEGIN
  IF NOT private_signa.has_active_role(ARRAY['ADM01']) THEN
    RAISE EXCEPTION 'ACCESO_DENEGADO: Solo un ADM01 activo puede resolver solicitudes ARCO+P.'
      USING ERRCODE = '42501';
  END IF;

  IF p_nuevo_estado NOT IN ('en_proceso', 'completada', 'rechazada_justificada') THEN
    RAISE EXCEPTION 'ESTADO_ARCO_INVALIDO: Estado de resolución no válido.'
      USING ERRCODE = '22023';
  END IF;

  SELECT id, codigo_seguimiento, tipo_derecho, estado
  INTO v_solicitud
  FROM public.solicitudes_derechos_datos
  WHERE id = p_solicitud_id
  FOR UPDATE;

  IF v_solicitud.id IS NULL THEN
    RAISE EXCEPTION 'SOLICITUD_NO_ENCONTRADA: La solicitud ARCO+P no existe.'
      USING ERRCODE = 'P0002';
  END IF;

  UPDATE public.solicitudes_derechos_datos
  SET
    estado = p_nuevo_estado,
    resumen_resolucion = p_resumen_resolucion,
    atendida_por = auth.uid(),
    resuelta_en = CASE
      WHEN p_nuevo_estado IN ('completada', 'rechazada_justificada') THEN now()
      ELSE resuelta_en
    END
  WHERE id = p_solicitud_id;

  PERFORM private_signa.registrar_auditoria(
    'atender_arco',
    'solicitudes_derechos_datos',
    p_solicitud_id::text,
    jsonb_build_object(
      'codigo_seguimiento', v_solicitud.codigo_seguimiento,
      'tipo_derecho', v_solicitud.tipo_derecho,
      'estado_anterior', v_solicitud.estado,
      'estado_nuevo', p_nuevo_estado
    ),
    p_motivo
  );
END;
$$;

-- 3.8 Revocación de consentimiento PAR01 y purga segura de muestras activas (RN20)
CREATE OR REPLACE FUNCTION public.admin_revocar_participante_muestras(
  p_participante_id UUID,
  p_motivo TEXT
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_codigo_seudonimo TEXT;
  v_purged_count INTEGER;
  v_prev_rpc_ctx TEXT;
BEGIN
  IF NOT private_signa.has_active_role(ARRAY['ADM01']) THEN
    RAISE EXCEPTION 'ACCESO_DENEGADO: Solo un ADM01 activo puede ejecutar la purga por revocación de consentimiento.'
      USING ERRCODE = '42501';
  END IF;

  SELECT codigo_seudonimo INTO v_codigo_seudonimo
  FROM public.participantes_investigacion
  WHERE id = p_participante_id
  FOR UPDATE;

  IF v_codigo_seudonimo IS NULL THEN
    RAISE EXCEPTION 'PARTICIPANTE_NO_ENCONTRADO: El participante especificado no existe.'
      USING ERRCODE = 'P0002';
  END IF;

  UPDATE public.consentimientos_participacion
  SET fecha_revocacion = now()
  WHERE participante_id = p_participante_id
    AND fecha_revocacion IS NULL;

  UPDATE public.participantes_investigacion
  SET estado = 'retirado'
  WHERE id = p_participante_id;

  v_prev_rpc_ctx := COALESCE(pg_catalog.current_setting('signa.internal_rpc', true), '');
  PERFORM pg_catalog.set_config('signa.internal_rpc', 'revocar_participante', true);

  BEGIN
    -- Purga inmediata de landmarks y referencia de media privada; el objeto en Storage
    -- debe eliminarse también del bucket muestras-privadas en la operación administrativa.
    UPDATE public.muestras_entrenamiento
    SET
      landmarks_json = NULL,
      ruta_media_privada = NULL,
      estado_validacion = 'revocada_eliminada'
    WHERE participante_id = p_participante_id
      AND estado_validacion <> 'revocada_eliminada';

    GET DIAGNOSTICS v_purged_count = ROW_COUNT;
  EXCEPTION
    WHEN others THEN
      PERFORM pg_catalog.set_config('signa.internal_rpc', v_prev_rpc_ctx, true);
      RAISE;
  END;

  PERFORM pg_catalog.set_config('signa.internal_rpc', v_prev_rpc_ctx, true);

  -- Marca como retiradas las versiones congeladas que incluían muestras del participante
  -- para impedir reutilización en futuros entrenamientos (RN20).
  UPDATE public.versiones_dataset vd
  SET estado = 'retirada'
  WHERE vd.estado = 'congelada'
    AND EXISTS (
      SELECT 1
      FROM public.dataset_muestras dm
      INNER JOIN public.muestras_entrenamiento m ON m.id = dm.muestra_id
      WHERE dm.version_dataset_id = vd.id
        AND m.participante_id = p_participante_id
    );

  PERFORM private_signa.registrar_auditoria(
    'atender_arco',
    'participantes_investigacion',
    p_participante_id::text,
    jsonb_build_object(
      'codigo_seudonimo', v_codigo_seudonimo,
      'muestras_purgadas', v_purged_count,
      'efecto_modelos_previos', 'Requiere nueva versión reentrenada conforme a RN20'
    ),
    p_motivo
  );

  RETURN v_purged_count;
END;
$$;

-- -----------------------------------------------------------------------------
-- 4. FUNCIONES DE LECTURA DE GOBERNANZA SOLO PARA ESP01 / ADM01 (SQL-04)
-- -----------------------------------------------------------------------------
-- Permiten a especialistas y administradores activos consultar columnas internas
-- (`validada_por`, `creado_por`, `registrado_por`, `hiperparametros_json`,
-- `semilla_aleatoria`) sin exponerlas jamás a `anon` ni a `APR01`.

CREATE OR REPLACE FUNCTION public.staff_listar_catalogo_senas()
RETURNS SETOF public.catalogo_senas
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT private_signa.has_active_role(ARRAY['ESP01', 'ADM01']) THEN
    RAISE EXCEPTION 'ACCESO_DENEGADO_STAFF: Solo ESP01 o ADM01 activos pueden consultar metadatos internos de catalogo_senas.'
      USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT *
  FROM public.catalogo_senas
  ORDER BY etiqueta_es ASC;
END;
$$;

CREATE OR REPLACE FUNCTION public.staff_listar_recursos_educativos()
RETURNS SETOF public.recursos_educativos
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT private_signa.has_active_role(ARRAY['ESP01', 'ADM01']) THEN
    RAISE EXCEPTION 'ACCESO_DENEGADO_STAFF: Solo ESP01 o ADM01 activos pueden consultar metadatos internos de recursos_educativos.'
      USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT *
  FROM public.recursos_educativos
  ORDER BY sena_id ASC, orden ASC;
END;
$$;

CREATE OR REPLACE FUNCTION public.staff_listar_versiones_modelo()
RETURNS SETOF public.versiones_modelo
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT private_signa.has_active_role(ARRAY['ESP01', 'ADM01']) THEN
    RAISE EXCEPTION 'ACCESO_DENEGADO_STAFF: Solo ESP01 o ADM01 activos pueden consultar metadatos internos de versiones_modelo.'
      USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT *
  FROM public.versiones_modelo
  ORDER BY creado_en DESC;
END;
$$;

-- Restricción explícita de permisos EXECUTE sobre RPCs públicos controlados
REVOKE ALL ON FUNCTION public.admin_actualizar_rol_usuario(UUID, TEXT, TEXT, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_cambiar_estado_cuenta(UUID, TEXT, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.especialista_validar_muestra(UUID, TEXT, UUID, TEXT, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_congelar_dataset(UUID, TEXT, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_activar_modelo(UUID, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_rollback_modelo(UUID, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_atender_solicitud_arco(UUID, TEXT, TEXT, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_revocar_participante_muestras(UUID, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.staff_listar_catalogo_senas() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.staff_listar_recursos_educativos() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.staff_listar_versiones_modelo() FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.admin_actualizar_rol_usuario(UUID, TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_cambiar_estado_cuenta(UUID, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.especialista_validar_muestra(UUID, TEXT, UUID, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_congelar_dataset(UUID, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_activar_modelo(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_rollback_modelo(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_atender_solicitud_arco(UUID, TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_revocar_participante_muestras(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.staff_listar_catalogo_senas() TO authenticated;
GRANT EXECUTE ON FUNCTION public.staff_listar_recursos_educativos() TO authenticated;
GRANT EXECUTE ON FUNCTION public.staff_listar_versiones_modelo() TO authenticated;

-- Revocación integral en esquema privado `private_signa` (cubre helpers y todos los triggers)
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA private_signa FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private_signa TO anon, authenticated;
GRANT EXECUTE ON FUNCTION private_signa.is_gate31_capture_enabled() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION private_signa.current_active_role() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION private_signa.is_active_user() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION private_signa.has_active_role(TEXT[]) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION private_signa.own_profile_unchanged(SMALLINT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION private_signa.usuario_tiene_rol_activo(UUID, TEXT[]) TO authenticated;
GRANT EXECUTE ON FUNCTION private_signa.participante_tiene_consentimiento_activo(UUID, TEXT) TO authenticated;
-- `private_signa.registrar_auditoria` y todas las `fn_guard_*` quedan revocadas para PUBLIC, anon y authenticated.
