# 08. Modelo de Datos (Conceptual y Lógico)

**Proyecto:** Signa AI  
**Fase:** Fase 0 – Ingeniería de Requisitos  
**Nota de etapa:** Diseño conceptual y lógico orientado a PostgreSQL (Supabase). En cumplimiento de las restricciones de la Fase 0, **no se incluyen scripts SQL ni sentencias DDL**.

---

## 1. Principios de Diseño del Modelo de Datos

1. **Minimización de datos (LOPDP):** Solo se almacenan los atributos estrictamente necesarios para cada finalidad legítima. No se recopilan cédula, dirección domiciliaria, fecha de nacimiento completa ni datos de salud en cuentas de usuario.
2. **Separación de identidad y muestras (Seudonimización):** Los datos de entrenamiento (`muestras_entrenamiento`) se vinculan únicamente a `participantes_investigacion` mediante un código seudonimizado (`codigo_seudonimo`), desacoplado de las cuentas de usuario y de los documentos de identidad física.
3. **Cero almacenamiento del uso cotidiano:** No existe ninguna tabla destinada a almacenar fotogramas, videos ni landmarks del reconocimiento en tiempo real (`CU03`).
4. **Inmutabilidad y trazabilidad científica:** Las versiones congeladas del dataset (`versiones_dataset` + `dataset_muestras`), los modelos (`versiones_modelo`) y la auditoría (`auditoria_administrativa`) preservan linaje completo e integridad criptográfica (SHA-256).
5. **Entidades cubiertas:** Se modelan las 19 entidades base solicitadas más **2 entidades de soporte justificadas**: `dataset_muestras` (resuelve la relación N:M y partición exacta `train`/`val`/`test` por versión de dataset) y `solicitudes_derechos_datos` (soporta formalmente el registro y trazabilidad LOPDP de solicitudes ARCO+P).

---

## 2. Diagrama Entidad-Relación (Conceptual / Lógico)

```mermaid
erDiagram
    ROLES ||--o{ PERFILES_USUARIOS : "asigna"
    PERFILES_USUARIOS ||--o{ CONSENTIMIENTOS_PRIVACIDAD : "registra"
    PERFILES_USUARIOS ||--o{ HISTORIAL_MENSAJES : "guarda_opt_in"
    PERFILES_USUARIOS ||--o{ RESULTADOS_EJERCICIOS : "realiza"
    PERFILES_USUARIOS ||--o{ PROGRESO_APRENDIZAJE : "acumula"
    PERFILES_USUARIOS ||--o{ SESIONES_CAPTURA : "supervisa_ESP01"
    PERFILES_USUARIOS ||--o{ VALIDACIONES_MUESTRAS : "dictamina_ESP01"
    PERFILES_USUARIOS ||--o{ VERSIONES_DATASET : "crea_ADM01"
    PERFILES_USUARIOS ||--o{ VERSIONES_MODELO : "gestiona_ADM01"
    PERFILES_USUARIOS ||--o{ AUDITORIA_ADMINISTRATIVA : "ejecuta"
    PERFILES_USUARIOS ||--o{ SOLICITUDES_DERECHOS_DATOS : "solicita_o_atiende"

    PARTICIPANTES_INVESTIGACION ||--|{ CONSENTIMIENTOS_PARTICIPACION : "otorga"
    PARTICIPANTES_INVESTIGACION ||--o{ SESIONES_CAPTURA : "participa"
    PARTICIPANTES_INVESTIGACION ||--o{ MUESTRAS_ENTRENAMIENTO : "aporta"
    PARTICIPANTES_INVESTIGACION ||--o{ SOLICITUDES_DERECHOS_DATOS : "ejerce_ARCO"

    CATEGORIAS_SENAS ||--o{ CATALOGO_SENAS : "agrupa"
    CATALOGO_SENAS ||--o{ RECURSOS_EDUCATIVOS : "contiene"
    CATALOGO_SENAS ||--o{ MUESTRAS_ENTRENAMIENTO : "etiqueta"
    CATALOGO_SENAS ||--o{ EJERCICIOS_APRENDIZAJE : "evalua"
    CATALOGO_SENAS ||--o{ PROGRESO_APRENDIZAJE : "mide"

    SESIONES_CAPTURA ||--o{ MUESTRAS_ENTRENAMIENTO : "genera"
    MUESTRAS_ENTRENAMIENTO ||--o{ VALIDACIONES_MUESTRAS : "recibe"
    MUESTRAS_ENTRENAMIENTO ||--o{ DATASET_MUESTRAS : "integra"
    VERSIONES_DATASET ||--o{ DATASET_MUESTRAS : "congela"
    VERSIONES_DATASET ||--o{ VERSIONES_MODELO : "entrena"
    VERSIONES_MODELO ||--o{ METRICAS_EXPERIMENTALES : "reporta"
    EJERCICIOS_APRENDIZAJE ||--o{ RESULTADOS_EJERCICIOS : "registra"
```

---

## 3. Especificación Detallada de Entidades (21 Entidades)

### 3.1 `roles`
- **Propósito:** Catálogo maestro de roles del sistema (`APR01`, `ESP01`, `ADM01`; `USU01` es anónimo y `PAR01` se modela en `participantes_investigacion`).
- **Atributos:** `id` (PK), `codigo` (único), `nombre`, `descripcion`, `creado_en`.
- **Claves:** PK: `id`; Única: `codigo`.
- **Relaciones y cardinalidad:** `roles (1) ── (0..N) perfiles_usuarios`.
- **Integridad:** Valores controlados al conjunto autorizado; sin eliminación en cascada si existen usuarios asignados.
- **Sensibilidad:** Baja (metadato interno).
- **Política de acceso:** Lectura para usuarios autenticados; escritura bloqueada en aplicación (solo migraciones/admin).
- **Retención:** Permanente durante el ciclo de vida del sistema.

### 3.2 `perfiles_usuarios`
- **Propósito:** Almacenar el perfil mínimo y rol asignado de cada cuenta autenticada en Supabase Auth.
- **Atributos:** `id` (PK, referencia lógica a `auth.users.id`), `rol_id` (FK → `roles`), `nombre_visible`, `estado_cuenta` (`activo`, `suspendido`, `eliminado`), `referencia_acreditacion_esp` (solo para `ESP01`, opcional), `preferencias_accesibilidad` (JSON: velocidad TTS, mostrar landmarks, alto contraste), `creado_en`, `actualizado_en`.
- **Claves:** PK: `id`; FK: `rol_id`.
- **Relaciones:** `1:N` con `consentimientos_privacidad`, `historial_mensajes`, `resultados_ejercicios`, `progreso_aprendizaje`, `auditoria_administrativa`, entre otras.
- **Integridad:** Por defecto al registrarse se asigna exclusivamente `APR01`; prohibido auto-modificar `rol_id` o `estado_cuenta`.
- **Sensibilidad:** Media (datos personales identificativos básicos).
- **Política de acceso:** Cada usuario lee/edita solo su `nombre_visible` y `preferencias_accesibilidad`; solo `ADM01` lista todos los perfiles y cambia `rol_id` o `estado_cuenta`.
- **Retención:** Mientras la cuenta esté activa; eliminación o anonimización tras solicitud de supresión (`CU20`) o inactividad prolongada definida en política final.

### 3.3 `consentimientos_privacidad`
- **Propósito:** Registrar la constancia de lectura/aceptación de cada versión del aviso de privacidad para usuarios autenticados (usuarios anónimos `USU01` lo guardan solo localmente en el navegador).
- **Atributos:** `id` (PK), `usuario_id` (FK → `perfiles_usuarios`), `version_aviso`, `aceptado` (booleano), `fecha_registro`, `origen` (`modal_inicial`, `registro`, `configuracion`).
- **Claves:** PK: `id`; FK: `usuario_id`.
- **Relaciones:** `perfiles_usuarios (1) ── (0..N) consentimientos_privacidad`.
- **Integridad:** `version_aviso` obligatorio; registro de solo inserción (histórico de versiones aceptadas).
- **Sensibilidad:** Media (evidencia legal de cumplimiento LOPDP).
- **Política de acceso:** Usuario lee sus propios registros e inserta aceptación; `ADM01` solo lectura para auditoría.
- **Retención:** Durante vigencia de la cuenta + plazo legal de respaldo probatorio (a validar jurídicamente según LOPDP).

### 3.4 `participantes_investigacion`
- **Propósito:** Identificar de forma seudonimizada a las personas adultas voluntarias (`PAR01`) que aportan muestras de LSEC al dataset propio.
- **Atributos:** `id` (PK), `codigo_seudonimo` (único, ej. `PART-0001`), `es_mayor_edad` (booleano, obligatorio `true`), `mano_dominante` (`derecha`, `izquierda`, `ambidiestra`, `no_especificada`), `experiencia_lsec` (`usuario_nativo_sordo`, `interprete_especialista`, `aprendiz_avanzado`, `otro`), `estado` (`activo`, `retirado`), `registrado_por` (FK → `perfiles_usuarios` con rol `ESP01`), `creado_en`.
- **Claves:** PK: `id`; Única: `codigo_seudonimo`; FK: `registrado_por`.
- **Relaciones:** `1:N` con `consentimientos_participacion`, `sesiones_captura`, `muestras_entrenamiento`, `solicitudes_derechos_datos`.
- **Integridad:** Restricción `CHECK (es_mayor_edad = true)` en el piloto; prohibido almacenar nombre completo, cédula, teléfono o correo electrónico en esta tabla (la tabla de correspondencia física/institucional, si existiera para ética académica, se custodia fuera de la base de datos web o bajo custodia institucional separada).
- **Sensibilidad:** Alta (participante de investigación académica).
- **Política de acceso:** Lectura e inserción restringidas a `ESP01` y `ADM01`; inaccesible para `USU01` y `APR01`.
- **Retención:** Plazo de duración del proyecto académico y archivo científico conforme a autorización expresa y LOPDP; actualización a `retirado` y borrado de muestras ante revocación.

### 3.5 `consentimientos_participacion`
- **Propósito:** Registrar de manera granular e independiente los consentimientos informados otorgados o revocados por cada `PAR01`.
- **Atributos:** `id` (PK), `participante_id` (FK → `participantes_investigacion`), `tipo_consentimiento` (`investigacion_academica`, `captura_landmarks`, `almacenamiento_imagen_privada`), `version_documento`, `otorgado` (booleano), `fecha_otorgamiento`, `fecha_revocacion` (nullable), `referencia_respaldo` (código de acta/formulario), `registrado_por` (FK → `perfiles_usuarios`).
- **Claves:** PK: `id`; FK: `participante_id`, `registrado_por`.
- **Relaciones:** `participantes_investigacion (1) ── (1..N) consentimientos_participacion`.
- **Integridad:** Para capturar landmarks se requiere registro activo (`otorgado = true` y `fecha_revocacion IS NULL`) en `investigacion_academica` y `captura_landmarks`; para subir imagen se requiere además `almacenamiento_imagen_privada` activo.
- **Sensibilidad:** Alta (respaldo jurídico LOPDP).
- **Política de acceso:** `ESP01` crea/consulta durante captura; `ADM01` consulta y registra revocaciones formales; nunca borrado silencioso sin trazabilidad.
- **Retención:** Conservación probatoria mínima exigida por normativa ecuatoriana e institución académica (pendiente de validación jurídica).

### 3.6 `categorias_senas`
- **Propósito:** Agrupar las señas de LSEC por categorías educativas y lingüísticas (ej. Alfabeto dactilológico estático, Numerales, Cortesía estática).
- **Atributos:** `id` (PK), `slug` (único), `nombre`, `descripcion`, `orden_visual`, `activa` (booleano), `creado_en`.
- **Claves:** PK: `id`; Única: `slug`.
- **Relaciones:** `categorias_senas (1) ── (0..N) catalogo_senas`.
- **Integridad:** `nombre` y `slug` obligatorios y únicos.
- **Sensibilidad:** Pública.
- **Política de acceso:** Lectura pública (`anon` y autenticados) para categorías activas; escritura exclusiva para `ESP01` y `ADM01`.
- **Retención:** Permanente.

### 3.7 `catalogo_senas`
- **Propósito:** Maestro de señas de la Lengua de Señas Ecuatoriana reconocibles o consultables en la plataforma.
- **Atributos:** `id` (PK), `categoria_id` (FK → `categorias_senas`), `codigo_clase` (único, estable para ML), `etiqueta_es` (texto en español), `descripcion_postura`, `numero_manos` (`1`, `2`), `es_estatica_validada` (booleano), `referencia_lsec` (referencia a diccionario FENASEC/CONADIS o dictamen especialista), `habilitada_para_ia` (booleano), `estado` (`borrador`, `publicada`, `archivada`), `validada_por` (FK → `perfiles_usuarios` `ESP01`), `creado_en`, `actualizado_en`.
- **Claves:** PK: `id`; Única: `codigo_clase`; FK: `categoria_id`, `validada_por`.
- **Relaciones:** `1:N` con `recursos_educativos`, `muestras_entrenamiento`, `ejercicios_aprendizaje`, `progreso_aprendizaje`.
- **Integridad:** No puede pasar a `publicada` o `habilitada_para_ia = true` sin `validada_por` (`ESP01`) y `es_estatica_validada = true`.
- **Sensibilidad:** Pública (solo filas con `estado = publicada`).
- **Política de acceso:** Lectura pública solo para `estado = publicada`; CRUD de borradores/publicación para `ESP01` y soporte `ADM01`.
- **Retención:** Permanente (se archiva en lugar de borrar para no romper linaje de datasets históricos).

### 3.8 `recursos_educativos`
- **Propósito:** Almacenar imágenes, ilustraciones, consejos o guías educativas validadas asociadas a cada seña del catálogo.
- **Atributos:** `id` (PK), `sena_id` (FK → `catalogo_senas`), `tipo_recurso` (`imagen`, `ilustracion`, `guia_textual`), `ruta_storage`, `texto_alternativo` (obligatorio para accesibilidad), `creditos_licencia`, `orden`, `publicado` (booleano), `creado_por` (FK → `perfiles_usuarios`), `creado_en`.
- **Claves:** PK: `id`; FK: `sena_id`, `creado_por`.
- **Relaciones:** `catalogo_senas (1) ── (0..N) recursos_educativos`.
- **Integridad:** `texto_alternativo` obligatorio y no vacío en recursos visuales (`RN22` / WCAG 2.2 AA).
- **Sensibilidad:** Pública cuando `publicado = true`.
- **Política de acceso:** Lectura pública si `publicado = true`; escritura exclusiva `ESP01` / `ADM01`.
- **Retención:** Mientras la seña o versión educativa se mantenga vigente.

### 3.9 `sesiones_captura`
- **Propósito:** Documentar las condiciones ambientales, técnicas y operativas de cada sesión de recolección de muestras propias.
- **Atributos:** `id` (PK), `participante_id` (FK → `participantes_investigacion`), `especialista_id` (FK → `perfiles_usuarios` `ESP01`), `condicion_iluminacion` (`alta`, `media`, `baja`, `natural`, `artificial`), `distancia_aproximada` (`cerca`, `media`, `lejos`), `tipo_dispositivo` (`desktop`, `movil_android`, `movil_ios`, `tablet`), `resolucion_camara`, `observaciones`, `iniciada_en`, `finalizada_en`.
- **Claves:** PK: `id`; FK: `participante_id`, `especialista_id`.
- **Relaciones:** `sesiones_captura (1) ── (0..N) muestras_entrenamiento`.
- **Integridad:** Requiere consentimiento activo del participante al momento de crear la sesión.
- **Sensibilidad:** Media-Alta (contexto de investigación).
- **Política de acceso:** Solo `ESP01` y `ADM01`.
- **Retención:** Asociada al ciclo de vida del dataset de investigación.

### 3.10 `muestras_entrenamiento`
- **Propósito:** Almacenar cada muestra individual (propia o proveniente de fuente pública LSEC verificada) con sus puntos de referencia, metadatos y estado de validación.
- **Atributos:** `id` (PK), `origen` (`propia`, `publica`), `fuente_publica_ref` (nombre/versión/licencia si `origen = publica`), `sesion_id` (FK nullable → `sesiones_captura`), `participante_id` (FK nullable → `participantes_investigacion`; obligatorio si `origen = propia`), `codigo_firmante_externo` (para partición por firmante en fuentes públicas), `firmante_verificado` (booleano; `false` si una fuente pública no identifica firmantes, bloqueando su inclusión en `test`/`val`), `sena_id` (FK → `catalogo_senas`), `mano_detectada` (`izquierda`, `derecha`, `ambas`), `esquema_caracteristicas_version` (ej. `v1`), `landmarks_json` (21×3 coordenadas por mano + handedness + versión de MediaPipe), `confianza_deteccion_mp`, `ruta_media_privada` (nullable; bucket privado solo si consentido/autorizado), `hash_contenido` (para detección de duplicados), `estado_validacion` (`pendiente_validacion`, `aprobada`, `rechazada`, `requiere_revision`, `revocada_eliminada`), `creado_en`.
- **Claves:** PK: `id`; FK: `sesion_id`, `participante_id`, `sena_id`.
- **Relaciones:** `1:N` con `validaciones_muestras` y `dataset_muestras`.
- **Integridad:** Si `origen = propia`, `participante_id` y `sesion_id` son obligatorios; si `ruta_media_privada` no es nulo en muestra propia, debe existir consentimiento `almacenamiento_imagen_privada` activo; `hash_contenido` indexado para detectar duplicados exactos.
- **Sensibilidad:** Alta (datos derivados de personas en investigación; media privada altamente sensible).
- **Política de acceso:** Estrictamente restringida por RLS a `ESP01` y `ADM01`; inaccesible a `USU01` y `APR01`.
- **Retención:** Durante el proyecto y archivo científico autorizado; eliminación inmediata del contenido (`landmarks_json` y objeto en Storage) ante revocación de `PAR01` (`RN20`).

### 3.11 `validaciones_muestras`
- **Propósito:** Registrar cada dictamen técnico y lingüístico emitido por un especialista `ESP01` sobre una muestra.
- **Atributos:** `id` (PK), `muestra_id` (FK → `muestras_entrenamiento`), `especialista_id` (FK → `perfiles_usuarios` `ESP01`), `decision` (`aprobada`, `rechazada`, `reetiquetada`, `requiere_revision`), `sena_anterior_id` (FK nullable → `catalogo_senas`), `sena_asignada_id` (FK → `catalogo_senas`), `motivo_rechazo` (catálogo controlado nullable), `observacion`, `validado_en`.
- **Claves:** PK: `id`; FK: `muestra_id`, `especialista_id`, `sena_anterior_id`, `sena_asignada_id`.
- **Relaciones:** `muestras_entrenamiento (1) ── (0..N) validaciones_muestras` (permite trazabilidad histórica y doble validación para concordancia inter-evaluador).
- **Integridad:** `motivo_rechazo` obligatorio cuando `decision = rechazada`.
- **Sensibilidad:** Media (auditoría científica).
- **Política de acceso:** Inserción y lectura por `ESP01`; lectura completa por `ADM01`.
- **Retención:** Permanente como evidencia de rigor científico (sin PII).

### 3.12 `versiones_dataset`
- **Propósito:** Registrar instantáneas inmutables y versionadas del dataset híbrido listo para entrenamiento y evaluación.
- **Atributos:** `id` (PK), `version_semver` (único, ej. `1.0.0`), `descripcion`, `fuentes_incluidas` (JSON con licencias y conteos propio/público), `total_clases`, `total_muestras`, `total_participantes`, `estrategia_particion` (ej. `70/15/15 por participante`), `checksum_sha256`, `estado` (`borrador`, `congelada`, `retirada`), `creado_por` (FK → `perfiles_usuarios` `ADM01`), `creado_en`, `congelado_en`.
- **Claves:** PK: `id`; Única: `version_semver`; FK: `creado_por`.
- **Relaciones:** `1:N` con `dataset_muestras` y `versiones_modelo`.
- **Integridad:** Una vez `estado = congelada`, sus filas asociadas en `dataset_muestras` no pueden modificarse.
- **Sensibilidad:** Baja-Media (metadatos agregados sin PII).
- **Política de acceso:** Gestión exclusiva `ADM01`; lectura permitida a `ESP01`.
- **Retención:** Permanente para reproducibilidad científica.

### 3.13 `dataset_muestras` *(Entidad de soporte de trazabilidad)*
- **Propósito:** Asociar exactamente qué muestras aprobadas integran cada versión congelada del dataset y a qué partición (`train`, `validation`, `test`) pertenecen.
- **Atributos:** `version_dataset_id` (PK/FK → `versiones_dataset`), `muestra_id` (PK/FK → `muestras_entrenamiento`), `particion` (`train`, `validation`, `test`), `grupo_participante` (código seudonimizado usado para verificar ausencia de fuga).
- **Claves:** PK compuesta: `(version_dataset_id, muestra_id)`.
- **Relaciones:** Resuelve `versiones_dataset (N) ── (M) muestras_entrenamiento`.
- **Integridad:** Regla validada en congelamiento: para un mismo `version_dataset_id`, un `grupo_participante` solo puede aparecer en una única `particion` (`RN16`).
- **Sensibilidad:** Media (linaje experimental).
- **Política de acceso:** Solo `ADM01` (lectura para `ESP01`).
- **Retención:** Permanente (si una muestra es revocada posteriormente, su `landmarks_json` se purga de `muestras_entrenamiento`, conservando solo el linaje anónimo histórico o marcando la versión como no reutilizable).

### 3.14 `versiones_modelo`
- **Propósito:** Gestionar el ciclo de vida, artefactos ONNX, umbrales y despliegue de los modelos entrenados.
- **Atributos:** `id` (PK), `version_semver` (único), `version_dataset_id` (FK → `versiones_dataset`), `algoritmo` (`random_forest`, `svm`, `mlp`, `keras_mlp`), `esquema_caracteristicas_version`, `hiperparametros_json`, `semilla_aleatoria`, `umbral_confianza`, `umbral_margen`, `ruta_onnx_storage`, `manifiesto_clases_json`, `tamano_bytes`, `checksum_sha256`, `estado` (`candidato`, `activo_produccion`, `archivado`, `obsoleto`), `registrado_por` (FK → `perfiles_usuarios` `ADM01`), `creado_en`, `activado_en`.
- **Claves:** PK: `id`; Única: `version_semver`; FK: `version_dataset_id`, `registrado_por`.
- **Relaciones:** `versiones_dataset (1) ── (0..N) versiones_modelo`; `versiones_modelo (1) ── (0..N) metricas_experimentales`.
- **Integridad:** Índice único parcial asegurando como máximo **un** registro con `estado = activo_produccion` (`RN18`); `tamano_bytes > 0`; `checksum_sha256` obligatorio de 64 caracteres hex.
- **Sensibilidad:** Pública en lectura restringida (solo manifiesto y ruta del modelo con `estado = activo_produccion` para descarga de la PWA); gestión restringida a `ADM01`.
- **Política de acceso:** Lectura del modelo activo para `anon`/autenticados; lectura completa para `ESP01`/`ADM01`; escritura exclusiva `ADM01`.
- **Retención:** Permanente para trazabilidad y capacidad de *rollback*.

### 3.15 `metricas_experimentales`
- **Propósito:** Almacenar de forma estructurada los resultados cuantitativos reales obtenidos en validación cruzada, conjunto de prueba (participantes no vistos), prueba con señas desconocidas y benchmark en navegador.
- **Atributos:** `id` (PK), `version_modelo_id` (FK → `versiones_modelo`), `conjunto_evaluado` (`validacion_cruzada`, `prueba_holdout`, `desconocidas_ood`, `benchmark_navegador`), `accuracy`, `precision_macro`, `recall_macro`, `f1_macro`, `tasa_aceptacion_desconocidas_far`, `tasa_rechazo_validas_frr`, `latencia_inferencia_ms`, `tiempo_total_reconocimiento_ms`, `matriz_confusion_json`, `metricas_por_clase_json`, `entorno_ejecucion_json`, `registrado_en`.
- **Claves:** PK: `id`; FK: `version_modelo_id`.
- **Relaciones:** `versiones_modelo (1) ── (0..N) metricas_experimentales`.
- **Integridad:** Métricas en rangos válidos (`0..1` para tasas/F1/accuracy; `>= 0` para latencias).
- **Sensibilidad:** Baja (resultados científicos).
- **Política de acceso:** Lectura para `ADM01` y `ESP01`; escritura exclusiva `ADM01`.
- **Retención:** Permanente.

### 3.16 `ejercicios_aprendizaje`
- **Propósito:** Definir los ejercicios y bloques de práctica de señas estáticas disponibles para los aprendices (`APR01`).
- **Atributos:** `id` (PK), `sena_id` (FK → `catalogo_senas`), `titulo`, `instruccion`, `nivel_dificultad` (`basico`, `intermedio`), `tipo_ejercicio` (`reconocimiento_camara`, `identificacion_visual`), `activo` (booleano), `creado_por` (FK → `perfiles_usuarios` `ESP01`), `creado_en`.
- **Claves:** PK: `id`; FK: `sena_id`, `creado_por`.
- **Relaciones:** `catalogo_senas (1) ── (0..N) ejercicios_aprendizaje`; `ejercicios_aprendizaje (1) ── (0..N) resultados_ejercicios`.
- **Integridad:** Solo puede estar `activo = true` si la seña asociada está `publicada`.
- **Sensibilidad:** Baja.
- **Política de acceso:** Lectura para `APR01`, `ESP01`, `ADM01`; escritura para `ESP01` y `ADM01`.
- **Retención:** Permanente (desactivable sin perder historial).

### 3.17 `resultados_ejercicios`
- **Propósito:** Registrar el desempeño de cada intento completado por un aprendiz (`APR01`) en el modo práctica.
- **Atributos:** `id` (PK), `usuario_id` (FK → `perfiles_usuarios`), `ejercicio_id` (FK → `ejercicios_aprendizaje`), `acertado` (booleano), `intentos`, `confianza_alcanzada` (nullable), `uso_pista` (booleano), `duracion_segundos`, `completado_en`, `id_local_sincronizacion` (único para idempotencia offline).
- **Claves:** PK: `id`; FK: `usuario_id`, `ejercicio_id`.
- **Relaciones:** `perfiles_usuarios (1) ── (0..N) resultados_ejercicios`.
- **Integridad:** No almacena imágenes ni landmarks del intento; `intentos >= 1`.
- **Sensibilidad:** Media (datos de actividad personal del aprendiz).
- **Política de acceso:** RLS estricto: cada `APR01` solo lee e inserta sus propios resultados; borrado en cascada al eliminar cuenta.
- **Retención:** Mientras la cuenta de `APR01` esté activa; eliminación inmediata a solicitud del titular.

### 3.18 `progreso_aprendizaje`
- **Propósito:** Mantener el resumen agregado del avance de cada `APR01` por cada seña practicada.
- **Atributos:** `usuario_id` (PK/FK → `perfiles_usuarios`), `sena_id` (PK/FK → `catalogo_senas`), `total_intentos`, `total_aciertos`, `tasa_acierto`, `nivel_dominio` (`inicial`, `en_progreso`, `dominada`), `ultima_practica_en`.
- **Claves:** PK compuesta: `(usuario_id, sena_id)`.
- **Relaciones:** `perfiles_usuarios (1) ── (0..N) progreso_aprendizaje`; `catalogo_senas (1) ── (0..N) progreso_aprendizaje`.
- **Integridad:** `total_aciertos <= total_intentos`.
- **Sensibilidad:** Media.
- **Política de acceso:** RLS estricto por `usuario_id = auth.uid()`.
- **Retención:** Vinculada a la cuenta de `APR01`; borrado completo en eliminación de cuenta.

### 3.19 `historial_mensajes`
- **Propósito:** Almacenar mensajes guardados de manera estrictamente voluntaria (*opt-in*) por usuarios autenticados que activen sincronización (para `USU01` existe exclusivamente en IndexedDB local).
- **Atributos:** `id` (PK), `usuario_id` (FK → `perfiles_usuarios`), `contenido_texto`, `etiqueta_opcional`, `creado_en`.
- **Claves:** PK: `id`; FK: `usuario_id`.
- **Relaciones:** `perfiles_usuarios (1) ── (0..N) historial_mensajes`.
- **Integridad:** Longitud máxima acotada (ej. 500 caracteres); nunca se inserta automáticamente sin acción explícita del usuario.
- **Sensibilidad:** Media-Alta (comunicaciones personales del usuario).
- **Política de acceso:** RLS estricto: únicamente el propietario (`usuario_id = auth.uid()`) puede leer, insertar y eliminar; ni `ESP01` ni `ADM01` consultan el contenido en operación normal.
- **Retención:** Bajo control total del usuario (borrado inmediato individual o total; borrado en cascada al cerrar cuenta).

### 3.20 `auditoria_administrativa`
- **Propósito:** Proveer una bitácora inmutable de acciones críticas de seguridad, gobernanza de roles, datasets, modelos y atención de derechos ARCO+P.
- **Atributos:** `id` (PK), `actor_usuario_id` (FK → `perfiles_usuarios`), `accion` (catálogo: `cambio_rol`, `activar_modelo`, `rollback_modelo`, `congelar_dataset`, `atender_arco`, `suspender_cuenta`), `entidad_afectada`, `entidad_id`, `detalle_json` (sin datos personales sensibles innecesarios), `motivo`, `registrado_en`.
- **Claves:** PK: `id`; FK: `actor_usuario_id`.
- **Relaciones:** `perfiles_usuarios (1) ── (0..N) auditoria_administrativa`.
- **Integridad:** Tabla estrictamente *append-only* (solo `INSERT`, prohibidos `UPDATE` y `DELETE` vía RLS y permisos de BD).
- **Sensibilidad:** Media-Alta (seguridad y rendición de cuentas).
- **Política de acceso:** Inserción mediante funciones controladas de servidor; lectura exclusiva para `ADM01`.
- **Retención:** Mínimo durante todo el ciclo del proyecto y plazo de conservación probatoria aplicable.

### 3.21 `solicitudes_derechos_datos` *(Entidad de soporte LOPDP)*
- **Propósito:** Registrar, dar seguimiento y documentar la resolución de solicitudes ARCO+P (acceso, rectificación, eliminación, oposición, portabilidad y revocación de consentimiento) de usuarios y participantes `PAR01`.
- **Atributos:** `id` (PK), `codigo_seguimiento` (único), `usuario_id` (FK nullable → `perfiles_usuarios`), `participante_id` (FK nullable → `participantes_investigacion`), `tipo_derecho` (`acceso`, `rectificacion`, `eliminacion`, `oposicion`, `portabilidad`, `revocacion_consentimiento`), `estado` (`recibida`, `en_proceso`, `completada`, `rechazada_justificada`), `resumen_resolucion`, `atendida_por` (FK nullable → `perfiles_usuarios` `ADM01`), `solicitada_en`, `resuelta_en`.
- **Claves:** PK: `id`; Única: `codigo_seguimiento`.
- **Relaciones:** Vinculada a `perfiles_usuarios` y/o `participantes_investigacion`.
- **Integridad:** Al menos uno de `usuario_id` o `participante_id` debe estar presente.
- **Sensibilidad:** Alta (cumplimiento legal LOPDP).
- **Política de acceso:** El titular autenticado ve sus propias solicitudes; `ADM01` gestiona y cierra solicitudes con registro automático en `auditoria_administrativa`.
- **Retención:** Plazo probatorio legal de cumplimiento LOPDP (pendiente de validación jurídica).
