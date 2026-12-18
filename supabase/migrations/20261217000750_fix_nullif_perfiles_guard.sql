-- =============================================================================
-- Signa AI – Migración correctiva forward-only 000750 (Hallazgo SQL-07)
-- =============================================================================
-- Defecto corregido:
--   PostgreSQL ERROR 42883: function pg_catalog.nullif(text, unknown) does not exist
--   en `private_signa.fn_guard_perfiles_usuarios()` (migración original 0004).
--   `NULLIF` es una expresión reservada de SQL y no una función invocable en `pg_catalog`.
--
-- Alcance estricto:
--   - Reemplaza exclusivamente `pg_catalog.nullif(...)` por `NULLIF(...)` en las
--     dos lecturas de contexto JWT.
--   - Preserva íntegramente firma, retorno, SECURITY DEFINER, SET search_path = '',
--     validación de ADM01 activo, bloqueo de 64 bits del último ADM01 y privilegios.
--   - No modifica ninguna de las 7 migraciones históricas ni crea columnas de IA (0008).
-- =============================================================================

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
  v_jwt_role := NULLIF(pg_catalog.current_setting('request.jwt.claim.role', true), '');
  v_jwt_claims := NULLIF(pg_catalog.current_setting('request.jwt.claims', true), '');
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

REVOKE ALL ON FUNCTION private_signa.fn_guard_perfiles_usuarios() FROM PUBLIC, anon, authenticated;
