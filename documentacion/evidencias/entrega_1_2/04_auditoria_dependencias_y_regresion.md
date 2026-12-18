# Evidencia 04 – Auditoría de Dependencias (`T1.2-03`) y Regresión Final de Entrega 1.2

**Proyecto:** Signa AI – *Conectando personas, eliminando barreras.*  
**Fecha de ejecución:** 2026-12-17  
**Entorno local:** Node.js `v26.13.0` · npm `11.20.0` · Windows PowerShell 5.1  
**Proyecto remoto verificado (solo lectura):** `signa-ai-dev` (`evlyjvhsvrngvrfefvfm`, PostgreSQL `17.12.0.009` GA)  
**Línea base:** commit `2f7de1b`

---

## 1. Estado Inicial de Vulnerabilidades (Antes de `T1.2-03`)

Comandos ejecutados en la línea base `2f7de1b`:
- `npm audit --omit=dev` → **`found 0 vulnerabilities`** (20 dependencias de producción).
- `npm audit --json` → **3 entradas vulnerables** (`1 moderate`, `2 critical`), exclusivamente en `devDependencies` bajo `vitest@3.2.7` (`485` dependencias totales: `20` prod, `466` dev, `82` optional, `8` peer).

### Avisos GHSA verificados contra npm y GitHub Advisory Database

| Identificador GHSA | Paquete afectado | Rango vulnerable verificado | Severidad real | CWE / CVSS | Versión corregida oficial | Exposición en Signa AI |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| **`GHSA-82fw-gwwq-j7x9`** | `@vitest/mocker` / `vitest` | `>=2.1.0 <4.1.11` | **Moderate** | `CWE-22` · CVSS `5.9` | `vitest@4.1.11` / `5.0.0-rc.2` | Nula en producción (no entra en `dist/`); solo servidor de pruebas local |
| **`GHSA-qxg6-89mg-rqv8`** | `@vitest/mocker` | `>=2.1.0-beta.7 <4.1.12` | **Moderate** | `CWE-94`, `CWE-116`, `CWE-306` · CVSS `4.7` | `vitest@4.1.12` / `5.0.3` | Nula en producción; inyección vía registro manual no autenticado en servidor de desarrollo |
| **`GHSA-5gmw-xhrv-c9v3`** | `tinypool` | `<=2.1.0` (instalada `1.1.1`) | **Critical** | `CWE-1321` | `tinypool@2.1.1` *(o eliminación en Vitest 4.x)* | Nula en producción; gadget de *Prototype Pollution* a RCE en opciones de worker |
| **`GHSA-85c8-ppgw-ccpr`** | `tinypool` | `<2.1.2` (instalada `1.1.1`) | **Critical** | `CWE-94`, `CWE-1321` | `tinypool@2.1.2` *(o eliminación en Vitest 4.x)* | Nula en producción; gadget de *Prototype Pollution* a RCE en `pool.run()` |

---

## 2. Fuentes Oficiales Consultadas

1. **Registro oficial de npm (`npm audit --json` y `npm view`):** metadatos oficiales de `vitest` (`dist-tags`: `V3=3.2.7`, `V4=4.1.12`, `latest=5.1.2`), `engines`, `peerDependencies` y `dependencies` de `vitest@4.1.12`, `@vitest/mocker@4.1.12`, `@vitest/runner@4.1.12` y `vitest@5.1.2`.
2. **GitHub Advisory Database:** verificación de los 4 avisos (`GHSA-82fw-gwwq-j7x9`, `GHSA-qxg6-89mg-rqv8`, `GHSA-5gmw-xhrv-c9v3`, `GHSA-85c8-ppgw-ccpr`), rangos afectados y versiones corregidas.
3. **Guía oficial de migración de Vitest 4 (`vitest.dev`):** requisitos de entorno (`node: ^20.0.0 || ^22.0.0 || >=24.0.0`, `vite: ^6.0.0 || ^7.0.0 || ^8.0.0`), instalación explícita de `jsdom` (ya presente en `devDependencies`), eliminación de `poolOptions`/`vitest.workspace.ts` y nueva arquitectura interna de workers sin `tinypool`.

---

## 3. Justificación de la Versión Seleccionada (`vitest@^4.1.12`)

- Se seleccionó **`vitest@^4.1.12`** (instalada `4.1.12`) como la **versión estable mínima compatible** que resuelve los 4 avisos de `T1.2-03`:
  - Actualiza `@vitest/mocker` a `4.1.12` (corrige `GHSA-82fw-gwwq-j7x9` y `GHSA-qxg6-89mg-rqv8`).
  - Elimina por completo `tinypool` del árbol de dependencias (elimina `GHSA-5gmw-xhrv-c9v3` y `GHSA-85c8-ppgw-ccpr`).
  - Mantiene compatibilidad total con **`vite@6.4.6`** (`peerDependencies: vite ^6.0.0 || ^7.0.0 || ^8.0.0`) sin requerir cambio de versión mayor de Vite ni de Node.js (compatible con LTS 20/22/24 y Node 26.13.0).
  - Evita el salto innecesario de dos versiones mayores a `vitest@5.1.2` sugerido genéricamente por `npm audit fix --force` (comando prohibido y no ejecutado).
- No se actualizaron React, Supabase, Tailwind, Playwright, ESLint, Prettier, TypeScript, `jsdom` ni `@testing-library/*`.
- No se añadieron `overrides` en `package.json` ni se editó manualmente `package-lock.json`.

---

## 4. Comparación Antes y Después

| Dimensión | Antes (`2f7de1b`) | Después (`T1.2-03`) |
| :--- | :--- | :--- |
| `vitest` (`package.json` / instalado) | `^3.0.5` / `3.2.7` | `^4.1.12` / `4.1.12` |
| `@vitest/mocker` (transitiva) | `3.2.7` (vulnerable) | `4.1.12` (corregida) |
| `tinypool` (transitiva) | `1.1.1` (vulnerable crítica) | **Eliminada del árbol** |
| `vite` (deduped) | `6.4.6` | `6.4.6` *(sin cambios)* |
| `jsdom` / `@testing-library/react` | `26.1.0` / `16.2.0` | `26.1.0` / `16.2.0` *(sin cambios)* |
| Vulnerabilidades producción (`--omit=dev`) | `0` | `0` |
| Vulnerabilidades totales (`npm audit`) | `3` (`1 moderate`, `2 critical`) | **`0` (`0 info`, `0 low`, `0 moderate`, `0 high`, `0 critical`)** |
| Dependencias auditadas (`npm audit --json`) | `485` (`20` prod, `466` dev) | `477` (`20` prod, `458` dev) |
| Cambios requeridos en `vitest.config.ts` / pruebas | — | **Ninguno** (100 % compatible con la configuración vigente) |

---

## 5. Verificación de Instalación Reproducible (`npm ci`)

- **Comando:** `npm ci`
- **Resultado:** **Exitoso (código de salida `0`)** — `added 401 packages, and audited 408 packages in 31s`, **`found 0 vulnerabilities`**.
- **Advertencias registradas (informativas, sin fallo ni vulnerabilidad):**
  - `npm warn deprecated whatwg-encoding@3.1.1` (dependencia transitiva de `jsdom@26.1.0`).
  - `npm warn deprecated eslint@9.39.5` (paquete de desarrollo fuera del alcance de `T1.2-03`).
  - `npm warn install-scripts: esbuild@0.25.12 (postinstall: node install.js)` (aviso de `allowScripts` en npm `11.20.0`).

---

## 6. Resultados de Regresión y Validación con `vitest@4.1.12`

| Verificación | Comando | Resultado real | Observación |
| :--- | :--- | :-: | :--- |
| Auditoría de seguridad | `npm audit` / `npm audit --omit=dev` | **0 vulnerabilidades** | Cero críticas, altas, moderadas y bajas |
| TypeScript estricto | `npm run typecheck` | **Aprobado (0 errores)** | `tsc -b --noEmit` |
| ESLint + `jsx-a11y` | `npm run lint` | **Aprobado (0 errores, 0 warnings)** | — |
| Formato Prettier | `npm run format:check` | **Aprobado (100 %)** | — |
| Pruebas unitarias y estáticas | `npm run test` (`vitest@4.1.12`) | **7 archivos, 43/43 aprobadas (`7.58 s`)** | 24 frontend + 10 servicios Supabase + 9 auditorías estáticas SQL (incluye guardia SQL-07) |
| Build producción + revisión de secretos | `npm run build` | **Aprobado (`2.26 s`)** | `dist/index.html 1.44 kB`, CSS `42.96 kB`, JS `376.36 kB`; 0 secretos ni JWT reales (única coincidencia es la regex defensiva local de `supabaseConfig.ts`) |
| Playwright E2E (con `.env.local`) | `npm run test:e2e` | **5/5 aprobadas (`12.2 s`)** | 5 viewports `360–1440 px`, 0 `axe-core`, 8/8 rutas bloqueadas, 0 cámara/micrófono, 0 red externa no autorizada |
| Playwright E2E (sin Supabase) | `npm run test:e2e` (anulación en memoria) | **5/5 aprobadas (`10.6 s`)** | Modo degradado operativo; `.env.local` preservado intacto en disco |
| Integración real anónima Supabase (nueva ejecución con `vitest@4.1.12`) | `npx vitest run --config vitest.supabase.config.ts -t " (1\|2\|3\|4\|9)\. "` | **5/5 aprobadas (`8.60 s`)** | Pruebas #1 (`2455 ms`), #2 (`1099 ms`), #3 (`2044 ms`), #4 (`1493 ms`) y #9 (`1272 ms`) contra `signa-ai-dev` sin crear cuentas ni modificar datos remotos |
| Integración real autenticada multi-rol (histórica Prompt 07.6) | `npm run test:supabase` (evidencia `03_resultados_pruebas_seguridad_y_limpieza.md`) | **9/9 aprobadas (ejecución histórica `2f7de1b`)** | No re-ejecutada en Prompt 07.7 para no reactivar la cuenta sintética bloqueada ni crear cuentas remotas sin autorización adicional |
| Estado remoto de solo lectura (`signa-ai-dev`) | `supabase migration list --remote` + `supabase db query --remote --read-only` | **100 % intacto** | 8/8 migraciones sincronizadas, 21 tablas, 21 RLS, 57 políticas, 16 triggers, 23 funciones internas, 11 RPCs, 3 vistas, 4 buckets privados (`0` objetos), `gate31 = SELECT false;`, `fn_guard_has_pg_catalog_nullif = false`, `1` fila auditoría, `1` admin sintético bloqueado, `0` sesiones |

---

## 7. Limitaciones Pendientes Registradas con Seguimiento Formal

| ID | Limitación / Actividad pendiente | Criterio de aceptación | Fase objetivo |
| :--- | :--- | :--- | :--- |
| **`LIM-01`** | Pruebas dinámicas de investigación en entorno desechable aislado | Suite ejecutada con captura habilitada temporalmente solo en instancia desechable, sin afectar `signa-ai-dev` ni `prod`. | Fase 3 (Pre-3.2) |
| **`LIM-02`** | Validación dinámica de coherencia participante-sesión en inserciones de muestras | Rechazo comprobado en vivo al intentar insertar una muestra con `participante_id` distinto al de `sesiones_captura`. | Fase 3 (Pre-3.2) |
| **`LIM-03`** | Validación dinámica de bloqueo tras revocación de consentimiento durante captura | Rechazo comprobado en vivo de nuevas inserciones de muestras tras registrar revocación de consentimiento. | Fase 3 (Pre-3.2) |
| **`LIM-04`** | Validación dinámica de separación de firmantes entre particiones (`dataset_muestras`) | Rechazo comprobado en vivo al intentar asignar un mismo firmante/grupo de sesiones a particiones distintas (`train`/`val`/`test`). | Fase 3 (Pre-3.4) |
| **`LIM-05`** | Validación dinámica de activación y rollback transaccional de modelos con datasets congelados reales | Activación única y rollback auditado verificados en vivo sobre artefacto y dataset congelado sintético. | Fase 4 / Entrega 6.3 |
| **`LIM-06`** | Sustitución segura de la cuenta administrativa sintética bloqueada | Creación y promoción del primer `ADM01` institucional real seguida de transición a `'eliminado'` de la cuenta sintética retenida, preservando `auditoria_administrativa`. | Entrega 1.3 / Pre-producción |
| **`LIM-07`** | Revisión jurídica institucional LOPDP (`G31-06`) y Responsable del Tratamiento (`G31-07`) | Dictamen jurídico escrito y datos oficiales del Responsable integrados antes de publicar textos legales definitivos o capturar datos reales. | Entrega 1.3 / Compuerta 3.1 |
| **`LIM-08`** | Validación lingüística del vocabulario preliminar de 25 señas LSEC por `ESP01` (`G31-05`) | Acta firmada por especialista acreditado `ESP01` aprobando entre 15 y 30 señas estáticas de LSEC. | Compuerta 3.1 / Fase 3 |
| **`LIM-09`** | Auditoría manual completa de accesibilidad WCAG 2.2 AA | Evaluación manual con lectores de pantalla reales (NVDA/VoiceOver), teclado completo y usuarios sordos/oyentes sin violaciones críticas ni serias. | Fase 8 (Entrega 8.4) |
