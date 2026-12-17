# 21. Entrega 1.2 – Infraestructura Backend y Base de Datos Supabase

**Proyecto:** Signa AI – *Conectando personas, eliminando barreras.*  
**Fase / Entrega:** Fase 1 – Fundaciones del Sistema · Entrega 1.2  
**Línea base de partida:** Commit `526873f`  
**Estado real de la entrega:** **Implementada parcialmente – Pendiente de validación real en Supabase** *(migraciones SQL, políticas RLS/Storage, servicios TypeScript y suites de prueba construidos y verificados localmente; ejecución real de migraciones y pruebas negativas contra instancia PostgreSQL/Supabase pendiente de creación y confirmación del proyecto remoto gratuito de desarrollo/pruebas).*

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
- **Solución adoptada sin alterar las columnas aprobadas:** se validan con restricciones `CHECK` estrictas en PostgreSQL dentro de `versiones_modelo.hiperparametros_json -> 'umbral_entropia'` (`>= 0`) y `metricas_experimentales.entorno_ejecucion_json -> 'calibracion' -> {'ece', 'brier_score'}` (`0..1`), más tipos estrictos en [database.ts](../src/types/database.ts).
- **Propuesta aditiva opcional para aprobación antes de Fase 4:** agregar las columnas escalares `versiones_modelo.umbral_entropia NUMERIC(6,4)`, `metricas_experimentales.ece NUMERIC(6,5)` y `metricas_experimentales.brier_score NUMERIC(6,5)` mediante una migración futura (`0008`) previa autorización expresa.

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

## 7. Guía Manual Segura para Configurar Supabase Remoto Gratuito (Desarrollo/Pruebas)

> **Seguridad:** No compartas contraseñas de base de datos, claves `service_role` ni secretos en el chat ni en Git. No contrates planes de pago (usa el **Free Tier**).

1. **Crear proyecto gratuito de desarrollo/pruebas:**
   - Ingresa a [https://supabase.com/dashboard](https://supabase.com/dashboard) y selecciona **New project**.
   - Asigna nombre `signa-ai-dev` (plan **Free – \$0/mes**), región cercana a Ecuador (ej. `us-east-1` o `sa-east-1`) y guarda la contraseña de PostgreSQL en un gestor de contraseñas local (nunca en el repositorio).
2. **Obtener URL y clave pública del cliente:**
   - En **Project Settings → API Keys**, copia **Project URL** y la **Publishable key** (`sb_publishable_...`) — o la clave pública **anon** compatible si tu proyecto usa el formato clásico.
   - **Nunca** copies `service_role` ni `sb_secret_...` al frontend.
3. **Configurar entorno local del frontend:**
   - Copia [.env.example](../.env.example) como `.env.local` (ignorado por `.gitignore`) y completa únicamente:
     ```env
     VITE_SUPABASE_URL=https://TU_PROYECTO_DEV.supabase.co
     VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_TU_CLAVE_PUBLICA
     ```
4. **Aplicar migraciones ordenadas (solo tras tu confirmación en el proyecto `dev`):**
   - **Opción A (Supabase CLI):** autentica `supabase login`, vincula el proyecto `dev` con `supabase link --project-ref <REF_DEV>` y ejecuta `supabase db push`.
   - **Opción B (SQL Editor en Dashboard):** ejecuta manualmente en orden estricto los 7 archivos de `supabase/migrations/20261217000100_*.sql` hasta `20261217000700_*.sql`.
5. **Ejecutar verificaciones reales de seguridad y RLS:**
   - Ejecuta [supabase/verification/negative_rls_checks.sql](../supabase/verification/negative_rls_checks.sql) en el SQL Editor del proyecto `dev` (opera dentro de `BEGIN ... ROLLBACK;` sin dejar datos residuales).
   - Configura variables temporales de shell (`TEST_SUPABASE_URL`, `TEST_SUPABASE_PUBLISHABLE_KEY` y cuentas sintéticas de prueba) y ejecuta `npm run test:supabase`.

### Recuperación y respaldos manuales (Free Tier sin backups automáticos)
- Respaldo lógico periódico del esquema/datos autorizados:
  `pg_dump --schema=public --schema=private_signa --no-owner --no-privileges "<CONEXION_SEGURA>" > respaldo_signa_YYYYMMDD.sql`
- Ante pausa por 7 días de inactividad del Free Tier, restaurar el proyecto desde el Dashboard de Supabase (retención sin pérdida documentada en [16_riesgos_limitaciones.md](16_riesgos_limitaciones.md)).
- Nunca ejecutar `DROP TABLE`, `TRUNCATE` ni `supabase db reset` sobre bases de datos remotas existentes.

---

## 8. Resultados Reales de Pruebas Ejecutadas vs. Pendientes

| Categoría de prueba | Comando / Archivo | Resultado real | Qué demuestra y qué NO demuestra |
|---|---|---|---|
| **Compilación TS estricto** | `npm run typecheck` | **Aprobada (0 errores)** | Integridad de tipos de las 21 tablas, vistas, RPCs y servicios. |
| **Lint + Accesibilidad estática** | `npm run lint` | **Aprobada (0 errores, 0 warnings)** | Código limpio y reglas `jsx-a11y`. |
| **Formato** | `npm run format:check` | **Aprobada (100%)** | Consistencia Prettier. |
| **Pruebas unitarias frontend (regresión)** | `npm run test` (5 archivos base) | **Aprobada (24/24)** | Preservación íntegra de vistas, privacidad, tema y bloqueo de 8 rutas protegidas. |
| **Pruebas unitarias servicios backend (mocks)** | `src/tests/SupabaseServices.test.ts` | **Aprobada (10/10)** | Validación de env, rechazo de `service_role`/secretos, degradación `NOT_CONFIGURED`, rutas Storage, rechazo SVG y magic bytes. *No valida RLS en vivo.* |
| **Auditoría estática de migraciones SQL** | `tests/supabase/migrations_static.test.ts` | **Aprobada (7/7)** | Presencia de 7 migraciones no destructivas, 21 tablas, `ENABLE RLS`, `search_path = ''`, 4 buckets privados sin SVG y 0 secretos en `src/`. *No demuestra por sí sola ejecución real de PostgreSQL/RLS.* |
| **Build de producción** | `npm run build` | **Aprobada** (`JS 376.19 kB`, `CSS 42.96 kB`) | Empaquetado limpio sin secretos ni dependencias no autorizadas. |
| **Regresión navegador real + `axe-core`** | `npm run test:e2e` | **Aprobada (5/5 suites)** | 0 desbordamiento (`360–1440 px`), 0 violaciones `axe-core`, 8/8 rutas protegidas bloqueadas, 0 llamadas a cámara, 0 peticiones externas. |
| **Integración y seguridad real RLS en Supabase** | `npm run test:supabase` (`tests/supabase/rls_integration.test.ts`) + `negative_rls_checks.sql` | **Pendiente / Omitida (8/8 skipped)** | **Requiere proyecto remoto gratuito Supabase `dev` creado y migraciones aplicadas.** Hasta ejecutar estas pruebas en vivo, **no se declaran validadas las políticas RLS**. |

---

## 9. Limitaciones, Riesgos Pendientes y Estado de Compuerta 3.1

- **Bloqueo principal de cierre completo de Entrega 1.2:** falta crear y confirmar el proyecto Supabase gratuito de desarrollo/pruebas para aplicar `0001`–`0007` y ejecutar las pruebas reales de integración y seguridad RLS (`npm run test:supabase` y `negative_rls_checks.sql`).
- **Compuerta Temprana 3.1:** todos los ítems (`G31-01`–`G31-07`) conservan exactamente su estado previo (`pendiente`, `verificacion_parcial` o `bloqueado`), reforzado ahora con bloqueo real en backend (`private_signa.is_gate31_capture_enabled() = false`).
- **LOPDP y WCAG 2.2 AA:** no se declara cumplimiento definitivo de la LOPDP ni conformidad definitiva WCAG 2.2 AA.
- **No iniciado:** Entrega 1.3 (flujos definitivos de Auth y desbloqueo de rutas protegidas), cámara, MediaPipe, ONNX Runtime Web, datasets y entrenamiento.
