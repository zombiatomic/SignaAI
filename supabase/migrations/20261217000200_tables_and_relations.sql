-- =============================================================================
-- Signa AI – Migración 0002: Tablas y relaciones (21 entidades aprobadas)
-- =============================================================================
-- Referencia: documentacion/08_modelo_datos.md
-- Distribución exacta:
--   - Dominio Operativo y Educativo: 10 entidades
--   - Dominio de Investigación, Dataset Híbrido e IA: 9 entidades
--   - Dominio de Gobernanza, Auditoría y Cumplimiento LOPDP: 2 entidades
--   Total: 21 entidades aprobadas (sin tablas adicionales ni eliminaciones).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- A. DOMINIO OPERATIVO Y EDUCATIVO (10 ENTIDADES)
-- -----------------------------------------------------------------------------

-- 1. roles
CREATE TABLE IF NOT EXISTS public.roles (
  id SMALLINT PRIMARY KEY,
  codigo TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL,
  descripcion TEXT NOT NULL,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.roles IS
  'Catálogo maestro de roles autenticados de Signa AI (APR01, ESP01, ADM01). USU01 es anónimo y PAR01 se modela en participantes_investigacion.';

-- 2. perfiles_usuarios
-- Nota de integridad y LOPDP (Ajuste 2.F): ON DELETE RESTRICT frente a auth.users
-- impide borrados físicos que rompan auditoría o linaje científico. La eliminación
-- de cuenta (CU20) se ejecuta mediante borrado inmediato de datos operativos
-- privados y anonimización lógica del perfil (estado_cuenta = ''eliminado'').
CREATE TABLE IF NOT EXISTS public.perfiles_usuarios (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE RESTRICT,
  rol_id SMALLINT NOT NULL REFERENCES public.roles(id) ON DELETE RESTRICT,
  nombre_visible TEXT NOT NULL,
  estado_cuenta TEXT NOT NULL DEFAULT 'activo',
  referencia_acreditacion_esp TEXT,
  preferencias_accesibilidad JSONB NOT NULL DEFAULT '{}'::jsonb,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.perfiles_usuarios IS
  'Perfil mínimo y rol asignado en servidor para cuentas autenticadas. Prohibido auto-modificar rol_id o estado_cuenta.';

-- 3. consentimientos_privacidad
CREATE TABLE IF NOT EXISTS public.consentimientos_privacidad (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES public.perfiles_usuarios(id) ON DELETE CASCADE,
  version_aviso TEXT NOT NULL,
  aceptado BOOLEAN NOT NULL,
  fecha_registro TIMESTAMPTZ NOT NULL DEFAULT now(),
  origen TEXT NOT NULL
);

COMMENT ON TABLE public.consentimientos_privacidad IS
  'Histórico de lectura y aceptación de versiones del aviso de privacidad para usuarios autenticados (USU01 solo local).';

-- 4. categorias_senas
CREATE TABLE IF NOT EXISTS public.categorias_senas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL UNIQUE,
  descripcion TEXT NOT NULL DEFAULT '',
  orden_visual INTEGER NOT NULL DEFAULT 0,
  activa BOOLEAN NOT NULL DEFAULT true,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.categorias_senas IS
  'Agrupaciones educativas y lingüísticas de señas de la Lengua de Señas Ecuatoriana (LSEC).';

-- 5. catalogo_senas
CREATE TABLE IF NOT EXISTS public.catalogo_senas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  categoria_id UUID NOT NULL REFERENCES public.categorias_senas(id) ON DELETE RESTRICT,
  codigo_clase TEXT NOT NULL UNIQUE,
  etiqueta_es TEXT NOT NULL,
  descripcion_postura TEXT NOT NULL DEFAULT '',
  numero_manos SMALLINT NOT NULL,
  es_estatica_validada BOOLEAN NOT NULL DEFAULT false,
  referencia_lsec TEXT NOT NULL DEFAULT '',
  habilitada_para_ia BOOLEAN NOT NULL DEFAULT false,
  estado TEXT NOT NULL DEFAULT 'borrador',
  validada_por UUID REFERENCES public.perfiles_usuarios(id) ON DELETE RESTRICT,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.catalogo_senas IS
  'Maestro de señas estáticas de LSEC. Ninguna seña puede publicarse o habilitarse para IA sin validación de ESP01 (RN09).';

-- 6. recursos_educativos
CREATE TABLE IF NOT EXISTS public.recursos_educativos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sena_id UUID NOT NULL REFERENCES public.catalogo_senas(id) ON DELETE RESTRICT,
  tipo_recurso TEXT NOT NULL,
  ruta_storage TEXT,
  texto_alternativo TEXT NOT NULL DEFAULT '',
  creditos_licencia TEXT NOT NULL DEFAULT '',
  orden INTEGER NOT NULL DEFAULT 0,
  publicado BOOLEAN NOT NULL DEFAULT false,
  creado_por UUID NOT NULL REFERENCES public.perfiles_usuarios(id) ON DELETE RESTRICT,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.recursos_educativos IS
  'Recursos visuales y guías educativas LSEC con texto alternativo obligatorio para accesibilidad (RN22).';

-- 7. ejercicios_aprendizaje
CREATE TABLE IF NOT EXISTS public.ejercicios_aprendizaje (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sena_id UUID NOT NULL REFERENCES public.catalogo_senas(id) ON DELETE RESTRICT,
  titulo TEXT NOT NULL,
  instruccion TEXT NOT NULL,
  nivel_dificultad TEXT NOT NULL,
  tipo_ejercicio TEXT NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT false,
  creado_por UUID NOT NULL REFERENCES public.perfiles_usuarios(id) ON DELETE RESTRICT,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.ejercicios_aprendizaje IS
  'Ejercicios guiados de práctica de señas estáticas de LSEC para aprendices APR01.';

-- 8. resultados_ejercicios
CREATE TABLE IF NOT EXISTS public.resultados_ejercicios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES public.perfiles_usuarios(id) ON DELETE CASCADE,
  ejercicio_id UUID NOT NULL REFERENCES public.ejercicios_aprendizaje(id) ON DELETE RESTRICT,
  acertado BOOLEAN NOT NULL,
  intentos INTEGER NOT NULL DEFAULT 1,
  confianza_alcanzada NUMERIC(5, 4),
  uso_pista BOOLEAN NOT NULL DEFAULT false,
  duracion_segundos INTEGER NOT NULL DEFAULT 0,
  completado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  id_local_sincronizacion UUID NOT NULL DEFAULT gen_random_uuid()
);

COMMENT ON TABLE public.resultados_ejercicios IS
  'Registro de intentos completados por APR01 sin almacenar imágenes, videos ni landmarks del ejercicio (RN04).';

-- 9. progreso_aprendizaje
CREATE TABLE IF NOT EXISTS public.progreso_aprendizaje (
  usuario_id UUID NOT NULL REFERENCES public.perfiles_usuarios(id) ON DELETE CASCADE,
  sena_id UUID NOT NULL REFERENCES public.catalogo_senas(id) ON DELETE RESTRICT,
  total_intentos INTEGER NOT NULL DEFAULT 0,
  total_aciertos INTEGER NOT NULL DEFAULT 0,
  tasa_acierto NUMERIC(5, 4) NOT NULL DEFAULT 0,
  nivel_dominio TEXT NOT NULL DEFAULT 'inicial',
  ultima_practica_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (usuario_id, sena_id)
);

COMMENT ON TABLE public.progreso_aprendizaje IS
  'Resumen agregado del avance personal de cada aprendiz APR01 por seña practicada.';

-- 10. historial_mensajes
CREATE TABLE IF NOT EXISTS public.historial_mensajes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES public.perfiles_usuarios(id) ON DELETE CASCADE,
  contenido_texto TEXT NOT NULL,
  etiqueta_opcional TEXT,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.historial_mensajes IS
  'Mensajes guardados estrictamente de forma voluntaria (opt-in) por usuarios autenticados. Inaccesible para ESP01 y ADM01.';

-- -----------------------------------------------------------------------------
-- B. DOMINIO DE INVESTIGACIÓN, DATASET HÍBRIDO E IA (9 ENTIDADES)
-- -----------------------------------------------------------------------------

-- 11. participantes_investigacion
CREATE TABLE IF NOT EXISTS public.participantes_investigacion (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo_seudonimo TEXT NOT NULL UNIQUE,
  es_mayor_edad BOOLEAN NOT NULL,
  mano_dominante TEXT NOT NULL DEFAULT 'no_especificada',
  experiencia_lsec TEXT NOT NULL DEFAULT 'otro',
  estado TEXT NOT NULL DEFAULT 'activo',
  registrado_por UUID NOT NULL REFERENCES public.perfiles_usuarios(id) ON DELETE RESTRICT,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.participantes_investigacion IS
  'Identificación seudonimizada (PART-XXXX) de participantes adultos voluntarios PAR01 sin PII directa (RN06, RN07).';

-- 12. consentimientos_participacion
CREATE TABLE IF NOT EXISTS public.consentimientos_participacion (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participante_id UUID NOT NULL REFERENCES public.participantes_investigacion(id) ON DELETE RESTRICT,
  tipo_consentimiento TEXT NOT NULL,
  version_documento TEXT NOT NULL,
  otorgado BOOLEAN NOT NULL,
  fecha_otorgamiento TIMESTAMPTZ NOT NULL DEFAULT now(),
  fecha_revocacion TIMESTAMPTZ,
  referencia_respaldo TEXT NOT NULL,
  registrado_por UUID NOT NULL REFERENCES public.perfiles_usuarios(id) ON DELETE RESTRICT
);

COMMENT ON TABLE public.consentimientos_participacion IS
  'Consentimientos informados granulares e independientes otorgados o revocados por PAR01 (RN05).';

-- 13. sesiones_captura
CREATE TABLE IF NOT EXISTS public.sesiones_captura (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participante_id UUID NOT NULL REFERENCES public.participantes_investigacion(id) ON DELETE RESTRICT,
  especialista_id UUID NOT NULL REFERENCES public.perfiles_usuarios(id) ON DELETE RESTRICT,
  condicion_iluminacion TEXT NOT NULL,
  distancia_aproximada TEXT NOT NULL,
  tipo_dispositivo TEXT NOT NULL,
  resolucion_camara TEXT NOT NULL DEFAULT '',
  observaciones TEXT NOT NULL DEFAULT '',
  iniciada_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  finalizada_en TIMESTAMPTZ,
  CONSTRAINT uq_sesiones_captura_id_participante UNIQUE (id, participante_id)
);

COMMENT ON TABLE public.sesiones_captura IS
  'Sesiones supervisadas por ESP01 para recolección de muestras LSEC. La unicidad (id, participante_id) garantiza coherencia en muestras_entrenamiento.';

-- 14. muestras_entrenamiento
CREATE TABLE IF NOT EXISTS public.muestras_entrenamiento (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  origen TEXT NOT NULL,
  fuente_publica_ref TEXT,
  sesion_id UUID,
  participante_id UUID REFERENCES public.participantes_investigacion(id) ON DELETE RESTRICT,
  codigo_firmante_externo TEXT,
  firmante_verificado BOOLEAN NOT NULL DEFAULT false,
  sena_id UUID NOT NULL REFERENCES public.catalogo_senas(id) ON DELETE RESTRICT,
  mano_detectada TEXT NOT NULL,
  esquema_caracteristicas_version TEXT NOT NULL DEFAULT 'v1',
  landmarks_json JSONB,
  confianza_deteccion_mp NUMERIC(5, 4),
  ruta_media_privada TEXT,
  hash_contenido TEXT NOT NULL,
  estado_validacion TEXT NOT NULL DEFAULT 'pendiente_validacion',
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT fk_muestras_sesion_participante
    FOREIGN KEY (sesion_id, participante_id)
    REFERENCES public.sesiones_captura(id, participante_id)
    ON DELETE RESTRICT
);

COMMENT ON TABLE public.muestras_entrenamiento IS
  'Muestras individuales de entrenamiento (propias o públicas LSEC verificadas). Prioriza landmarks_json sobre media privada (RN08).';

-- 15. validaciones_muestras
CREATE TABLE IF NOT EXISTS public.validaciones_muestras (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  muestra_id UUID NOT NULL REFERENCES public.muestras_entrenamiento(id) ON DELETE RESTRICT,
  especialista_id UUID NOT NULL REFERENCES public.perfiles_usuarios(id) ON DELETE RESTRICT,
  decision TEXT NOT NULL,
  sena_anterior_id UUID REFERENCES public.catalogo_senas(id) ON DELETE RESTRICT,
  sena_asignada_id UUID NOT NULL REFERENCES public.catalogo_senas(id) ON DELETE RESTRICT,
  motivo_rechazo TEXT,
  observacion TEXT NOT NULL DEFAULT '',
  validado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.validaciones_muestras IS
  'Dictámenes lingüísticos y técnicos de especialistas ESP01 sobre muestras de entrenamiento (RN09).';

-- 16. versiones_dataset
CREATE TABLE IF NOT EXISTS public.versiones_dataset (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version_semver TEXT NOT NULL UNIQUE,
  descripcion TEXT NOT NULL DEFAULT '',
  fuentes_incluidas JSONB NOT NULL DEFAULT '{}'::jsonb,
  total_clases INTEGER NOT NULL DEFAULT 0,
  total_muestras INTEGER NOT NULL DEFAULT 0,
  total_participantes INTEGER NOT NULL DEFAULT 0,
  estrategia_particion TEXT NOT NULL,
  checksum_sha256 TEXT,
  estado TEXT NOT NULL DEFAULT 'borrador',
  creado_por UUID NOT NULL REFERENCES public.perfiles_usuarios(id) ON DELETE RESTRICT,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  congelado_en TIMESTAMPTZ
);

COMMENT ON TABLE public.versiones_dataset IS
  'Versiones SemVer congelables del dataset híbrido LSEC con checksum SHA-256 para reproducibilidad científica.';

-- 17. dataset_muestras
CREATE TABLE IF NOT EXISTS public.dataset_muestras (
  version_dataset_id UUID NOT NULL REFERENCES public.versiones_dataset(id) ON DELETE RESTRICT,
  muestra_id UUID NOT NULL REFERENCES public.muestras_entrenamiento(id) ON DELETE RESTRICT,
  particion TEXT NOT NULL,
  grupo_participante TEXT NOT NULL,
  PRIMARY KEY (version_dataset_id, muestra_id)
);

COMMENT ON TABLE public.dataset_muestras IS
  'Asignación inmutable de muestras aprobadas a particiones (train/validation/test) con derivación en servidor de grupo_participante (RN16).';

-- 18. versiones_modelo
CREATE TABLE IF NOT EXISTS public.versiones_modelo (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version_semver TEXT NOT NULL UNIQUE,
  version_dataset_id UUID NOT NULL REFERENCES public.versiones_dataset(id) ON DELETE RESTRICT,
  algoritmo TEXT NOT NULL,
  esquema_caracteristicas_version TEXT NOT NULL DEFAULT 'v1',
  hiperparametros_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  semilla_aleatoria INTEGER NOT NULL,
  umbral_confianza NUMERIC(5, 4) NOT NULL,
  umbral_margen NUMERIC(5, 4) NOT NULL,
  ruta_onnx_storage TEXT NOT NULL,
  manifiesto_clases_json JSONB NOT NULL,
  tamano_bytes BIGINT NOT NULL,
  checksum_sha256 TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'candidato',
  registrado_por UUID NOT NULL REFERENCES public.perfiles_usuarios(id) ON DELETE RESTRICT,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  activado_en TIMESTAMPTZ
);

COMMENT ON TABLE public.versiones_modelo IS
  'Metadatos, umbrales calibrados, integridad SHA-256 y ciclo de vida de modelos ONNX. Máximo un modelo activo_produccion (RN18, RN19).';

-- 19. metricas_experimentales
CREATE TABLE IF NOT EXISTS public.metricas_experimentales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version_modelo_id UUID NOT NULL REFERENCES public.versiones_modelo(id) ON DELETE RESTRICT,
  conjunto_evaluado TEXT NOT NULL,
  accuracy NUMERIC(6, 5),
  precision_macro NUMERIC(6, 5),
  recall_macro NUMERIC(6, 5),
  f1_macro NUMERIC(6, 5),
  tasa_aceptacion_desconocidas_far NUMERIC(6, 5),
  tasa_rechazo_validas_frr NUMERIC(6, 5),
  latencia_inferencia_ms NUMERIC(10, 3),
  tiempo_total_reconocimiento_ms NUMERIC(10, 3),
  matriz_confusion_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  metricas_por_clase_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  entorno_ejecucion_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  registrado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.metricas_experimentales IS
  'Resultados cuantitativos reales de evaluación (validación cruzada, hold-out, OOD y benchmark navegador). Prohibido registrar simulaciones.';

-- -----------------------------------------------------------------------------
-- C. DOMINIO DE GOBERNANZA, AUDITORÍA Y CUMPLIMIENTO LOPDP (2 ENTIDADES)
-- -----------------------------------------------------------------------------

-- 20. auditoria_administrativa
CREATE TABLE IF NOT EXISTS public.auditoria_administrativa (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_usuario_id UUID NOT NULL REFERENCES public.perfiles_usuarios(id) ON DELETE RESTRICT,
  accion TEXT NOT NULL,
  entidad_afectada TEXT NOT NULL,
  entidad_id TEXT NOT NULL,
  detalle_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  motivo TEXT NOT NULL,
  registrado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.auditoria_administrativa IS
  'Bitácora controlada de acciones administrativas críticas. Bloquea UPDATE/DELETE ordinarios mediante RLS, permisos y triggers (nota: un propietario/superusuario de BD mantiene capacidades infraestructurales).';

-- 21. solicitudes_derechos_datos
CREATE TABLE IF NOT EXISTS public.solicitudes_derechos_datos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo_seguimiento TEXT NOT NULL UNIQUE,
  usuario_id UUID REFERENCES public.perfiles_usuarios(id) ON DELETE SET NULL,
  participante_id UUID REFERENCES public.participantes_investigacion(id) ON DELETE RESTRICT,
  tipo_derecho TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'recibida',
  resumen_resolucion TEXT,
  atendida_por UUID REFERENCES public.perfiles_usuarios(id) ON DELETE RESTRICT,
  solicitada_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  resuelta_en TIMESTAMPTZ
);

COMMENT ON TABLE public.solicitudes_derechos_datos IS
  'Seguimiento y trazabilidad de solicitudes ARCO+P y revocación de consentimiento bajo LOPDP (Ecuador).';
