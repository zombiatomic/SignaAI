# Evidencia 03 – Pruebas Reales Multi-Rol, `negative_rls_checks.sql`, Limpieza y Regresión

**Proyecto:** Signa AI · `signa-ai-dev` (`evlyjvhsvrngvrfefvfm`)  
**Fecha:** `2026-12-17` *(cero credenciales, contraseñas, tokens o datos personales reales)*

---

## 1. Suite Real de Integración y Seguridad Multi-Rol (`npm run test:supabase`)

Ejecutada con la clave pública `sb_publishable` y sesiones JWT reales de 6 identidades sintéticas (`anon`, `APR01-A`, `APR01-B`, `ESP01`, `ADM01` y cuenta suspendida), sin omitir RLS con `service_role` y manteniendo la Compuerta Temprana 3.1 bloqueada (`false`):

| # | Prueba real ejecutada (`tests/supabase/rls_integration.test.ts`) | Duración | Resultado |
|---:|---|---:|---|
| 1 | Lectura anónima únicamente sobre vistas públicas autorizadas | 1.766 ms | **APROBADA** |
| 2 | Bloqueo de columnas internas para `anon` (`versiones_modelo`, `catalogo_senas`, `recursos_educativos`) | 909 ms | **APROBADA** |
| 3 | Rechazo de consultas anónimas sobre 8 tablas privadas, investigación y auditoría | 1.883 ms | **APROBADA** |
| 4 | Rechazo de descarga/subida anónima en buckets privados (`muestras-privadas`, `recursos-pendientes`) | 968 ms | **APROBADA** |
| 5 | `UPDATE` autorizado sobre `nombre_visible` (regresión SQL-07), bloqueo de auto-escalamiento, aislamiento cruzado entre `APR01-A`/`APR01-B`, bloqueo de columnas internas y bloqueo de RPCs `staff_listar_*` para `APR01` | 3.806 ms | **APROBADA** |
| 6 | Revocación inmediata de acceso para cuenta suspendida con JWT previamente emitido y protección de `historial_mensajes` frente a `ESP01` y `ADM01` | 3.066 ms | **APROBADA** |
| 7 | Bloqueo de captura por Compuerta 3.1 (`COMPUERTA_3_1_ACTIVA`) en BD y Storage, rechazo de RPCs admin desde `ESP01`, rechazo de falsificación directa de auditoría, lectura de auditoría por `ADM01`, protección del último `ADM01` (`ULTIMO_ADMIN_PROTEGIDO`) y acceso `staff_listar_*` para `ESP01`/`ADM01` | 2.418 ms | **APROBADA** |
| 8 | Bloqueo de `upsert`/sobreescritura y de sustitución `DELETE`+`INSERT` en recursos publicados y modelos, rechazo de SVG, rechazo de `DELETE`/despublicación por `ESP01` y generación de URL firmada temporal (`300 s ≤ 900 s`) | 5.224 ms | **APROBADA** |
| 9 | Servicios TypeScript reales (`fetchActiveCategories`, `fetchPublishedSignCatalog`, `fetchPublishedEducationalResources`, `fetchActiveModelMetadata`) sin mocks contra `signa-ai-dev` | 740 ms | **APROBADA** |

**Resumen:** **9 / 9 pruebas reales aprobadas** *(1 caso omitido corresponde exclusivamente al bloque `!HAS_REAL_SUPABASE` reservado para cuando no existen variables de conexión)*.

---

## 2. Script SQL Negativo (`supabase/verification/negative_rls_checks.sql`)

- Ejecutado dentro de `BEGIN ... ROLLBACK;` sobre PostgreSQL 17 antes y después del hotfix `000750`: **APROBADO (exit code `0`)**.
- Confirmó en vivo: 21/21 tablas con RLS, 0 privilegios columnares internos en `anon`/`authenticated`, `pg_advisory_xact_lock(hashtextextended(..., 0))`, revocación de `private_signa.registrar_auditoria`, restricciones `SQL-05`, 4 buckets privados sin SVG ni `UPDATE`, suplantación `SQL-01` rechazada y `COMPUERTA_3_1_ACTIVA` en inserción real.

---

## 3. Matriz de Escenarios de Seguridad (Distinción Real vs. Bloqueados por Compuerta 3.1)

| Escenario | Estado real | Evidencia |
|---|---|---|
| Acceso anónimo limitado, vistas `security_invoker`, columnas internas (`anon` y `APR01`) | **Aprobado en ejecución real** | Pruebas 1–4, 5, 9 + `negative_rls_checks.sql` |
| Regresión SQL-07 (`UPDATE` autorizado en perfiles + triggers con JWT válido/ausente) | **Aprobado en ejecución real** | Aprovisionamiento + Prueba 5 + `negative_rls_checks.sql` |
| Aislamiento entre aprendices, mensajes privados, auto-escalamiento y cuenta suspendida con JWT | **Aprobado en ejecución real** | Pruebas 5 y 6 |
| Protección del último `ADM01`, RPCs administrativos y auditoría controlada | **Aprobado en ejecución real** | Pruebas 6 y 7 + `negative_rls_checks.sql` |
| Bloqueo de captura de investigación por Compuerta Temprana 3.1 (BD y Storage) | **Rechazado correctamente por política** | Prueba 7 + `negative_rls_checks.sql` |
| Seguridad de 4 buckets privados, rechazo SVG, anti-sustitución `DELETE`+`INSERT` y URL firmada | **Aprobado en ejecución real** | Pruebas 4 y 8 + `negative_rls_checks.sql` |
| Restricciones estructurales de particiones `RN16`, datasets congelados, modelo único y FK sesión/participante | **Verificado en esquema/triggers/pruebas parciales; flujo completo con muestras capturadas pendiente de entorno aislado desechable** | `audit_infra.sql` + Prueba 8 (dataset congelado rechazado en insert) + `negative_rls_checks.sql`; **Compuerta 3.1 no se desactivó en `signa-ai-dev`**. |

---

## 4. Limpieza Controlada e Inventario Residual Final en `signa-ai-dev`

| Recurso / Tabla | Conteo final | Estado / Justificación |
|---|---:|---|
| `auth.sessions` | `0` | 100% sesiones sintéticas revocadas. |
| `categorias_senas`, `catalogo_senas`, `recursos_educativos`, `historial_mensajes`, `participantes_investigacion`, `muestras_entrenamiento`, `versiones_modelo`, `storage.objects` | `0` | 100% datos y objetos sintéticos eliminados limpiamente. |
| `auditoria_administrativa` | `1` | Registro real `suspender_cuenta` generado durante la Prueba 6 (preservado sin debilitar `trg_auditoria_append_only`). |
| `auth.users` / `public.perfiles_usuarios` | `1` | 4 cuentas sintéticas (`APR01-A`, `APR01-B`, `ESP01`, `suspendido`) eliminadas; permanece únicamente 1 cuenta administrativa sintética bloqueada (`banned_until = 2099-01-01`, contraseña vaciada, `0` sesiones) retenida por `ON DELETE RESTRICT` de auditoría y `ULTIMO_ADMIN_PROTEGIDO`. **Procedimiento de sustitución:** cuando la institución cree y promueva su primer `ADM01` real, ejecutar `admin_cambiar_estado_cuenta(<id_sintetico>, 'eliminado', 'Sustitución de admin sintético de pruebas Entrega 1.2')`. |

---

## 5. Regresión Completa Local y en Navegador

- `npm run typecheck`: **0 errores**
- `npm run lint`: **0 errores, 0 warnings**
- `npm run format:check`: **100% aprobado**
- `npm run test`: **7 archivos · 43/43 pruebas aprobadas** (24 frontend + 10 unitarias servicios Supabase + 9 auditorías estáticas SQL con regresión SQL-07)
- `npm run build`: **Aprobado** (`dist/assets/index-*.js` `376.36 kB`, `CSS` `42.96 kB`; **0 secretos ni JWT reales en el bundle**)
- `npm run test:e2e` **con `.env.local` configurado:** **5/5 suites Playwright aprobadas** (0 violaciones `axe-core`, 8/8 rutas protegidas bloqueadas, 0 cámara, 0 peticiones externas no autorizadas)
- `npm run test:e2e` **sin configuración Supabase (preservando `.env.local` intacto):** **5/5 suites Playwright aprobadas**
