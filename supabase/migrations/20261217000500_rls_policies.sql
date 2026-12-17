-- =============================================================================
-- Signa AI – Migración 0005: Privilegios SQL, vistas públicas y Row Level Security
-- =============================================================================
-- Principios aplicados (RNF01, RN03, RN04, RN09, RN10, Ajuste 2.B, 2.F, 2.H):
--   1. RLS habilitado en las 21 tablas expuestas en `public`.
--   2. Denegación por defecto: solo operaciones explícitamente autorizadas.
--   3. Cero políticas permisivas `USING (true)` en información privada.
--   4. Verificación obligatoria de cuenta activa (`estado_cuenta = 'activo'`) en
--      todas las operaciones privadas y administrativas.
--   5. Separación entre control de filas (RLS) y control de columnas (GRANT
--      SELECT por columna + vistas `security_invoker = true`) para no exponer
--      columnas internas (`validada_por`, `creado_por`, `registrado_por`,
--      `hiperparametros_json`, `semilla_aleatoria`) al rol `anon`.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. HABILITACIÓN OBLIGATORIA DE RLS EN LAS 21 ENTIDADES
-- -----------------------------------------------------------------------------

ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.perfiles_usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consentimientos_privacidad ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categorias_senas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catalogo_senas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recursos_educativos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ejercicios_aprendizaje ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resultados_ejercicios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progreso_aprendizaje ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.historial_mensajes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participantes_investigacion ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consentimientos_participacion ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sesiones_captura ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.muestras_entrenamiento ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.validaciones_muestras ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.versiones_dataset ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dataset_muestras ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.versiones_modelo ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.metricas_experimentales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auditoria_administrativa ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.solicitudes_derechos_datos ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 2. PRIVILEGIOS SQL DE MÍNIMO PRIVILEGIO (SEPARACIÓN FILAS VS. COLUMNAS)
-- -----------------------------------------------------------------------------

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC, anon, authenticated;

-- 2.1 Rol `anon` (USU01): únicamente columnas públicas necesarias de 4 tablas
GRANT SELECT (id, slug, nombre, descripcion, orden_visual, activa)
  ON public.categorias_senas TO anon;

GRANT SELECT (
  id,
  categoria_id,
  codigo_clase,
  etiqueta_es,
  descripcion_postura,
  numero_manos,
  es_estatica_validada,
  referencia_lsec,
  habilitada_para_ia,
  estado
) ON public.catalogo_senas TO anon;

GRANT SELECT (
  id,
  sena_id,
  tipo_recurso,
  ruta_storage,
  texto_alternativo,
  creditos_licencia,
  orden,
  publicado
) ON public.recursos_educativos TO anon;

GRANT SELECT (
  id,
  version_semver,
  algoritmo,
  esquema_caracteristicas_version,
  umbral_confianza,
  umbral_margen,
  ruta_onnx_storage,
  manifiesto_clases_json,
  tamano_bytes,
  checksum_sha256,
  estado,
  activado_en
) ON public.versiones_modelo TO anon;

-- 2.2 Rol `authenticated`: privilegios tabulares y columnares mínimos
-- (Las políticas RLS restringen luego por rol activo y propiedad)
GRANT SELECT ON public.roles TO authenticated;

-- En perfiles_usuarios, un cliente autenticado solo puede actualizar campos no privilegiados.
-- `rol_id`, `estado_cuenta` y `referencia_acreditacion_esp` solo se cambian vía RPC ADM01.
GRANT SELECT ON public.perfiles_usuarios TO authenticated;
GRANT UPDATE (nombre_visible, preferencias_accesibilidad) ON public.perfiles_usuarios TO authenticated;

GRANT SELECT, INSERT ON public.consentimientos_privacidad TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categorias_senas TO authenticated;

-- SQL-04: Protección estricta de columnas internas para `authenticated` (impide que APR01
-- lea validada_por, creado_por, registrado_por, hiperparametros_json o semilla_aleatoria).
-- ESP01 y ADM01 consultan metadatos completos de gobernanza vía RPCs staff_listar_*.
GRANT SELECT (
  id,
  categoria_id,
  codigo_clase,
  etiqueta_es,
  descripcion_postura,
  numero_manos,
  es_estatica_validada,
  referencia_lsec,
  habilitada_para_ia,
  estado
) ON public.catalogo_senas TO authenticated;
GRANT INSERT, UPDATE ON public.catalogo_senas TO authenticated;

GRANT SELECT (
  id,
  sena_id,
  tipo_recurso,
  ruta_storage,
  texto_alternativo,
  creditos_licencia,
  orden,
  publicado
) ON public.recursos_educativos TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.recursos_educativos TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.ejercicios_aprendizaje TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.resultados_ejercicios TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.progreso_aprendizaje TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.historial_mensajes TO authenticated;

GRANT SELECT, INSERT, UPDATE ON public.participantes_investigacion TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.consentimientos_participacion TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.sesiones_captura TO authenticated;
-- En muestras_entrenamiento se revoca UPDATE directo para impedir manipulación de estado_validacion;
-- la validación y la revocación pasan exclusivamente por RPCs controlados en servidor.
GRANT SELECT, INSERT ON public.muestras_entrenamiento TO authenticated;
GRANT SELECT ON public.validaciones_muestras TO authenticated;

GRANT SELECT, INSERT, UPDATE ON public.versiones_dataset TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.dataset_muestras TO authenticated;
-- En versiones_modelo: SELECT restringido a columnas públicas también para `authenticated`
-- (protegiendo columnas internas frente a APR01); activación/rollback solo vía RPCs ADM01.
GRANT SELECT (
  id,
  version_semver,
  algoritmo,
  esquema_caracteristicas_version,
  umbral_confianza,
  umbral_margen,
  ruta_onnx_storage,
  manifiesto_clases_json,
  tamano_bytes,
  checksum_sha256,
  estado,
  activado_en
) ON public.versiones_modelo TO authenticated;
GRANT INSERT ON public.versiones_modelo TO authenticated;
GRANT SELECT, INSERT ON public.metricas_experimentales TO authenticated;

-- En auditoria_administrativa: solo SELECT (para ADM01 vía RLS); INSERT solo vía RPCs en servidor.
GRANT SELECT ON public.auditoria_administrativa TO authenticated;

GRANT SELECT, INSERT ON public.solicitudes_derechos_datos TO authenticated;

-- -----------------------------------------------------------------------------
-- 3. VISTAS PÚBLICAS CONTROLADAS (`security_invoker = true`)
-- -----------------------------------------------------------------------------
-- No constituyen entidades nuevas; proyectan únicamente columnas públicas
-- respetando estrictamente las políticas RLS del invocador.

CREATE OR REPLACE VIEW public.v_catalogo_senas_publico
WITH (security_invoker = true) AS
SELECT
  cs.id,
  cs.categoria_id,
  cat.slug AS categoria_slug,
  cat.nombre AS categoria_nombre,
  cs.codigo_clase,
  cs.etiqueta_es,
  cs.descripcion_postura,
  cs.numero_manos,
  cs.es_estatica_validada,
  cs.referencia_lsec,
  cs.habilitada_para_ia
FROM public.catalogo_senas cs
INNER JOIN public.categorias_senas cat ON cat.id = cs.categoria_id
WHERE cs.estado = 'publicada'
  AND cat.activa = true;

CREATE OR REPLACE VIEW public.v_recursos_educativos_publicos
WITH (security_invoker = true) AS
SELECT
  re.id,
  re.sena_id,
  re.tipo_recurso,
  re.ruta_storage,
  re.texto_alternativo,
  re.creditos_licencia,
  re.orden
FROM public.recursos_educativos re
INNER JOIN public.catalogo_senas cs ON cs.id = re.sena_id
WHERE re.publicado = true
  AND cs.estado = 'publicada';

CREATE OR REPLACE VIEW public.v_modelo_activo_publico
WITH (security_invoker = true) AS
SELECT
  vm.id,
  vm.version_semver,
  vm.algoritmo,
  vm.esquema_caracteristicas_version,
  vm.umbral_confianza,
  vm.umbral_margen,
  vm.ruta_onnx_storage,
  vm.manifiesto_clases_json,
  vm.tamano_bytes,
  vm.checksum_sha256,
  vm.activado_en
FROM public.versiones_modelo vm
WHERE vm.estado = 'activo_produccion';

GRANT SELECT ON public.v_catalogo_senas_publico TO anon, authenticated;
GRANT SELECT ON public.v_recursos_educativos_publicos TO anon, authenticated;
GRANT SELECT ON public.v_modelo_activo_publico TO anon, authenticated;

-- -----------------------------------------------------------------------------
-- 4. POLÍTICAS RLS EXPLÍCITAS POR TABLA (21 TABLAS)
-- -----------------------------------------------------------------------------

-- 1. roles
CREATE POLICY roles_select_authenticated_active
  ON public.roles
  FOR SELECT
  TO authenticated
  USING (private_signa.is_active_user());

-- 2. perfiles_usuarios
CREATE POLICY perfiles_select_own_or_admin
  ON public.perfiles_usuarios
  FOR SELECT
  TO authenticated
  USING (
    (id = auth.uid() AND estado_cuenta = 'activo')
    OR private_signa.has_active_role(ARRAY['ADM01'])
  );

CREATE POLICY perfiles_update_own_non_privileged
  ON public.perfiles_usuarios
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid() AND estado_cuenta = 'activo')
  WITH CHECK (
    id = auth.uid()
    AND private_signa.own_profile_unchanged(
      rol_id,
      estado_cuenta,
      referencia_acreditacion_esp
    )
  );

-- 3. consentimientos_privacidad
CREATE POLICY cons_priv_select_own_or_admin
  ON public.consentimientos_privacidad
  FOR SELECT
  TO authenticated
  USING (
    (usuario_id = auth.uid() AND private_signa.is_active_user())
    OR private_signa.has_active_role(ARRAY['ADM01'])
  );

CREATE POLICY cons_priv_insert_own_active
  ON public.consentimientos_privacidad
  FOR INSERT
  TO authenticated
  WITH CHECK (
    usuario_id = auth.uid()
    AND private_signa.is_active_user()
  );

-- 4. categorias_senas
CREATE POLICY categorias_select_public_active
  ON public.categorias_senas
  FOR SELECT
  TO anon, authenticated
  USING (
    activa = true
    OR private_signa.has_active_role(ARRAY['ESP01', 'ADM01'])
  );

CREATE POLICY categorias_insert_esp_admin
  ON public.categorias_senas
  FOR INSERT
  TO authenticated
  WITH CHECK (private_signa.has_active_role(ARRAY['ESP01', 'ADM01']));

CREATE POLICY categorias_update_esp_admin
  ON public.categorias_senas
  FOR UPDATE
  TO authenticated
  USING (private_signa.has_active_role(ARRAY['ESP01', 'ADM01']))
  WITH CHECK (private_signa.has_active_role(ARRAY['ESP01', 'ADM01']));

CREATE POLICY categorias_delete_admin
  ON public.categorias_senas
  FOR DELETE
  TO authenticated
  USING (private_signa.has_active_role(ARRAY['ADM01']));

-- 5. catalogo_senas
CREATE POLICY catalogo_select_published_or_staff
  ON public.catalogo_senas
  FOR SELECT
  TO anon, authenticated
  USING (
    estado = 'publicada'
    OR private_signa.has_active_role(ARRAY['ESP01', 'ADM01'])
  );

CREATE POLICY catalogo_insert_esp_admin
  ON public.catalogo_senas
  FOR INSERT
  TO authenticated
  WITH CHECK (private_signa.has_active_role(ARRAY['ESP01', 'ADM01']));

CREATE POLICY catalogo_update_esp_admin
  ON public.catalogo_senas
  FOR UPDATE
  TO authenticated
  USING (private_signa.has_active_role(ARRAY['ESP01', 'ADM01']))
  WITH CHECK (private_signa.has_active_role(ARRAY['ESP01', 'ADM01']));

-- 6. recursos_educativos
CREATE POLICY recursos_select_published_or_staff
  ON public.recursos_educativos
  FOR SELECT
  TO anon, authenticated
  USING (
    (
      publicado = true
      AND EXISTS (
        SELECT 1
        FROM public.catalogo_senas cs
        WHERE cs.id = recursos_educativos.sena_id
          AND cs.estado = 'publicada'
      )
    )
    OR private_signa.has_active_role(ARRAY['ESP01', 'ADM01'])
  );

CREATE POLICY recursos_insert_esp_admin
  ON public.recursos_educativos
  FOR INSERT
  TO authenticated
  WITH CHECK (
    private_signa.has_active_role(ARRAY['ESP01', 'ADM01'])
    AND creado_por = auth.uid()
  );

CREATE POLICY recursos_update_esp_admin
  ON public.recursos_educativos
  FOR UPDATE
  TO authenticated
  USING (private_signa.has_active_role(ARRAY['ESP01', 'ADM01']))
  WITH CHECK (private_signa.has_active_role(ARRAY['ESP01', 'ADM01']));

CREATE POLICY recursos_delete_drafts_only
  ON public.recursos_educativos
  FOR DELETE
  TO authenticated
  USING (
    publicado = false
    AND private_signa.has_active_role(ARRAY['ESP01', 'ADM01'])
  );

-- 7. ejercicios_aprendizaje
CREATE POLICY ejercicios_select_active_for_apr_or_staff
  ON public.ejercicios_aprendizaje
  FOR SELECT
  TO authenticated
  USING (
    (
      activo = true
      AND private_signa.has_active_role(ARRAY['APR01'])
    )
    OR private_signa.has_active_role(ARRAY['ESP01', 'ADM01'])
  );

CREATE POLICY ejercicios_insert_esp_admin
  ON public.ejercicios_aprendizaje
  FOR INSERT
  TO authenticated
  WITH CHECK (
    private_signa.has_active_role(ARRAY['ESP01', 'ADM01'])
    AND creado_por = auth.uid()
  );

CREATE POLICY ejercicios_update_esp_admin
  ON public.ejercicios_aprendizaje
  FOR UPDATE
  TO authenticated
  USING (private_signa.has_active_role(ARRAY['ESP01', 'ADM01']))
  WITH CHECK (private_signa.has_active_role(ARRAY['ESP01', 'ADM01']));

CREATE POLICY ejercicios_delete_esp_admin
  ON public.ejercicios_aprendizaje
  FOR DELETE
  TO authenticated
  USING (private_signa.has_active_role(ARRAY['ESP01', 'ADM01']));

-- 8. resultados_ejercicios (aislamiento estricto de APR01 activo)
CREATE POLICY resultados_select_own_apr
  ON public.resultados_ejercicios
  FOR SELECT
  TO authenticated
  USING (
    usuario_id = auth.uid()
    AND private_signa.has_active_role(ARRAY['APR01'])
  );

CREATE POLICY resultados_insert_own_apr
  ON public.resultados_ejercicios
  FOR INSERT
  TO authenticated
  WITH CHECK (
    usuario_id = auth.uid()
    AND private_signa.has_active_role(ARRAY['APR01'])
  );

CREATE POLICY resultados_delete_own_apr
  ON public.resultados_ejercicios
  FOR DELETE
  TO authenticated
  USING (
    usuario_id = auth.uid()
    AND private_signa.has_active_role(ARRAY['APR01'])
  );

-- 9. progreso_aprendizaje (aislamiento estricto de APR01 activo)
CREATE POLICY progreso_select_own_apr
  ON public.progreso_aprendizaje
  FOR SELECT
  TO authenticated
  USING (
    usuario_id = auth.uid()
    AND private_signa.has_active_role(ARRAY['APR01'])
  );

CREATE POLICY progreso_insert_own_apr
  ON public.progreso_aprendizaje
  FOR INSERT
  TO authenticated
  WITH CHECK (
    usuario_id = auth.uid()
    AND private_signa.has_active_role(ARRAY['APR01'])
  );

CREATE POLICY progreso_update_own_apr
  ON public.progreso_aprendizaje
  FOR UPDATE
  TO authenticated
  USING (
    usuario_id = auth.uid()
    AND private_signa.has_active_role(ARRAY['APR01'])
  )
  WITH CHECK (
    usuario_id = auth.uid()
    AND private_signa.has_active_role(ARRAY['APR01'])
  );

CREATE POLICY progreso_delete_own_apr
  ON public.progreso_aprendizaje
  FOR DELETE
  TO authenticated
  USING (
    usuario_id = auth.uid()
    AND private_signa.has_active_role(ARRAY['APR01'])
  );

-- 10. historial_mensajes (exclusivo del propietario activo; ni ESP01 ni ADM01 acceden)
CREATE POLICY historial_select_own_active
  ON public.historial_mensajes
  FOR SELECT
  TO authenticated
  USING (
    usuario_id = auth.uid()
    AND private_signa.is_active_user()
  );

CREATE POLICY historial_insert_own_active
  ON public.historial_mensajes
  FOR INSERT
  TO authenticated
  WITH CHECK (
    usuario_id = auth.uid()
    AND private_signa.is_active_user()
  );

CREATE POLICY historial_update_own_active
  ON public.historial_mensajes
  FOR UPDATE
  TO authenticated
  USING (
    usuario_id = auth.uid()
    AND private_signa.is_active_user()
  )
  WITH CHECK (
    usuario_id = auth.uid()
    AND private_signa.is_active_user()
  );

CREATE POLICY historial_delete_own_active
  ON public.historial_mensajes
  FOR DELETE
  TO authenticated
  USING (
    usuario_id = auth.uid()
    AND private_signa.is_active_user()
  );

-- 11. participantes_investigacion (solo ESP01 y ADM01 activos; inaccesible a anon/APR01)
CREATE POLICY participantes_select_esp_admin
  ON public.participantes_investigacion
  FOR SELECT
  TO authenticated
  USING (private_signa.has_active_role(ARRAY['ESP01', 'ADM01']));

CREATE POLICY participantes_insert_esp_admin
  ON public.participantes_investigacion
  FOR INSERT
  TO authenticated
  WITH CHECK (
    private_signa.has_active_role(ARRAY['ESP01', 'ADM01'])
    AND registrado_por = auth.uid()
  );

CREATE POLICY participantes_update_esp_admin
  ON public.participantes_investigacion
  FOR UPDATE
  TO authenticated
  USING (private_signa.has_active_role(ARRAY['ESP01', 'ADM01']))
  WITH CHECK (private_signa.has_active_role(ARRAY['ESP01', 'ADM01']));

-- 12. consentimientos_participacion
CREATE POLICY cons_part_select_esp_admin
  ON public.consentimientos_participacion
  FOR SELECT
  TO authenticated
  USING (private_signa.has_active_role(ARRAY['ESP01', 'ADM01']));

CREATE POLICY cons_part_insert_esp_admin
  ON public.consentimientos_participacion
  FOR INSERT
  TO authenticated
  WITH CHECK (
    private_signa.has_active_role(ARRAY['ESP01', 'ADM01'])
    AND registrado_por = auth.uid()
  );

CREATE POLICY cons_part_update_admin_only
  ON public.consentimientos_participacion
  FOR UPDATE
  TO authenticated
  USING (private_signa.has_active_role(ARRAY['ADM01']))
  WITH CHECK (private_signa.has_active_role(ARRAY['ADM01']));

-- 13. sesiones_captura
CREATE POLICY sesiones_select_esp_admin
  ON public.sesiones_captura
  FOR SELECT
  TO authenticated
  USING (private_signa.has_active_role(ARRAY['ESP01', 'ADM01']));

CREATE POLICY sesiones_insert_esp_only
  ON public.sesiones_captura
  FOR INSERT
  TO authenticated
  WITH CHECK (
    private_signa.has_active_role(ARRAY['ESP01'])
    AND especialista_id = auth.uid()
  );

CREATE POLICY sesiones_update_own_esp_or_admin
  ON public.sesiones_captura
  FOR UPDATE
  TO authenticated
  USING (
    (private_signa.has_active_role(ARRAY['ESP01']) AND especialista_id = auth.uid())
    OR private_signa.has_active_role(ARRAY['ADM01'])
  )
  WITH CHECK (
    (private_signa.has_active_role(ARRAY['ESP01']) AND especialista_id = auth.uid())
    OR private_signa.has_active_role(ARRAY['ADM01'])
  );

-- 14. muestras_entrenamiento (UPDATE bloqueado directamente; solo RPCs controlados)
CREATE POLICY muestras_select_esp_admin
  ON public.muestras_entrenamiento
  FOR SELECT
  TO authenticated
  USING (private_signa.has_active_role(ARRAY['ESP01', 'ADM01']));

CREATE POLICY muestras_insert_esp_own_session_or_admin_public
  ON public.muestras_entrenamiento
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (
      origen = 'propia'
      AND private_signa.has_active_role(ARRAY['ESP01'])
      AND EXISTS (
        SELECT 1
        FROM public.sesiones_captura sc
        WHERE sc.id = muestras_entrenamiento.sesion_id
          AND sc.participante_id = muestras_entrenamiento.participante_id
          AND sc.especialista_id = auth.uid()
      )
    )
    OR (
      origen = 'publica'
      AND private_signa.has_active_role(ARRAY['ADM01'])
    )
  );

-- 15. validaciones_muestras (inserción controlada vía RPC especialista_validar_muestra)
CREATE POLICY validaciones_select_esp_admin
  ON public.validaciones_muestras
  FOR SELECT
  TO authenticated
  USING (private_signa.has_active_role(ARRAY['ESP01', 'ADM01']));

-- 16. versiones_dataset
CREATE POLICY versiones_dataset_select_esp_admin
  ON public.versiones_dataset
  FOR SELECT
  TO authenticated
  USING (private_signa.has_active_role(ARRAY['ESP01', 'ADM01']));

CREATE POLICY versiones_dataset_insert_admin
  ON public.versiones_dataset
  FOR INSERT
  TO authenticated
  WITH CHECK (
    private_signa.has_active_role(ARRAY['ADM01'])
    AND creado_por = auth.uid()
  );

CREATE POLICY versiones_dataset_update_admin
  ON public.versiones_dataset
  FOR UPDATE
  TO authenticated
  USING (private_signa.has_active_role(ARRAY['ADM01']))
  WITH CHECK (private_signa.has_active_role(ARRAY['ADM01']));

-- 17. dataset_muestras
CREATE POLICY dataset_muestras_select_esp_admin
  ON public.dataset_muestras
  FOR SELECT
  TO authenticated
  USING (private_signa.has_active_role(ARRAY['ESP01', 'ADM01']));

CREATE POLICY dataset_muestras_insert_admin
  ON public.dataset_muestras
  FOR INSERT
  TO authenticated
  WITH CHECK (private_signa.has_active_role(ARRAY['ADM01']));

CREATE POLICY dataset_muestras_update_admin
  ON public.dataset_muestras
  FOR UPDATE
  TO authenticated
  USING (private_signa.has_active_role(ARRAY['ADM01']))
  WITH CHECK (private_signa.has_active_role(ARRAY['ADM01']));

CREATE POLICY dataset_muestras_delete_admin
  ON public.dataset_muestras
  FOR DELETE
  TO authenticated
  USING (private_signa.has_active_role(ARRAY['ADM01']));

-- 18. versiones_modelo (público solo estado activo_produccion y solo columnas otorgadas)
CREATE POLICY versiones_modelo_select_active_or_staff
  ON public.versiones_modelo
  FOR SELECT
  TO anon, authenticated
  USING (
    estado = 'activo_produccion'
    OR private_signa.has_active_role(ARRAY['ESP01', 'ADM01'])
  );

CREATE POLICY versiones_modelo_insert_admin
  ON public.versiones_modelo
  FOR INSERT
  TO authenticated
  WITH CHECK (
    private_signa.has_active_role(ARRAY['ADM01'])
    AND registrado_por = auth.uid()
    AND estado = 'candidato'
  );

-- 19. metricas_experimentales
CREATE POLICY metricas_select_esp_admin
  ON public.metricas_experimentales
  FOR SELECT
  TO authenticated
  USING (private_signa.has_active_role(ARRAY['ESP01', 'ADM01']));

CREATE POLICY metricas_insert_admin
  ON public.metricas_experimentales
  FOR INSERT
  TO authenticated
  WITH CHECK (private_signa.has_active_role(ARRAY['ADM01']));

-- 20. auditoria_administrativa (solo lectura ADM01; escritura únicamente vía RPCs en servidor)
CREATE POLICY auditoria_select_admin_only
  ON public.auditoria_administrativa
  FOR SELECT
  TO authenticated
  USING (private_signa.has_active_role(ARRAY['ADM01']));

-- 21. solicitudes_derechos_datos
CREATE POLICY solicitudes_arco_select_own_or_admin
  ON public.solicitudes_derechos_datos
  FOR SELECT
  TO authenticated
  USING (
    (usuario_id = auth.uid() AND private_signa.is_active_user())
    OR private_signa.has_active_role(ARRAY['ADM01'])
  );

CREATE POLICY solicitudes_arco_insert_own_or_staff
  ON public.solicitudes_derechos_datos
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (
      usuario_id = auth.uid()
      AND participante_id IS NULL
      AND atendida_por IS NULL
      AND estado = 'recibida'
      AND private_signa.is_active_user()
    )
    OR (
      participante_id IS NOT NULL
      AND atendida_por IS NULL
      AND estado = 'recibida'
      AND private_signa.has_active_role(ARRAY['ESP01', 'ADM01'])
    )
  );
