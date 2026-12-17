-- =============================================================================
-- Signa AI – Migración 0006: Buckets privados y políticas RLS en Supabase Storage
-- =============================================================================
-- Refinamiento aprobado (Prompt 07 Sec. 11 y Prompt 07.1 Ajuste 2.G):
--   Cuatro buckets privados (`public = false`) gobernados por RLS en `storage.objects`:
--     1. `recursos-educativos`  (máx. 2 MB; PNG, JPEG, WebP – SIN SVG)
--     2. `recursos-pendientes`  (máx. 2 MB; PNG, JPEG, WebP – SIN SVG)
--     3. `muestras-privadas`    (máx. 5 MB; PNG, JPEG, WebP; Compuerta 3.1 + consentimiento)
--     4. `modelos-ia`           (máx. 5 MB; application/octet-stream, application/json)
--
-- Nota de seguridad:
--   - No se admite SVG subido por usuarios sin sanitización dedicada.
--   - El tipo MIME declarado por el cliente NO garantiza por sí solo seguridad;
--     las cargas futuras deberán validar firma binaria (magic bytes) antes de persistir.
--   - Se prohíbe `UPDATE` en los 4 buckets para impedir sustitución silenciosa de
--     recursos publicados, muestras de investigación y artefactos de modelos activos.
-- =============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'recursos-educativos',
    'recursos-educativos',
    false,
    2097152,
    ARRAY['image/png', 'image/jpeg', 'image/webp']
  ),
  (
    'recursos-pendientes',
    'recursos-pendientes',
    false,
    2097152,
    ARRAY['image/png', 'image/jpeg', 'image/webp']
  ),
  (
    'muestras-privadas',
    'muestras-privadas',
    false,
    5242880,
    ARRAY['image/png', 'image/jpeg', 'image/webp']
  ),
  (
    'modelos-ia',
    'modelos-ia',
    false,
    5242880,
    ARRAY['application/octet-stream', 'application/json']
  )
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- -----------------------------------------------------------------------------
-- 1. Bucket `recursos-educativos` (publicados y vinculados a seña publicada)
-- -----------------------------------------------------------------------------
CREATE POLICY storage_rec_edu_select_published_or_staff
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (
    bucket_id = 'recursos-educativos'
    AND name NOT LIKE '%..%'
    AND (
      EXISTS (
        SELECT 1
        FROM public.recursos_educativos re
        INNER JOIN public.catalogo_senas cs ON cs.id = re.sena_id
        WHERE re.ruta_storage = storage.objects.name
          AND re.publicado = true
          AND cs.estado = 'publicada'
      )
      OR private_signa.has_active_role(ARRAY['ESP01', 'ADM01'])
    )
  );

CREATE POLICY storage_rec_edu_insert_esp_admin
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'recursos-educativos'
    AND private_signa.has_active_role(ARRAY['ESP01', 'ADM01'])
    AND name NOT LIKE '%..%'
    AND name ~ '^senas/[0-9a-fA-F-]{36}/[A-Za-z0-9._-]+\.(png|jpe?g|webp)$'
    AND EXISTS (
      SELECT 1
      FROM public.catalogo_senas cs
      WHERE cs.id::text = split_part(storage.objects.name, '/', 2)
    )
    AND NOT EXISTS (
      SELECT 1
      FROM public.recursos_educativos re
      WHERE re.ruta_storage = storage.objects.name
        AND re.publicado = true
    )
  );

-- SQL-06: Impide eliminar cualquier objeto referenciado por recursos_educativos
-- (publicado o en transición) para evitar sustitución vía DELETE + INSERT.
CREATE POLICY storage_rec_edu_delete_admin_unreferenced
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'recursos-educativos'
    AND private_signa.has_active_role(ARRAY['ADM01'])
    AND NOT EXISTS (
      SELECT 1
      FROM public.recursos_educativos re
      WHERE re.ruta_storage = storage.objects.name
    )
  );

-- -----------------------------------------------------------------------------
-- 2. Bucket `recursos-pendientes` (borradores privados previos a validación)
-- -----------------------------------------------------------------------------
CREATE POLICY storage_rec_pend_select_esp_admin
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'recursos-pendientes'
    AND private_signa.has_active_role(ARRAY['ESP01', 'ADM01'])
  );

CREATE POLICY storage_rec_pend_insert_esp_admin
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'recursos-pendientes'
    AND private_signa.has_active_role(ARRAY['ESP01', 'ADM01'])
    AND name NOT LIKE '%..%'
    AND name ~ '^borradores/[0-9a-fA-F-]{36}/[A-Za-z0-9._-]+\.(png|jpe?g|webp)$'
    AND EXISTS (
      SELECT 1
      FROM public.catalogo_senas cs
      WHERE cs.id::text = split_part(storage.objects.name, '/', 2)
    )
  );

CREATE POLICY storage_rec_pend_delete_esp_admin
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'recursos-pendientes'
    AND private_signa.has_active_role(ARRAY['ESP01', 'ADM01'])
  );

-- -----------------------------------------------------------------------------
-- 3. Bucket `muestras-privadas` (100% privado; URLs firmadas <= 15 min; Compuerta 3.1)
-- -----------------------------------------------------------------------------
CREATE POLICY storage_muestras_select_esp_admin
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'muestras-privadas'
    AND private_signa.has_active_role(ARRAY['ESP01', 'ADM01'])
  );

CREATE POLICY storage_muestras_insert_esp_with_gate31_and_consent
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'muestras-privadas'
    AND private_signa.is_gate31_capture_enabled()
    AND private_signa.has_active_role(ARRAY['ESP01'])
    AND name NOT LIKE '%..%'
    AND name ~ '^[0-9a-fA-F-]{36}/[0-9a-fA-F-]{36}/[A-Za-z0-9._-]+\.(png|jpe?g|webp)$'
    AND EXISTS (
      SELECT 1
      FROM public.sesiones_captura sc
      WHERE sc.participante_id::text = split_part(storage.objects.name, '/', 1)
        AND sc.id::text = split_part(storage.objects.name, '/', 2)
        AND sc.especialista_id = auth.uid()
        AND private_signa.participante_tiene_consentimiento_activo(sc.participante_id, 'investigacion_academica')
        AND private_signa.participante_tiene_consentimiento_activo(sc.participante_id, 'captura_landmarks')
        AND private_signa.participante_tiene_consentimiento_activo(sc.participante_id, 'almacenamiento_imagen_privada')
    )
  );

CREATE POLICY storage_muestras_delete_admin_only
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'muestras-privadas'
    AND private_signa.has_active_role(ARRAY['ADM01'])
  );

-- -----------------------------------------------------------------------------
-- 4. Bucket `modelos-ia` (lectura pública solo del modelo activo_produccion)
-- -----------------------------------------------------------------------------
CREATE POLICY storage_modelos_select_active_or_staff
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (
    bucket_id = 'modelos-ia'
    AND name NOT LIKE '%..%'
    AND (
      EXISTS (
        SELECT 1
        FROM public.versiones_modelo vm
        WHERE vm.estado = 'activo_produccion'
          AND (
            vm.ruta_onnx_storage = storage.objects.name
            OR vm.manifiesto_clases_json ->> 'ruta_manifiesto_storage' = storage.objects.name
          )
      )
      OR private_signa.has_active_role(ARRAY['ESP01', 'ADM01'])
    )
  );

CREATE POLICY storage_modelos_insert_admin_only
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'modelos-ia'
    AND private_signa.has_active_role(ARRAY['ADM01'])
    AND name NOT LIKE '%..%'
    AND name ~ '^v[0-9]+\.[0-9]+\.[0-9]+/[A-Za-z0-9._-]+\.(onnx|json)$'
    AND NOT EXISTS (
      SELECT 1
      FROM public.versiones_modelo vm
      WHERE vm.estado IN ('activo_produccion', 'archivado')
        AND (
          vm.ruta_onnx_storage = storage.objects.name
          OR vm.manifiesto_clases_json ->> 'ruta_manifiesto_storage' = storage.objects.name
        )
    )
  );

-- SQL-06: Impide eliminar artefactos pertenecientes a modelos activos o archivados
-- elegibles para rollback (bloquea sustitución vía DELETE + INSERT).
CREATE POLICY storage_modelos_delete_admin_not_active
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'modelos-ia'
    AND private_signa.has_active_role(ARRAY['ADM01'])
    AND NOT EXISTS (
      SELECT 1
      FROM public.versiones_modelo vm
      WHERE vm.estado IN ('activo_produccion', 'archivado')
        AND (
          vm.ruta_onnx_storage = storage.objects.name
          OR vm.manifiesto_clases_json ->> 'ruta_manifiesto_storage' = storage.objects.name
        )
    )
  );
