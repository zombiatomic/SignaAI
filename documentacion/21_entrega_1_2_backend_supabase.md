# 21. Entrega 1.2 – Infraestructura Backend y Base de Datos Supabase

**Proyecto:** Signa AI – *Conectando personas, eliminando barreras.*  
**Fase / Entrega:** Fase 1 – Fundaciones del Sistema · Entrega 1.2  
**Línea base de partida:** Commit `526873f` *(validación real ejecutada en `871383d` / `2f7de1b`; remediación `T1.2-03` en `f803370`)*  
**Estado real de la entrega:** **CERRADA Y APROBADA FORMALMENTE EN SU ALCANCE TÉCNICO (Prompt 07.8)** *(8 migraciones sincronizadas `000100`–`000750`, 21 tablas con RLS activo, 57 políticas RLS, 16 triggers, 23 funciones internas, 11 RPCs, 3 vistas `security_invoker`, 4 buckets privados sin SVG, 7 hallazgos SQL corregidos, `9/9` pruebas reales multi-rol históricas en `2f7de1b`, `5/5` pruebas anónimas reales con `vitest@4.1.12`, `43/43` Vitest, `5/5` Playwright con y sin Supabase, `npm ci` reproducible, `0` vulnerabilidades en `npm audit` y Compuerta 3.1 intacta; evidencias `01`–`04` en [documentacion/evidencias/entrega_1_2/](evidencias/entrega_1_2/01_migraciones_y_sql07.md)). **Salvedades:** las 4 pruebas autenticadas no fueron repetidas bajo Vitest 4 y quedan pendientes si se activan los flujos opcionales de autenticación; no se declara certificación para producción.*

---

## 1. Objetivo de la Entrega y Requisitos Asociados

Construir la infraestructura backend versionada, segura y modular de Signa AI sobre **Supabase (PostgreSQL + RLS + preparación Auth + Storage privado)** preservando íntegramente el frontend validado en la Entrega 1.1 (`ae98759`), el bloqueo de las 8 rutas protegidas y la operación local sin requerir Supabase configurado.

### Requisitos asociados directamente
- **Requisitos No Funcionales:** `RNF01` (RLS obligatorio en servidor), `RNF02` (TLS, cero secretos, `.env.example` y entornos dev/prod separados), `RNF03` (Storage privado, validación MIME/tamaño, URLs firmadas ≤ 15 min), `RNF04` (bitácora de auditoría controlada), `RNF06` (privacidad por diseño LOPDP, seudonimización y trazabilidad de consentimientos/revocación), `RNF19` (TypeScript estricto y servicios modulares), `RNF21` (integridad y validación lingüística de datos), `RNF22`–`RNF24` (soporte reproducible de versiones SemVer, SHA-256, esquema de características evolucionable y trazabilidad).
- **Soporte de datos y servicios de consulta para RF:** soporte relacional completo para `RF01`–`RF04` y `RF15`–`RF32`; servicios TypeScript de esta entrega acotados a lectura controlada de catálogo autorizado, recursos publicados, metadatos del modelo activo y utilidades restringidas de Storage. **No se activan** flujos definitivos de autenticación (Entrega 1.3), cámara, MediaPipe, ONNX ni captura real.

---

## 2. Arquitectura Backend Implementada

```mermaid
flowchart TB
    FE["Frontend React + TS\n(src/services/supabase/)"] -->|"Solo variables públicas\nVITE_SUPABASE_URL + PUBLISHABLE/ANON KEY"| API["Supabase PostgREST / Storage API"]
    API --> VIEWS["Vistas públicas security_invoker\nv_catalogo_senas_publico\nv_recursos_educativos_publicos\nv_modelo_activo_publico"]
    API --> RPCS["RPCs transaccionales SECURITY DEFINER\n(admin_* / especialista_validar_muestra)"]
    API --> STORAGE["Supabase Storage\n4 buckets privados + RLS storage.objects"]
    VIEWS --> TABLES["Esquema public\n21 tablas con RLS activo + privilegios por columna"]
    RPCS --> PRIVATE["Esquema privado private_signa\n(NO expuesto por API)\nHelpers estado activo, Compuerta 3.1 y auditoría"]
    RPCS --> TABLES
    PRIVATE --> TABLES
```

- **Esquema privado `private_signa`:** no expuesto por PostgREST (`supabase/config.toml` expone solo `["public"]`). Aloja los helpers de seguridad (`current_active_role`, `is_active_user`, `has_active_role`, `is_gate31_capture_enabled`, `participante_tiene_consentimiento_activo`, `registrar_auditoria`) todos con `SECURITY DEFINER` y `SET search_path = ''`.
- **Degradación elegante sin Supabase:** si no existen variables en `.env.local`, `getSupabaseClient()` devuelve `null` y los servicios devuelven `{ ok: false, error: { code: 'NOT_CONFIGURED' } }` sin simular éxitos ni lanzar errores no controlados; `/acerca-de` muestra un aviso informativo claro.

---

## 3. Modelo Entidad-Relación Actualizado (21 Entidades Aprobadas)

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
    PERFILES_USUARIOS ||--o{ VERSIONES_MODELO : "registra_ADM01"
    PERFILES_USUARIOS ||--o{ AUDITORIA_ADMINISTRATIVA : "ejecuta_ADM01"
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

    SESIONES_CAPTURA ||--o{ MUESTRAS_ENTRENAMIENTO : "coherencia_sesion_participante"
    MUESTRAS_ENTRENAMIENTO ||--o{ VALIDACIONES_MUESTRAS : "recibe"
    MUESTRAS_ENTRENAMIENTO ||--o{ DATASET_MUESTRAS : "integra"
    VERSIONES_DATASET ||--o{ DATASET_MUESTRAS : "congela"
    VERSIONES_DATASET ||--o{ VERSIONES_MODELO : "entrena"
    VERSIONES_MODELO ||--o{ METRICAS_EXPERIMENTALES : "reporta"
    EJERCICIOS_APRENDIZAJE ||--o{ RESULTADOS_EJERCICIOS : "registra"
```

---

## 4. Inventario y Diccionario de Datos de las 21 Entidades

Distribución exacta conforme a [08_modelo_datos.md](08_modelo_datos.md): **10 entidades operativas y educativas + 9 entidades de investigación, dataset e IA + 2 entidades de gobernanza y LOPDP = 21 entidades**.

| # | Dominio | Entidad | PK | Relaciones y políticas `ON DELETE` | Controles clave implementados |
|---:|---|---|---|---|---|
| 1 | Operativo/Edu (1/10) | `roles` | `id` (`SMALLINT`) | `1:N` `perfiles_usuarios` (`RESTRICT`) | `CHECK (codigo IN ('APR01','ESP01','ADM01'))`; solo lectura `authenticated` activo. |
| 2 | Operativo/Edu (2/10) | `perfiles_usuarios` | `id` (`UUID` → `auth.users`) | `auth.users` (`RESTRICT`); `roles` (`RESTRICT`) | Trigger alta forzada `APR01`; sin `UPDATE` directo a `rol_id`/`estado_cuenta`; protección con `pg_advisory_xact_lock` del último `ADM01`. |
| 3 | Operativo/Edu (3/10) | `consentimientos_privacidad` | `id` (`UUID`) | `perfiles_usuarios` (`CASCADE`) | Histórico `INSERT`-only para usuarios activos; `ADM01` solo lectura. |
| 4 | Operativo/Edu (4/10) | `categorias_senas` | `id` (`UUID`) | `1:N` `catalogo_senas` (`RESTRICT`) | Lectura pública solo `activa = true`; escritura `ESP01`/`ADM01`. |
| 5 | Operativo/Edu (5/10) | `catalogo_senas` | `id` (`UUID`) | `categorias_senas` (`RESTRICT`), `validada_por` (`RESTRICT`) | `RN09`: `publicada` o `habilitada_para_ia` exige `validada_por` (`ESP01` activo) y `es_estatica_validada = true`. `anon` no ve `validada_por`. |
| 6 | Operativo/Edu (6/10) | `recursos_educativos` | `id` (`UUID`) | `catalogo_senas` (`RESTRICT`), `creado_por` (`RESTRICT`) | `RN22`: `texto_alternativo` obligatorio en recursos visuales; ruta validada sin SVG ni `..`; `anon` solo publicados de señas publicadas y sin `creado_por`. |
| 7 | Operativo/Edu (7/10) | `ejercicios_aprendizaje` | `id` (`UUID`) | `catalogo_senas` (`RESTRICT`), `creado_por` (`RESTRICT`) | Trigger exige seña `publicada` para `activo = true`; inaccesible a `anon`. |
| 8 | Operativo/Edu (8/10) | `resultados_ejercicios` | `id` (`UUID`) | `perfiles_usuarios` (`CASCADE`), `ejercicios_aprendizaje` (`RESTRICT`) | Idempotencia offline `UNIQUE(usuario_id, id_local_sincronizacion)`; aislamiento estricto por `APR01` activo. |
| 9 | Operativo/Edu (9/10) | `progreso_aprendizaje` | `(usuario_id, sena_id)` | `perfiles_usuarios` (`CASCADE`), `catalogo_senas` (`RESTRICT`) | `total_aciertos <= total_intentos`; aislamiento estricto por `APR01` activo. |
| 10 | Operativo/Edu (10/10) | `historial_mensajes` | `id` (`UUID`) | `perfiles_usuarios` (`CASCADE`) | Máx. 500 caracteres; exclusivo del propietario activo (inaccesible incluso para `ESP01` y `ADM01`). |
| 11 | Investigación/IA (1/9) | `participantes_investigacion` | `id` (`UUID`) | `registrado_por` (`RESTRICT`) | `RN06`: `es_mayor_edad = true`; `RN07`: `^PART-[0-9]{4,}$`; bloqueado en `INSERT` por Compuerta 3.1. |
| 12 | Investigación/IA (2/9) | `consentimientos_participacion` | `id` (`UUID`) | `participantes_investigacion` (`RESTRICT`), `registrado_por` (`RESTRICT`) | `RN05`: 3 tipos granulares; inmutabilidad de campos de otorgamiento; bloqueado en `INSERT` por Compuerta 3.1. |
| 13 | Investigación/IA (3/9) | `sesiones_captura` | `id` (`UUID`) | `UNIQUE (id, participante_id)`; `participantes` (`RESTRICT`), `especialista_id` (`RESTRICT`) | Exige `ESP01` activo, Compuerta 3.1 y consentimientos activos de `investigacion_academica` + `captura_landmarks`. |
| 14 | Investigación/IA (4/9) | `muestras_entrenamiento` | `id` (`UUID`) | FK compuesta `(sesion_id, participante_id) → sesiones_captura` (`RESTRICT`); `catalogo_senas` (`RESTRICT`) | Garantiza coherencia participante/sesión; fuerza estado inicial `pendiente_validacion`; `UPDATE` directo revocado; verifica consentimiento imagen (`RN08`); protege muestras en dataset congelado. |
| 15 | Investigación/IA (5/9) | `validaciones_muestras` | `id` (`UUID`) | `muestras_entrenamiento` (`RESTRICT`), `especialista_id` (`RESTRICT`), señas (`RESTRICT`) | Inserción solo vía RPC `especialista_validar_muestra`; motivo obligatorio en rechazos; `UPDATE`/`DELETE` bloqueados. |
| 16 | Investigación/IA (6/9) | `versiones_dataset` | `id` (`UUID`) | `creado_por` (`RESTRICT`) | SemVer, SHA-256 64 hex, congelamiento atómico auditado e inmutabilidad científica posterior. |
| 17 | Investigación/IA (7/9) | `dataset_muestras` | `(version_dataset_id, muestra_id)` | `versiones_dataset` (`RESTRICT`), `muestras_entrenamiento` (`RESTRICT`) | Derivación en servidor de `grupo_participante`; `pg_advisory_xact_lock` anti-carrera; bloquea firmante repetido entre particiones y prohíbe `firmante_verificado = false` en `validation`/`test` (`RN16`). |
| 18 | Investigación/IA (8/9) | `versiones_modelo` | `id` (`UUID`) | `versiones_dataset` (`RESTRICT`), `registrado_por` (`RESTRICT`) | Índice único parcial `uq_versiones_modelo_un_activo`; activación/rollback solo vía RPC transaccional sobre dataset `congelada` con métricas reales; `anon` solo ve columnas públicas. |
| 19 | Investigación/IA (9/9) | `metricas_experimentales` | `id` (`UUID`) | `versiones_modelo` (`RESTRICT`) | Rangos `0..1` en tasas/accuracy/F1/FAR/FRR y `>= 0` en latencias; validación JSONB de `calibracion.{ece, brier_score}`; sin `UPDATE`/`DELETE`. |
| 20 | Gobernanza (1/2) | `auditoria_administrativa` | `id` (`UUID`) | `actor_usuario_id` (`RESTRICT`) | Inserción solo desde `private_signa.registrar_auditoria` dentro de RPCs `ADM01`; `actor_usuario_id := auth.uid()`; rechaza claves PII; `UPDATE`/`DELETE` bloqueados por RLS, privilegios y trigger. |
| 21 | Gobernanza (2/2) | `solicitudes_derechos_datos` | `id` (`UUID`) | `usuario_id` (`SET NULL`), `participante_id` (`RESTRICT`), `atendida_por` (`RESTRICT`) | `CHECK (usuario_id IS NOT NULL OR participante_id IS NOT NULL OR estado = 'completada')` para preservar respaldo probatorio LOPDP tras cierre de cuenta; atención vía RPC auditado. |

### Consistencia con `10_estrategia_inteligencia_artificial.md` y discrepancia documentada
Al contrastar [08_modelo_datos.md](08_modelo_datos.md) con [10_estrategia_inteligencia_artificial.md](10_estrategia_inteligencia_artificial.md) (actualizado en la auditoría `17_auditoria_fase_0.md`):
- **Cubiertos con columnas escalares aprobadas:** `umbral_confianza`, `umbral_margen`, `esquema_caracteristicas_version` (`TEXT` flexible para evolucionar la hipótesis `v1` de 133 vars), `conjunto_evaluado = 'desconocidas_ood'`, `tasa_aceptacion_desconocidas_far`, `tasa_rechazo_validas_frr` y `checksum_sha256`.
- **Discrepancia identificada (3 atributos sin columna escalar dedicada en `08_modelo_datos.md`):** `umbral_entropia` ($\tau_{entropia}$) en `versiones_modelo`, y `Expected Calibration Error (ECE)` + `Brier Score` en `metricas_experimentales`.
- **Fuente canónica y validación adoptada sin alterar las columnas aprobadas (SQL-05):**
  - **`umbral_entropia`:** la fuente canónica en tiempo de inferencia es `versiones_modelo.manifiesto_clases_json -> 'umbral_entropia'` (tipo JSON `number`, rango `[0, 10]`, cubriendo entropía de Shannon en *nats*, *bits* o entropía normalizada para $K \le 30$ clases, validado por `chk_modelo_manifiesto_entropia_json` y [modelMetadataService.ts](../src/services/supabase/modelMetadataService.ts)). Si `hiperparametros_json` también registra `umbral_entropia`, `chk_modelo_umbral_entropia_coherente` exige presencia en `manifiesto_clases_json` e **igualdad numérica exacta** entre ambos.
  - **`ECE` y `Brier Score`:** almacenados en `metricas_experimentales.entorno_ejecucion_json -> 'calibracion' -> {'ece', 'brier_score'}` validados en rango `[0, 1]` (`chk_metricas_calibracion_ece_brier`). Definición adoptada: `ECE` (Expected Calibration Error en $[0, 1]$, menor es mejor) y `Brier Score` multiclase normalizado en $[0, 1]$ (dividido por $K$ o sobre vector de probabilidades calibradas).
- **Propuesta aditiva opcional (migración `0008`, NO ejecutada todavía):** evaluar antes de la Fase 4 si conviene promover `umbral_entropia`, `ece` y `brier_score` a columnas escalares dedicadas.

### Correcciones preventivas de seguridad aplicadas antes de migración remota (`SQL-01` a `SQL-06`)

| ID | Corrección aplicada |
|---|---|
| **SQL-01** | `fn_guard_perfiles_usuarios` dejó de consultar `current_user` (siempre `postgres` en `SECURITY DEFINER`); ahora diferencia contexto API (`auth.uid()`, `request.jwt.claim.role` y `request.jwt.claims` para compatibilidad PostgREST v11/v12+) de sesiones directas de bootstrap (`session_user IN ('postgres','supabase_admin','supabase_auth_admin')`) y exige `ADM01` activo + `signa.internal_rpc`. |
| **SQL-02** | Todas las llamadas a bloqueos transaccionales usan `pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(..., 0))` (64 bits nativo `bigint`), con orden determinista de adquisición (advisory lock antes de `FOR UPDATE`) en cambio de roles, protección del último `ADM01`, particiones `dataset_muestras` y activación/rollback de modelos. |
| **SQL-03** | Los 6 RPCs guardan y restauran `signa.internal_rpc` (`v_prev_rpc_ctx`) incluso ante excepciones (`EXCEPTION WHEN others`), los triggers revalidan el rol activo (`ESP01`/`ADM01`), y `REVOKE ALL ON ALL FUNCTIONS IN SCHEMA private_signa FROM PUBLIC, anon, authenticated` se ejecuta al final de `0004` cubriendo helpers y triggers. |
| **SQL-04** | Se restringió `GRANT SELECT` por columna tanto para `anon` como para `authenticated` en `versiones_modelo`, `catalogo_senas` y `recursos_educativos` (bloqueando que `APR01` lea `registrado_por`, `hiperparametros_json`, `semilla_aleatoria`, `validada_por` o `creado_por`), conservando las 3 vistas `security_invoker = true` y añadiendo 3 RPCs de lectura exclusiva para `ESP01`/`ADM01` (`staff_listar_catalogo_senas`, `staff_listar_recursos_educativos`, `staff_listar_versiones_modelo`). |
| **SQL-05** | Se definió `manifiesto_clases_json -> 'umbral_entropia'` como fuente canónica con `CHECK` de rango `[0, 10]` y restricción de igualdad exacta frente a `hiperparametros_json -> 'umbral_entropia'`, sincronizada con `extractEntropyThreshold`. |
| **SQL-06** | Se añadió `trg_recursos_educativos_guard` (impide eliminar recursos `publicado = true`, alterar su `ruta_storage` o despublicarlos sin `ADM01`), se bloqueó `DELETE` físico en `versiones_modelo` (`MODELO_NO_ELIMINABLE_RN18`) y se endurecieron `0005` y `0006` para bloquear sustitución `DELETE` + `INSERT` en recursos publicados y modelos `activo_produccion` o `archivado`. |
| **SQL-07** | **Hallazgo runtime en PostgreSQL 17 (`ERROR 42883`):** `pg_catalog.nullif(...)` en `private_signa.fn_guard_perfiles_usuarios()` bloqueaba `UPDATE` sobre `perfiles_usuarios` porque `NULLIF` es una expresión SQL reservada y no una función de `pg_catalog`. Corregido mediante migración *forward-only* [20261217000750_fix_nullif_perfiles_guard.sql](../supabase/migrations/20261217000750_fix_nullif_perfiles_guard.sql) (commit `871383d`), preservando `SECURITY DEFINER`, `search_path = ''`, propietario `postgres` y ACL `postgres=X/postgres`, más prueba estática anti-regresión y prueba funcional real de `UPDATE`. |

---

## 5. Migraciones SQL Versionadas (`supabase/migrations/`)

Todas las migraciones son reproducibles, ordenadas y **no contienen SQL destructivo** (`DROP TABLE` ni `TRUNCATE`):

1. [20261217000100_extensions_and_types.sql](../supabase/migrations/20261217000100_extensions_and_types.sql): `pgcrypto` y esquema interno `private_signa`.
2. [20261217000200_tables_and_relations.sql](../supabase/migrations/20261217000200_tables_and_relations.sql): creación de las 21 entidades y claves foráneas (incluyendo `fk_muestras_sesion_participante`).
3. [20261217000300_constraints_and_indexes.sql](../supabase/migrations/20261217000300_constraints_and_indexes.sql): restricciones `CHECK`, unicidad parcial de modelo activo (`uq_versiones_modelo_un_activo`) e índices.
4. [20261217000400_functions_and_triggers.sql](../supabase/migrations/20261217000400_functions_and_triggers.sql): helpers `SECURITY DEFINER` (`SET search_path = ''`), bloqueo Compuerta 3.1, 15 triggers de integridad y 8 RPCs transaccionales controlados.
5. [20261217000500_rls_policies.sql](../supabase/migrations/20261217000500_rls_policies.sql): RLS habilitado en las 21 tablas, privilegios SQL por columna, 3 vistas públicas `security_invoker = true` y políticas explícitas por rol activo.
6. [20261217000600_storage_buckets_and_policies.sql](../supabase/migrations/20261217000600_storage_buckets_and_policies.sql): 4 buckets privados sin SVG y políticas RLS sobre `storage.objects` sin `UPDATE`.
7. [20261217000700_seed_technical_catalog.sql](../supabase/migrations/20261217000700_seed_technical_catalog.sql): semilla mínima exclusiva de los 3 roles técnicos (`APR01`, `ESP01`, `ADM01`).

### Notas de integridad y gobernanza críticas
- **Auditoría frente a propietarios de BD:** las políticas RLS, la revocación de `INSERT`/`UPDATE`/`DELETE` a `anon`/`authenticated` y el trigger `trg_auditoria_append_only` bloquean cualquier manipulación ordinaria desde la API o desde cuentas `ADM01`. Sin embargo, **no se afirma inmutabilidad absoluta frente a superusuarios o propietarios de infraestructura PostgreSQL**, quienes técnicamente conservan facultades administrativas de motor; el control institucional se refuerza con respaldos externos y mínimo acceso al panel de proyecto.
- **Eliminación de cuentas (`ON DELETE`):** `perfiles_usuarios.id` utiliza `ON DELETE RESTRICT` hacia `auth.users(id)` para evitar rupturas de linaje o auditoría; el RPC `admin_cambiar_estado_cuenta(..., 'eliminado', ...)` purga de inmediato `historial_mensajes`, `resultados_ejercicios` y `progreso_aprendizaje` y anonimiza el perfil (`estado_cuenta = 'eliminado'`, `nombre_visible = 'Cuenta eliminada'`), bloqueando de inmediato cualquier JWT emitido previamente.
- **Revocación de consentimiento `PAR01` (`RN20`):** el RPC `admin_revocar_participante_muestras` marca revocados todos los consentimientos activos, cambia al participante a `retirado`, purga `landmarks_json` y `ruta_media_privada` pasando las muestras a `revocada_eliminada` (con borrado complementario del objeto en `muestras-privadas`), marca como `retirada` cualquier versión congelada de dataset afectada para impedir su reutilización y deja constancia auditada de que modelos `.onnx` previamente congelados requieren reentrenamiento en una nueva versión.
- **Creación segura del primer administrador (`ADM01`) sin credenciales predeterminadas:** no existen usuarios ni contraseñas precargadas en migraciones. El responsable institucional crea una cuenta real verificada en Supabase Auth (la cual nace automáticamente como `APR01` por `trg_auth_users_create_profile`) y, únicamente desde el SQL Editor autenticado como rol propietario `postgres` en el panel de Supabase, ejecuta la promoción inicial con `UPDATE public.perfiles_usuarios SET rol_id = (SELECT id FROM public.roles WHERE codigo = 'ADM01') WHERE id = '<UUID_VERIFICADO>';` registrando el acta institucional correspondiente. A partir de ese momento, toda gestión de roles opera mediante `admin_actualizar_rol_usuario`.

---

## 6. Matriz de Roles, RLS y Storage Privado

### 6.1 Separación entre RLS (filas) y privilegios de columnas / vistas
- El rol `anon` solo posee `GRANT SELECT` sobre columnas públicas específicas de `categorias_senas`, `catalogo_senas`, `recursos_educativos` y `versiones_modelo` (excluyendo `validada_por`, `creado_por`, `registrado_por`, `hiperparametros_json`, `semilla_aleatoria` y `version_dataset_id`).
- El frontend consulta exclusivamente las vistas `WITH (security_invoker = true)`: `v_catalogo_senas_publico`, `v_recursos_educativos_publicos` y `v_modelo_activo_publico`.
- Todas las políticas privadas y administrativas exigen `private_signa.is_active_user()` o `private_signa.has_active_role(...)`, bloqueando al instante cuentas `suspendido` o `eliminado` incluso con sesiones JWT todavía vigentes.

### 6.2 Buckets de Supabase Storage (4 buckets privados)

| Bucket | `public` | Límite | MIME permitidos | Controles RLS y protección |
|---|:---:|---|---|---|
| `recursos-educativos` | `false` | 2 MB | `image/png`, `image/jpeg`, `image/webp` | Lectura `anon`/`authenticated` solo si el objeto está enlazado a `recursos_educativos.publicado = true` de una seña `publicada`; `UPDATE` prohibido (anti-sustitución); `DELETE` solo `ADM01` si no está referenciado como publicado. |
| `recursos-pendientes` | `false` | 2 MB | `image/png`, `image/jpeg`, `image/webp` | Solo `ESP01`/`ADM01` activos; ruta `borradores/<sena_uuid>/<archivo>`. Inaccesible para `anon` y `APR01`. |
| `muestras-privadas` | `false` | 5 MB | `image/png`, `image/jpeg`, `image/webp` | Lectura solo `ESP01`/`ADM01` mediante **URL firmada temporal ≤ 15 min** (una URL firmada es un acceso temporal acotado y **no equivale a autorización permanente**). `INSERT` exige `ESP01` activo + Compuerta 3.1 habilitada + coherencia `<participante_id>/<sesion_id>` + 3 consentimientos activos. `UPDATE` prohibido. |
| `modelos-ia` | `false` | 5 MB | `application/octet-stream`, `application/json` | Lectura `anon`/`authenticated` solo de `ruta_onnx_storage` (o manifiesto) del único modelo `activo_produccion`; `INSERT` solo `ADM01`; `UPDATE` prohibido; `DELETE` bloqueado mientras esté activo. |

> **Nota sobre seguridad de archivos:** No se admite `image/svg+xml` en archivos subidos por usuarios para evitar XSS almacenado. Asimismo, **el tipo MIME declarado por el cliente no garantiza seguridad**; `storageService.ts` incorpora verificación preventiva de firma binaria (*magic bytes* PNG/JPEG/WebP) que deberá complementarse con validación en servidor antes de habilitar cargas en Fases 3 y 6.

---

## 7. Guía Segura con Supabase CLI (`npx supabase` v3.7.0, Windows PowerShell, sin Docker)

> **Seguridad:** No compartas contraseñas de base de datos, tokens de acceso ni claves `service_role` por el chat ni en Git. No contrates planes de pago (usa el **Free Tier**). La clave publicable (`VITE_SUPABASE_PUBLISHABLE_KEY`) **nunca** ejecuta migraciones DDL.

### Procedimiento paso a paso verificado con Supabase CLI `3.7.0`
> **Nota importante de compatibilidad CLI `3.7.0`:** En Supabase CLI `3.x`, comandos como `db push`, `migration list` y `gen types` apuntan a local por defecto y requieren explícitamente la bandera `--remote` (reemplazando `--linked` de CLI `2.x`) para operar sobre el proyecto remoto vinculado.

1. **Verificar versión de Supabase CLI sin instalar Docker:**
   ```powershell
   npx --yes supabase --version
   ```
   *(Verificado localmente: `3.7.0`).*
2. **Configurar `.env.local` solo con variables públicas del proyecto `signa-ai-dev`:**
   ```powershell
   Copy-Item .env.example .env.local
   ```
   Edita `.env.local` (ignorado por `.gitignore`) y asigna únicamente `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` (o `VITE_SUPABASE_ANON_KEY`) del proyecto de pruebas `signa-ai-dev`.
3. **Autenticar al propietario en el navegador seguro (sin pegar tokens en el chat):**
   ```powershell
   npx --yes supabase login
   ```
4. **Vincular exclusivamente el proyecto remoto de pruebas `signa-ai-dev`:**
   ```powershell
   npx --yes supabase link --project-ref TU_PROJECT_REF_DEV
   ```
   *(Ingresar la contraseña de PostgreSQL de `signa-ai-dev` únicamente en el prompt local de la terminal).*
5. **Consultar el historial remoto de migraciones (solo lectura):**
   ```powershell
   npx --yes supabase migration list --remote
   ```
6. **Simular la aplicación de migraciones antes de modificar nada (`--dry-run`):**
   ```powershell
   npx --yes supabase db push --remote --dry-run
   ```
7. **Aplicar las 7 migraciones en orden estricto (ÚNICAMENTE tras autorización expresa):**
   ```powershell
   npx --yes supabase db push --remote
   ```
8. **Generar y contrastar los tipos TypeScript contra el esquema realmente desplegado:**
   ```powershell
   npx --yes supabase gen types typescript --remote --schema public > supabase_types_check.ts
   ```
   *(Comparar contra `src/types/database.ts` y eliminar el archivo temporal tras la auditoría).*
9. **Ejecutar las pruebas reales de seguridad (con identidades sintéticas aisladas y manteniendo Compuerta 3.1 bloqueada):**
   - Ejecutar [supabase/verification/negative_rls_checks.sql](../supabase/verification/negative_rls_checks.sql) en SQL Editor de `signa-ai-dev` (se revierte automáticamente con `ROLLBACK`).
   - Configurar variables temporales de sesión en PowerShell (`$env:TEST_SUPABASE_URL`, `$env:TEST_SUPABASE_PUBLISHABLE_KEY` y cuentas sintéticas de prueba) y ejecutar `npm run test:supabase`.

### Recuperación y respaldos manuales (Free Tier sin backups automáticos)
- Respaldo lógico periódico del esquema/datos autorizados:
  `pg_dump --schema=public --schema=private_signa --no-owner --no-privileges "<CONEXION_SEGURA>" > respaldo_signa_YYYYMMDD.sql`
- Ante pausa por 7 días de inactividad del Free Tier, restaurar el proyecto desde el Dashboard de Supabase (retención sin pérdida documentada en [16_riesgos_limitaciones.md](16_riesgos_limitaciones.md)).
- Nunca ejecutar `DROP TABLE`, `TRUNCATE` ni `supabase db reset` sobre bases de datos remotas existentes.

### Auditoría de dependencias vulnerables (`devDependencies` – Tarea `T1.2-03` – **RESUELTA**)
En la auditoría inicial (`2f7de1b`), `npm audit --json` reportó **0 vulnerabilidades en producción** (20 dependencias) y **3 vulnerabilidades en `devDependencies`** bajo `vitest@3.2.7` (`@vitest/mocker` `GHSA-82fw-gwwq-j7x9`, `GHSA-qxg6-89mg-rqv8` y `tinypool` `GHSA-5gmw-xhrv-c9v3`, `GHSA-85c8-ppgw-ccpr`).

En el **PROMPT 07.7** se resolvió `T1.2-03` de forma controlada sin usar `npm audit fix --force` ni tocar dependencias ajenas:
- Se actualizó exclusivamente `vitest` de `^3.0.5` (`3.2.7`) a **`^4.1.12` (`4.1.12`)**, la versión estable mínima compatible con `vite@6.4.6` (`^6.0.0 || ^7.0.0 || ^8.0.0`) y Node.js (`^20.0.0 || ^22.0.0 || >=24.0.0`), lo que actualizó `@vitest/mocker` a `4.1.12` y eliminó completamente `tinypool` del árbol de dependencias.
- **`npm audit` y `npm audit --omit=dev`:** **0 vulnerabilidades totales** (`0 critical`, `0 high`, `0 moderate`, `0 low`, `0 info`) sobre `477` dependencias.
- **`npm ci`:** instalación limpia reproducible exitosa (`401` paquetes en `31 s`, `0` vulnerabilidades). Evidencia completa en [04_auditoria_dependencias_y_regresion.md](evidencias/entrega_1_2/04_auditoria_dependencias_y_regresion.md).

---

## 8. Resultados Reales de Pruebas Ejecutadas vs. Pendientes

| Categoría de prueba | Comando / Archivo | Resultado real | Qué demuestra y qué NO demuestra |
|---|---|---|---|
| **Seguridad de dependencias e instalación limpia** | `npm audit`, `npm audit --omit=dev`, `npm ci` | **Aprobada (0 vulnerabilidades totales)** | Remediación completa de `T1.2-03` con `vitest@4.1.12` y árbol reproducible desde `package-lock.json`. |
| **Compilación TS estricto** | `npm run typecheck` | **Aprobada (0 errores)** | Integridad de tipos de las 21 tablas, vistas, RPCs y servicios. |
| **Lint + Accesibilidad estática** | `npm run lint` | **Aprobada (0 errores, 0 warnings)** | Código limpio y reglas `jsx-a11y`. |
| **Formato** | `npm run format:check` | **Aprobada (100%)** | Consistencia Prettier. |
| **Pruebas unitarias frontend (regresión)** | `npm run test` (`vitest@4.1.12`, 5 archivos base) | **Aprobada (24/24)** | Preservación íntegra de vistas, privacidad, tema y bloqueo de 8 rutas protegidas bajo Vitest 4.1.12. |
| **Pruebas unitarias servicios backend (mocks)** | `src/tests/SupabaseServices.test.ts` (`vitest@4.1.12`) | **Aprobada (10/10)** | Validación de env, rechazo de `service_role`/secretos, degradación `NOT_CONFIGURED`, rutas Storage, rechazo SVG y magic bytes. *No valida RLS en vivo.* |
| **Auditoría estática de migraciones SQL** | `tests/supabase/migrations_static.test.ts` (`vitest@4.1.12`) | **Aprobada (9/9)** | Presencia de 8 migraciones no destructivas (`000100`–`000750`), 21 tablas, `ENABLE RLS`, `search_path = ''`, controles `SQL-01`–`SQL-07`, 4 buckets privados sin SVG y 0 secretos en `src/`. |
| **Build de producción** | `npm run build` | **Aprobada** (`JS 376.36 kB`, `CSS 42.96 kB`) | Empaquetado limpio con **0 valores de secretos ni JWT reales** en el bundle. |
| **Regresión navegador real + `axe-core`** | `npm run test:e2e` (con y sin `.env.local`) | **Aprobada (5/5 con Supabase + 5/5 sin Supabase)** | 0 desbordamiento (`360–1440 px`), 0 violaciones `axe-core`, 8/8 rutas protegidas bloqueadas, 0 cámara/micrófono, 0 peticiones externas no autorizadas. |
| **Integración anónima real con `vitest@4.1.12` (`signa-ai-dev`)** | `npx vitest run --config vitest.supabase.config.ts -t " (1\|2\|3\|4\|9)\. "` | **Aprobada (5/5 pruebas anónimas reales)** | Compatibilidad confirmada de `vitest@4.1.12` contra `signa-ai-dev` sin modificar cuentas ni registros remotos ([evidencia 04](evidencias/entrega_1_2/04_auditoria_dependencias_y_regresion.md)). |
| **Integración autenticada multi-rol histórica (Prompt 07.6)** | `npm run test:supabase` + `negative_rls_checks.sql` (`2f7de1b`) | **Aprobada (9/9 pruebas reales + `negative_rls_checks.sql` exit 0)** | Validación real en PostgreSQL 17.12 con las **6 identidades sintéticas** (`anon`, `APR01-A`, `APR01-B`, `ESP01`, `ADM01`, `suspendido`) manteniendo Compuerta 3.1 bloqueada (`false`). No re-ejecutada en Prompt 07.7 para no reactivar la cuenta bloqueada ni alterar el entorno remoto ([evidencia 03](evidencias/entrega_1_2/03_resultados_pruebas_seguridad_y_limpieza.md)). |

---

## 9. Limitaciones Pendientes (`LIM-01`–`LIM-09`), Estado de Compuerta 3.1 y Lista de Cierre de Entrega 1.2

### Registro formal de limitaciones pendientes
| ID | Limitación / Actividad pendiente | Criterio de aceptación | Fase |
|---|---|---|---|
| **`LIM-01`** | Pruebas dinámicas de investigación en entorno desechable aislado | Validación en instancia desechable con captura habilitada temporalmente sin afectar `signa-ai-dev` ni `prod`. | Fase 3 (Pre-3.2) |
| **`LIM-02`** | Coherencia participante-sesión en inserciones reales de muestras | Rechazo comprobado en vivo ante `participante_id` incompatible con `sesiones_captura`. | Fase 3 (Pre-3.2) |
| **`LIM-03`** | Bloqueo post-revocación de consentimiento durante captura | Rechazo comprobado en vivo de nuevas muestras tras revocación de consentimiento. | Fase 3 (Pre-3.2) |
| **`LIM-04`** | Separación de firmantes entre particiones (`dataset_muestras`) | Rechazo comprobado en vivo de mismo firmante/sesión en particiones distintas. | Fase 3 (Pre-3.4) |
| **`LIM-05`** | Activación y rollback transaccional de modelos con datasets congelados reales | Activación única y rollback auditado verificados en vivo sobre artefactos sintéticos. | Fase 4 / 6.3 |
| **`LIM-06`** | Sustitución segura de la cuenta `ADM01` sintética bloqueada | Creación del primer `ADM01` institucional real y transición a `'eliminado'` de la cuenta sintética preservando `auditoria_administrativa`. | Entrega 1.3 / Pre-prod |
| **`LIM-07`** | Revisión jurídica LOPDP (`G31-06`) y Responsable del Tratamiento (`G31-07`) | Dictamen jurídico formal y datos institucionales antes de textos legales finales o capturas reales. | Entrega 1.3 / Compuerta 3.1 |
| **`LIM-08`** | Validación lingüística del vocabulario preliminar de 25 señas LSEC por `ESP01` (`G31-05`) | Acta firmada por `ESP01` validando 15–30 señas estáticas de LSEC. | Compuerta 3.1 / Fase 3 |
| **`LIM-09`** | Auditoría manual completa WCAG 2.2 AA | Evaluación manual con lectores de pantalla (NVDA/VoiceOver) y usuarios reales sin fallos críticos/serios. | Fase 8 (Entrega 8.4) |

### Lista de verificación para el cierre definitivo de la Entrega 1.2
- [x] 8/8 migraciones SQL sincronizadas en `signa-ai-dev` (`000100`–`000750`, incluyendo `SQL-01`–`SQL-07`).
- [x] 21/21 tablas con RLS activo (57 políticas), 16 triggers, 23 funciones internas, 11 RPCs, 3 vistas `security_invoker` y 4 buckets privados sin SVG ni `UPDATE`.
- [x] `negative_rls_checks.sql` y 9/9 pruebas reales multi-rol aprobadas en Prompt 07.6 (`2f7de1b`) + 5/5 pruebas anónimas reales revalidadas con `vitest@4.1.12` en Prompt 07.7.
- [x] `T1.2-03` resuelta (`vitest@4.1.12`, **0 vulnerabilidades** en `npm audit` y `npm ci` reproducible).
- [x] Regresión completa aprobada (`typecheck`, `lint`, `format:check`, `43/43` Vitest, `build` sin secretos, `5/5` Playwright con `.env.local` y `5/5` sin Supabase).
- [x] Compuerta Temprana 3.1 intacta (`SELECT false;` en PostgreSQL 17), 0 datos personales/muestras reales y 4 evidencias académicas sanitizadas en `documentacion/evidencias/entrega_1_2/`.
- [x] **Aprobación humana final expresa del propietario cerrando formalmente la Entrega 1.2 (Prompt 07.8)**, registrando que las 4 pruebas autenticadas no fueron repetidas bajo Vitest 4 (pendientes si se implementan flujos opcionales de autenticación) y sin declarar certificación para producción. Véase [22_reajuste_alcance_prototipo_academico.md](22_reajuste_alcance_prototipo_academico.md).

- **LOPDP y WCAG 2.2 AA:** no se declara cumplimiento definitivo de la LOPDP ni conformidad definitiva WCAG 2.2 AA.
- **No iniciado:** Entrega 1.3 (flujos definitivos de Auth y desbloqueo de rutas protegidas), migración opcional `0008` de métricas IA, cámara, MediaPipe, ONNX Runtime Web, datasets y entrenamiento.
