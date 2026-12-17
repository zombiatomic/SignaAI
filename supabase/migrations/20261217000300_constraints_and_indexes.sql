-- =============================================================================
-- Signa AI – Migración 0003: Restricciones de integridad e índices
-- =============================================================================
-- Aplica reglas de negocio (RN05–RN22), integridad científica (RN16–RN19),
-- validación de calibración IA (umbral_entropia, ECE, Brier Score en JSONB
-- estructurado sin alterar las 21 entidades aprobadas) e índices operativos.
-- =============================================================================

-- 1. roles
ALTER TABLE public.roles
  ADD CONSTRAINT chk_roles_codigo_valido
  CHECK (codigo IN ('APR01', 'ESP01', 'ADM01'));

-- 2. perfiles_usuarios
ALTER TABLE public.perfiles_usuarios
  ADD CONSTRAINT chk_perfiles_estado_cuenta
  CHECK (estado_cuenta IN ('activo', 'suspendido', 'eliminado')),
  ADD CONSTRAINT chk_perfiles_nombre_visible
  CHECK (char_length(trim(nombre_visible)) BETWEEN 1 AND 120),
  ADD CONSTRAINT chk_perfiles_preferencias_objeto
  CHECK (jsonb_typeof(preferencias_accesibilidad) = 'object');

CREATE INDEX IF NOT EXISTS idx_perfiles_rol_estado
  ON public.perfiles_usuarios (rol_id, estado_cuenta);

-- 3. consentimientos_privacidad
ALTER TABLE public.consentimientos_privacidad
  ADD CONSTRAINT chk_cons_priv_version
  CHECK (char_length(trim(version_aviso)) > 0),
  ADD CONSTRAINT chk_cons_priv_origen
  CHECK (origen IN ('modal_inicial', 'registro', 'configuracion'));

CREATE INDEX IF NOT EXISTS idx_cons_priv_usuario_fecha
  ON public.consentimientos_privacidad (usuario_id, fecha_registro DESC);

-- 4. categorias_senas
ALTER TABLE public.categorias_senas
  ADD CONSTRAINT chk_categorias_slug
  CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  ADD CONSTRAINT chk_categorias_nombre
  CHECK (char_length(trim(nombre)) > 0),
  ADD CONSTRAINT chk_categorias_orden
  CHECK (orden_visual >= 0);

CREATE INDEX IF NOT EXISTS idx_categorias_activas_orden
  ON public.categorias_senas (activa, orden_visual);

-- 5. catalogo_senas
ALTER TABLE public.catalogo_senas
  ADD CONSTRAINT chk_catalogo_codigo_clase
  CHECK (codigo_clase ~ '^[a-z0-9_]+$'),
  ADD CONSTRAINT chk_catalogo_etiqueta
  CHECK (char_length(trim(etiqueta_es)) > 0),
  ADD CONSTRAINT chk_catalogo_numero_manos
  CHECK (numero_manos IN (1, 2)),
  ADD CONSTRAINT chk_catalogo_estado
  CHECK (estado IN ('borrador', 'publicada', 'archivada')),
  ADD CONSTRAINT chk_catalogo_validacion_obligatoria_rn09
  CHECK (
    (estado <> 'publicada' AND habilitada_para_ia = false)
    OR (validada_por IS NOT NULL AND es_estatica_validada = true)
  );

CREATE INDEX IF NOT EXISTS idx_catalogo_categoria_estado
  ON public.catalogo_senas (categoria_id, estado);

CREATE INDEX IF NOT EXISTS idx_catalogo_publicadas
  ON public.catalogo_senas (estado, habilitada_para_ia);

-- 6. recursos_educativos
ALTER TABLE public.recursos_educativos
  ADD CONSTRAINT chk_recursos_tipo
  CHECK (tipo_recurso IN ('imagen', 'ilustracion', 'guia_textual')),
  ADD CONSTRAINT chk_recursos_orden
  CHECK (orden >= 0),
  ADD CONSTRAINT chk_recursos_alt_obligatorio_rn22
  CHECK (
    tipo_recurso = 'guia_textual'
    OR char_length(trim(texto_alternativo)) > 0
  ),
  ADD CONSTRAINT chk_recursos_ruta_segura
  CHECK (
    ruta_storage IS NULL
    OR (
      ruta_storage NOT LIKE '%..%'
      AND ruta_storage ~ '^(senas|borradores)/[0-9a-fA-F-]{36}/[A-Za-z0-9._-]+\.(png|jpe?g|webp)$'
    )
  );

CREATE INDEX IF NOT EXISTS idx_recursos_sena_pub_orden
  ON public.recursos_educativos (sena_id, publicado, orden);

CREATE INDEX IF NOT EXISTS idx_recursos_ruta_storage
  ON public.recursos_educativos (ruta_storage)
  WHERE ruta_storage IS NOT NULL;

-- 7. ejercicios_aprendizaje
ALTER TABLE public.ejercicios_aprendizaje
  ADD CONSTRAINT chk_ejercicios_titulo
  CHECK (char_length(trim(titulo)) > 0),
  ADD CONSTRAINT chk_ejercicios_instruccion
  CHECK (char_length(trim(instruccion)) > 0),
  ADD CONSTRAINT chk_ejercicios_dificultad
  CHECK (nivel_dificultad IN ('basico', 'intermedio')),
  ADD CONSTRAINT chk_ejercicios_tipo
  CHECK (tipo_ejercicio IN ('reconocimiento_camara', 'identificacion_visual'));

CREATE INDEX IF NOT EXISTS idx_ejercicios_sena_activo
  ON public.ejercicios_aprendizaje (sena_id, activo);

-- 8. resultados_ejercicios
ALTER TABLE public.resultados_ejercicios
  ADD CONSTRAINT chk_resultados_intentos
  CHECK (intentos >= 1),
  ADD CONSTRAINT chk_resultados_duracion
  CHECK (duracion_segundos >= 0),
  ADD CONSTRAINT chk_resultados_confianza
  CHECK (
    confianza_alcanzada IS NULL
    OR (confianza_alcanzada >= 0 AND confianza_alcanzada <= 1)
  ),
  ADD CONSTRAINT uq_resultados_idempotencia_offline
  UNIQUE (usuario_id, id_local_sincronizacion);

CREATE INDEX IF NOT EXISTS idx_resultados_usuario_fecha
  ON public.resultados_ejercicios (usuario_id, completado_en DESC);

-- 9. progreso_aprendizaje
ALTER TABLE public.progreso_aprendizaje
  ADD CONSTRAINT chk_progreso_conteos
  CHECK (
    total_intentos >= 0
    AND total_aciertos >= 0
    AND total_aciertos <= total_intentos
  ),
  ADD CONSTRAINT chk_progreso_tasa
  CHECK (tasa_acierto >= 0 AND tasa_acierto <= 1),
  ADD CONSTRAINT chk_progreso_nivel
  CHECK (nivel_dominio IN ('inicial', 'en_progreso', 'dominada'));

-- 10. historial_mensajes
ALTER TABLE public.historial_mensajes
  ADD CONSTRAINT chk_historial_texto_acotado
  CHECK (
    char_length(trim(contenido_texto)) > 0
    AND char_length(contenido_texto) <= 500
  ),
  ADD CONSTRAINT chk_historial_etiqueta
  CHECK (
    etiqueta_opcional IS NULL
    OR char_length(etiqueta_opcional) <= 80
  );

CREATE INDEX IF NOT EXISTS idx_historial_usuario_fecha
  ON public.historial_mensajes (usuario_id, creado_en DESC);

-- 11. participantes_investigacion
ALTER TABLE public.participantes_investigacion
  ADD CONSTRAINT chk_participantes_seudonimo_rn07
  CHECK (codigo_seudonimo ~ '^PART-[0-9]{4,}$'),
  ADD CONSTRAINT chk_participantes_adulto_rn06
  CHECK (es_mayor_edad = true),
  ADD CONSTRAINT chk_participantes_mano
  CHECK (mano_dominante IN ('derecha', 'izquierda', 'ambidiestra', 'no_especificada')),
  ADD CONSTRAINT chk_participantes_experiencia
  CHECK (experiencia_lsec IN ('usuario_nativo_sordo', 'interprete_especialista', 'aprendiz_avanzado', 'otro')),
  ADD CONSTRAINT chk_participantes_estado
  CHECK (estado IN ('activo', 'retirado'));

CREATE INDEX IF NOT EXISTS idx_participantes_estado
  ON public.participantes_investigacion (estado);

-- 12. consentimientos_participacion
ALTER TABLE public.consentimientos_participacion
  ADD CONSTRAINT chk_cons_part_tipo_rn05
  CHECK (
    tipo_consentimiento IN (
      'investigacion_academica',
      'captura_landmarks',
      'almacenamiento_imagen_privada'
    )
  ),
  ADD CONSTRAINT chk_cons_part_version
  CHECK (char_length(trim(version_documento)) > 0),
  ADD CONSTRAINT chk_cons_part_respaldo
  CHECK (char_length(trim(referencia_respaldo)) > 0),
  ADD CONSTRAINT chk_cons_part_fechas
  CHECK (fecha_revocacion IS NULL OR fecha_revocacion >= fecha_otorgamiento);

CREATE INDEX IF NOT EXISTS idx_cons_part_activos
  ON public.consentimientos_participacion (participante_id, tipo_consentimiento)
  WHERE otorgado = true AND fecha_revocacion IS NULL;

-- 13. sesiones_captura
ALTER TABLE public.sesiones_captura
  ADD CONSTRAINT chk_sesiones_iluminacion
  CHECK (condicion_iluminacion IN ('alta', 'media', 'baja', 'natural', 'artificial')),
  ADD CONSTRAINT chk_sesiones_distancia
  CHECK (distancia_aproximada IN ('cerca', 'media', 'lejos')),
  ADD CONSTRAINT chk_sesiones_dispositivo
  CHECK (tipo_dispositivo IN ('desktop', 'movil_android', 'movil_ios', 'tablet')),
  ADD CONSTRAINT chk_sesiones_fechas
  CHECK (finalizada_en IS NULL OR finalizada_en >= iniciada_en);

CREATE INDEX IF NOT EXISTS idx_sesiones_participante
  ON public.sesiones_captura (participante_id, iniciada_en DESC);

CREATE INDEX IF NOT EXISTS idx_sesiones_especialista
  ON public.sesiones_captura (especialista_id, iniciada_en DESC);

-- 14. muestras_entrenamiento
ALTER TABLE public.muestras_entrenamiento
  ADD CONSTRAINT chk_muestras_origen
  CHECK (origen IN ('propia', 'publica')),
  ADD CONSTRAINT chk_muestras_coherencia_origen
  CHECK (
    (
      origen = 'propia'
      AND participante_id IS NOT NULL
      AND sesion_id IS NOT NULL
      AND firmante_verificado = true
    )
    OR (
      origen = 'publica'
      AND fuente_publica_ref IS NOT NULL
      AND char_length(trim(fuente_publica_ref)) > 0
      AND (
        firmante_verificado = false
        OR (
          codigo_firmante_externo IS NOT NULL
          AND char_length(trim(codigo_firmante_externo)) > 0
        )
      )
    )
  ),
  ADD CONSTRAINT chk_muestras_mano
  CHECK (mano_detectada IN ('izquierda', 'derecha', 'ambas')),
  ADD CONSTRAINT chk_muestras_esquema
  CHECK (esquema_caracteristicas_version ~ '^v[0-9]+(\.[0-9]+)*(-[a-z0-9]+)?$'),
  ADD CONSTRAINT chk_muestras_confianza_mp
  CHECK (
    confianza_deteccion_mp IS NULL
    OR (confianza_deteccion_mp >= 0 AND confianza_deteccion_mp <= 1)
  ),
  ADD CONSTRAINT chk_muestras_hash_sha256
  CHECK (hash_contenido ~ '^[a-fA-F0-9]{64}$'),
  ADD CONSTRAINT chk_muestras_estado
  CHECK (
    estado_validacion IN (
      'pendiente_validacion',
      'aprobada',
      'rechazada',
      'requiere_revision',
      'revocada_eliminada'
    )
  ),
  ADD CONSTRAINT chk_muestras_ruta_media_segura
  CHECK (
    ruta_media_privada IS NULL
    OR (
      ruta_media_privada NOT LIKE '%..%'
      AND ruta_media_privada ~ '^[0-9a-fA-F-]{36}/[0-9a-fA-F-]{36}/[A-Za-z0-9._-]+\.(png|jpe?g|webp)$'
    )
  ),
  ADD CONSTRAINT chk_muestras_revocacion_purga
  CHECK (
    (estado_validacion = 'revocada_eliminada' AND landmarks_json IS NULL AND ruta_media_privada IS NULL)
    OR (estado_validacion <> 'revocada_eliminada' AND landmarks_json IS NOT NULL)
  );

CREATE INDEX IF NOT EXISTS idx_muestras_hash_contenido
  ON public.muestras_entrenamiento (hash_contenido);

CREATE INDEX IF NOT EXISTS idx_muestras_sena_estado
  ON public.muestras_entrenamiento (sena_id, estado_validacion);

CREATE INDEX IF NOT EXISTS idx_muestras_participante_estado
  ON public.muestras_entrenamiento (participante_id, estado_validacion)
  WHERE participante_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_muestras_ruta_media
  ON public.muestras_entrenamiento (ruta_media_privada)
  WHERE ruta_media_privada IS NOT NULL;

-- 15. validaciones_muestras
ALTER TABLE public.validaciones_muestras
  ADD CONSTRAINT chk_validaciones_decision
  CHECK (decision IN ('aprobada', 'rechazada', 'reetiquetada', 'requiere_revision')),
  ADD CONSTRAINT chk_validaciones_motivo_rechazo
  CHECK (
    decision <> 'rechazada'
    OR (motivo_rechazo IS NOT NULL AND char_length(trim(motivo_rechazo)) > 0)
  );

CREATE INDEX IF NOT EXISTS idx_validaciones_muestra_fecha
  ON public.validaciones_muestras (muestra_id, validado_en DESC);

CREATE INDEX IF NOT EXISTS idx_validaciones_especialista
  ON public.validaciones_muestras (especialista_id, validado_en DESC);

-- 16. versiones_dataset
ALTER TABLE public.versiones_dataset
  ADD CONSTRAINT chk_dataset_semver
  CHECK (version_semver ~ '^[0-9]+\.[0-9]+\.[0-9]+$'),
  ADD CONSTRAINT chk_dataset_totales
  CHECK (total_clases >= 0 AND total_muestras >= 0 AND total_participantes >= 0),
  ADD CONSTRAINT chk_dataset_estado
  CHECK (estado IN ('borrador', 'congelada', 'retirada')),
  ADD CONSTRAINT chk_dataset_checksum
  CHECK (checksum_sha256 IS NULL OR checksum_sha256 ~ '^[a-fA-F0-9]{64}$'),
  ADD CONSTRAINT chk_dataset_congelada_completa
  CHECK (
    estado <> 'congelada'
    OR (checksum_sha256 IS NOT NULL AND congelado_en IS NOT NULL)
  );

CREATE INDEX IF NOT EXISTS idx_versiones_dataset_estado
  ON public.versiones_dataset (estado, creado_en DESC);

-- 17. dataset_muestras
ALTER TABLE public.dataset_muestras
  ADD CONSTRAINT chk_dataset_muestras_particion
  CHECK (particion IN ('train', 'validation', 'test')),
  ADD CONSTRAINT chk_dataset_muestras_grupo
  CHECK (char_length(trim(grupo_participante)) > 0);

CREATE INDEX IF NOT EXISTS idx_dataset_muestras_grupo_particion
  ON public.dataset_muestras (version_dataset_id, grupo_participante, particion);

CREATE INDEX IF NOT EXISTS idx_dataset_muestras_muestra
  ON public.dataset_muestras (muestra_id);

-- 18. versiones_modelo
ALTER TABLE public.versiones_modelo
  ADD CONSTRAINT chk_modelo_semver
  CHECK (version_semver ~ '^[0-9]+\.[0-9]+\.[0-9]+$'),
  ADD CONSTRAINT chk_modelo_algoritmo
  CHECK (algoritmo IN ('random_forest', 'svm', 'mlp', 'keras_mlp')),
  ADD CONSTRAINT chk_modelo_esquema
  CHECK (esquema_caracteristicas_version ~ '^v[0-9]+(\.[0-9]+)*(-[a-z0-9]+)?$'),
  ADD CONSTRAINT chk_modelo_umbrales
  CHECK (
    umbral_confianza >= 0 AND umbral_confianza <= 1
    AND umbral_margen >= 0 AND umbral_margen <= 1
  ),
  -- Soporte validado para umbral_entropia (RN13 / 10_estrategia_inteligencia_artificial.md)
  -- Fuente canónica en tiempo de inferencia: manifiesto_clases_json -> 'umbral_entropia'.
  -- Si hiperparametros_json también declara umbral_entropia, se exige igualdad exacta
  -- para evitar discrepancias entre entrenamiento e inferencia.
  ADD CONSTRAINT chk_modelo_manifiesto_entropia_json
  CHECK (
    CASE
      WHEN NOT (manifiesto_clases_json ? 'umbral_entropia') THEN true
      WHEN jsonb_typeof(manifiesto_clases_json -> 'umbral_entropia') = 'number'
        THEN (manifiesto_clases_json ->> 'umbral_entropia')::NUMERIC >= 0
             AND (manifiesto_clases_json ->> 'umbral_entropia')::NUMERIC <= 10
      ELSE false
    END
  ),
  ADD CONSTRAINT chk_modelo_umbral_entropia_json
  CHECK (
    CASE
      WHEN NOT (hiperparametros_json ? 'umbral_entropia') THEN true
      WHEN jsonb_typeof(hiperparametros_json -> 'umbral_entropia') = 'number'
        THEN (hiperparametros_json ->> 'umbral_entropia')::NUMERIC >= 0
             AND (hiperparametros_json ->> 'umbral_entropia')::NUMERIC <= 10
      ELSE false
    END
  ),
  ADD CONSTRAINT chk_modelo_umbral_entropia_coherente
  CHECK (
    CASE
      WHEN (manifiesto_clases_json ? 'umbral_entropia')
           AND (hiperparametros_json ? 'umbral_entropia')
           AND jsonb_typeof(manifiesto_clases_json -> 'umbral_entropia') = 'number'
           AND jsonb_typeof(hiperparametros_json -> 'umbral_entropia') = 'number'
        THEN (manifiesto_clases_json ->> 'umbral_entropia')::NUMERIC
             = (hiperparametros_json ->> 'umbral_entropia')::NUMERIC
      WHEN (hiperparametros_json ? 'umbral_entropia')
           AND NOT (manifiesto_clases_json ? 'umbral_entropia')
        THEN false
      ELSE true
    END
  ),
  ADD CONSTRAINT chk_modelo_manifiesto_objeto
  CHECK (jsonb_typeof(manifiesto_clases_json) = 'object'),
  ADD CONSTRAINT chk_modelo_tamano_bytes
  CHECK (tamano_bytes > 0 AND tamano_bytes <= 5242880),
  ADD CONSTRAINT chk_modelo_checksum_sha256_rn19
  CHECK (checksum_sha256 ~ '^[a-fA-F0-9]{64}$'),
  ADD CONSTRAINT chk_modelo_ruta_onnx_segura
  CHECK (
    ruta_onnx_storage NOT LIKE '%..%'
    AND ruta_onnx_storage ~ '^v[0-9]+\.[0-9]+\.[0-9]+/[A-Za-z0-9._-]+\.onnx$'
  ),
  ADD CONSTRAINT chk_modelo_estado
  CHECK (estado IN ('candidato', 'activo_produccion', 'archivado', 'obsoleto'));

-- Índice único parcial garantizando a lo sumo un modelo activo por entorno (RN18)
CREATE UNIQUE INDEX IF NOT EXISTS uq_versiones_modelo_un_activo
  ON public.versiones_modelo ((estado))
  WHERE estado = 'activo_produccion';

CREATE INDEX IF NOT EXISTS idx_versiones_modelo_dataset
  ON public.versiones_modelo (version_dataset_id, estado);

-- 19. metricas_experimentales
ALTER TABLE public.metricas_experimentales
  ADD CONSTRAINT chk_metricas_conjunto
  CHECK (
    conjunto_evaluado IN (
      'validacion_cruzada',
      'prueba_holdout',
      'desconocidas_ood',
      'benchmark_navegador'
    )
  ),
  ADD CONSTRAINT chk_metricas_rangos_tasas
  CHECK (
    (accuracy IS NULL OR (accuracy >= 0 AND accuracy <= 1))
    AND (precision_macro IS NULL OR (precision_macro >= 0 AND precision_macro <= 1))
    AND (recall_macro IS NULL OR (recall_macro >= 0 AND recall_macro <= 1))
    AND (f1_macro IS NULL OR (f1_macro >= 0 AND f1_macro <= 1))
    AND (
      tasa_aceptacion_desconocidas_far IS NULL
      OR (tasa_aceptacion_desconocidas_far >= 0 AND tasa_aceptacion_desconocidas_far <= 1)
    )
    AND (
      tasa_rechazo_validas_frr IS NULL
      OR (tasa_rechazo_validas_frr >= 0 AND tasa_rechazo_validas_frr <= 1)
    )
  ),
  ADD CONSTRAINT chk_metricas_latencias
  CHECK (
    (latencia_inferencia_ms IS NULL OR latencia_inferencia_ms >= 0)
    AND (tiempo_total_reconocimiento_ms IS NULL OR tiempo_total_reconocimiento_ms >= 0)
  ),
  -- Soporte validado para Expected Calibration Error (ECE) y Brier Score en JSONB
  -- (10_estrategia_inteligencia_artificial.md) preservando las columnas aprobadas
  ADD CONSTRAINT chk_metricas_calibracion_ece_brier
  CHECK (
    CASE
      WHEN NOT (entorno_ejecucion_json ? 'calibracion') THEN true
      WHEN jsonb_typeof(entorno_ejecucion_json -> 'calibracion') <> 'object' THEN false
      ELSE (
        CASE
          WHEN NOT ((entorno_ejecucion_json -> 'calibracion') ? 'ece') THEN true
          WHEN jsonb_typeof(entorno_ejecucion_json -> 'calibracion' -> 'ece') = 'number'
            THEN (entorno_ejecucion_json -> 'calibracion' ->> 'ece')::NUMERIC >= 0
                 AND (entorno_ejecucion_json -> 'calibracion' ->> 'ece')::NUMERIC <= 1
          ELSE false
        END
        AND
        CASE
          WHEN NOT ((entorno_ejecucion_json -> 'calibracion') ? 'brier_score') THEN true
          WHEN jsonb_typeof(entorno_ejecucion_json -> 'calibracion' -> 'brier_score') = 'number'
            THEN (entorno_ejecucion_json -> 'calibracion' ->> 'brier_score')::NUMERIC >= 0
                 AND (entorno_ejecucion_json -> 'calibracion' ->> 'brier_score')::NUMERIC <= 1
          ELSE false
        END
      )
    END
  );

CREATE INDEX IF NOT EXISTS idx_metricas_modelo_conjunto
  ON public.metricas_experimentales (version_modelo_id, conjunto_evaluado, registrado_en DESC);

-- 20. auditoria_administrativa
ALTER TABLE public.auditoria_administrativa
  ADD CONSTRAINT chk_auditoria_accion
  CHECK (
    accion IN (
      'cambio_rol',
      'activar_modelo',
      'rollback_modelo',
      'congelar_dataset',
      'atender_arco',
      'suspender_cuenta'
    )
  ),
  ADD CONSTRAINT chk_auditoria_motivo
  CHECK (char_length(trim(motivo)) >= 5),
  ADD CONSTRAINT chk_auditoria_detalle_objeto
  CHECK (jsonb_typeof(detalle_json) = 'object');

CREATE INDEX IF NOT EXISTS idx_auditoria_fecha_accion
  ON public.auditoria_administrativa (registrado_en DESC, accion);

CREATE INDEX IF NOT EXISTS idx_auditoria_actor
  ON public.auditoria_administrativa (actor_usuario_id, registrado_en DESC);

-- 21. solicitudes_derechos_datos
-- Nota de integridad LOPDP (Ajuste 2.F): permite preservar el comprobante legal
-- de una solicitud ya completada incluso si un usuario APR01 elimina su cuenta.
ALTER TABLE public.solicitudes_derechos_datos
  ADD CONSTRAINT chk_arco_codigo
  CHECK (codigo_seguimiento ~ '^ARCO-[0-9]{4}-[0-9]{4,}$'),
  ADD CONSTRAINT chk_arco_titular_o_completada
  CHECK (
    usuario_id IS NOT NULL
    OR participante_id IS NOT NULL
    OR estado = 'completada'
  ),
  ADD CONSTRAINT chk_arco_tipo_derecho
  CHECK (
    tipo_derecho IN (
      'acceso',
      'rectificacion',
      'eliminacion',
      'oposicion',
      'portabilidad',
      'revocacion_consentimiento'
    )
  ),
  ADD CONSTRAINT chk_arco_estado
  CHECK (
    estado IN ('recibida', 'en_proceso', 'completada', 'rechazada_justificada')
  ),
  ADD CONSTRAINT chk_arco_fechas
  CHECK (resuelta_en IS NULL OR resuelta_en >= solicitada_en);

CREATE INDEX IF NOT EXISTS idx_arco_estado_fecha
  ON public.solicitudes_derechos_datos (estado, solicitada_en DESC);

CREATE INDEX IF NOT EXISTS idx_arco_usuario
  ON public.solicitudes_derechos_datos (usuario_id)
  WHERE usuario_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_arco_participante
  ON public.solicitudes_derechos_datos (participante_id)
  WHERE participante_id IS NOT NULL;
