# Plan Técnico Consolidado (`plan.md`) – Signa AI

**Proyecto:** Signa AI – *Conectando personas, eliminando barreras.*  
**Tipo de documento:** Índice ejecutivo y hoja de ruta consolidada (capa *Spec-Driven Development*). Evita duplicar la especificación detallada ya contenida en los documentos maestros `01`–`20` y actúa como mapa de coordinación entre entregas, dependencias, riesgos y compuertas **Go/No-Go**.

---

## 1. Mapa de Documentos Técnicos Maestros

| Dominio | Documento maestro de referencia | ADRs asociados |
|---|---|---|
| Planteamiento, objetivos y alcance | [01_planteamiento_problema.md](01_planteamiento_problema.md), [02_objetivos_alcance.md](02_objetivos_alcance.md), [spec.md](spec.md) | `ADR-001` |
| Requisitos, actores, casos de uso y reglas | [03_requisitos_funcionales.md](03_requisitos_funcionales.md), [04_requisitos_no_funcionales.md](04_requisitos_no_funcionales.md), [05_actores_casos_uso.md](05_actores_casos_uso.md), [06_reglas_negocio.md](06_reglas_negocio.md) | — |
| Arquitectura y diseño visual | [07_arquitectura_tecnologica.md](07_arquitectura_tecnologica.md), [12_diseno_ux_ui_accesibilidad.md](12_diseno_ux_ui_accesibilidad.md), [DESIGN.md](DESIGN.md) | `ADR-001`, `ADR-002`, `ADR-004`, `ADR-005`, `ADR-008` |
| Modelo de datos y seguridad LOPDP | [08_modelo_datos.md](08_modelo_datos.md), [11_seguridad_privacidad.md](11_seguridad_privacidad.md) | `ADR-003`, `ADR-007` |
| Dataset híbrido e IA | [09_estrategia_dataset.md](09_estrategia_dataset.md), [10_estrategia_inteligencia_artificial.md](10_estrategia_inteligencia_artificial.md) | `ADR-004`, `ADR-005`, `ADR-006` |
| Investigación, plan, trazabilidad y riesgos | [13_metodologia_investigacion.md](13_metodologia_investigacion.md), [14_plan_desarrollo.md](14_plan_desarrollo.md), [15_matriz_trazabilidad.md](15_matriz_trazabilidad.md), [16_riesgos_limitaciones.md](16_riesgos_limitaciones.md) | `ADR-006`, `ADR-007` |
| Evidencias ejecutadas | [17_auditoria_fase_0.md](17_auditoria_fase_0.md), [18_entrega_1_1_frontend.md](18_entrega_1_1_frontend.md), [19_validacion_final_entrega_1_1.md](19_validacion_final_entrega_1_1.md), [20_refinamiento_visual_ux.md](20_refinamiento_visual_ux.md), [21_entrega_1_2_backend_supabase.md](21_entrega_1_2_backend_supabase.md) | `ADR-003` |

---

## 2. Ruta Crítica, Dependencias y Priorización

Se conserva íntegramente la numeración original de las **Fases 0 a 8** ([14_plan_desarrollo.md](14_plan_desarrollo.md)), aplicando tres reglas operativas aprobadas:
1. **Prioridad del núcleo de reconocimiento inteligente:** Fases `1 (base)` → `2 (visión)` → `3 (dataset)` → `4 (entrenamiento)` → `5 (reconocimiento local)` tienen prioridad estricta frente a la plataforma educativa secundaria (`Fase 6`).
2. **Compuerta Temprana 3.1 (bloqueante para datos reales):** `G31-01`–`G31-07` corren en paralelo temprano desde Fase 1; no bloquean la Entrega 1.1 ni el esquema de BD (1.2), pero **bloquean estrictamente** la descarga de datasets, la captura de participantes (`3.2`) y el entrenamiento (`4.1`).
3. **Paridad técnica `2.3` → `3.2` / `4.4`:** El Esquema Canónico `v1` de 133 características *(hipótesis técnica experimental)* debe validarse en paridad Python/TypeScript antes de capturar muestras reales o exportar modelos ONNX.

---

## 3. Resumen de Entregas, Dependencias, Estado Real y Criterios Go/No-Go

| Fase / Entrega | Entregable principal | Dependencia previa | Estado real | Criterio Go/No-Go obligatorio |
|---|---|---|---|---|
| **Fase 0** | Línea base documental (`01–17`) | Ninguna | **Aprobada condicionalmente** | 17 documentos auditados sin hallazgos críticos abiertos y aprobación formal. |
| **Entrega 1.1** | Frontend modular, identidad visual, validación Playwright/`axe-core` y refinamiento UX (`18–20`) | Fase 0 | **Aprobada** *(commit `ae98759`)* | `typecheck`, `lint`, `format:check`, 24/24 Vitest, `build`, 5/5 Playwright/`axe-core` y 20 capturas reales. |
| **Alineación SDD (Prompt 06)** | `AGENTS.md`, `spec.md`, `DESIGN.md`, `adr/001–008`, `plan.md`, `tasks.md`, `checklist_calidad.md`, `bitacora_ia.md`, `matriz_metodologica.md` | Commit `ae98759` | **Aprobada** *(commit `526873f`)* | Documentación coherente sin cambios funcionales + regresión completa verde + commit `docs(sdd)`. |
| **Entrega 1.2** | Esquema SQL de 21 entidades en Supabase (`000100–000750`), 4 buckets privados, servicios TS, validación real multi-rol y resolución `T1.2-03` (`21_entrega_1_2_backend_supabase.md` + `evidencias/entrega_1_2/`) | Aprobación explícita post-1.1 | **Validada en Supabase real + `T1.2-03` resuelta – Preparada para revisión y aprobación humana final** | 21 tablas migradas con RLS validado en vivo (9/9 + `negative_rls_checks.sql`), 4 buckets privados verificados, 0 secretos en Git, `0` vulnerabilidades en `npm audit` y `npm ci` reproducible. |
| **Entrega 1.3** | Supabase Auth, políticas RLS por rol, registro jurídico de privacidad y derechos ARCO+P | 1.2 + validación jurídica LOPDP (`G31-06`/`G31-07`) para textos finales | **Pendiente** | Matriz de pruebas RLS negativas con 0 accesos indebidos; rol registro forzado a `APR01`; auditoría *append-only*. |
| **Fase 2 (2.1–2.3)** | Cámara voluntaria, MediaPipe `HandLandmarker` local WASM, normalización `v1` (133 vars) | 1.3 (y vocabulario de 1/2 manos de `3.1`) | **Pendiente** | 0 peticiones CDN/video, ≥ 15 FPS escritorio / ≥ 10 FPS móvil, paridad Python/TS ≤ $10^{-5}$. |
| **Fase 3 (3.1–3.4)** | Compuerta 3.1, captura `PAR01`, validación `ESP01`, congelamiento dataset `v1.0.0` | 2.3 + Compuerta `3.1` aprobada | **Parcial / Bloqueada** (`G31-05`..`G31-07`) | Vocabulario 15–30 firmado por `ESP01`, consentimientos LOPDP ≥ 18, 0 fuga de participantes/sesiones, SHA-256. |
| **Fase 4 (4.1–4.4)** | Entrenamiento comparativo (RF, SVM, MLP), calibración OOD, evaluación hold-out y exportación ONNX | 3.4 | **Pendiente** | Partición estricta por participante, métricas reales registradas, paridad ONNX ≤ $10^{-4}$, peso ≤ 5 MB, latencia ≤ 30 ms. |
| **Fase 5 (5.1–5.4)** | Integración ONNX WASM (`numThreads=1`), reconocimiento estabilizado, mensajes y TTS | 2.3 y 4.4 | **Pendiente** | Verificación SHA-256, rechazo OOD funcional, confirmación manual obligatoria, 0 persistencia cotidiana, TTS + pantalla grande. |
| **Fase 6 (6.1–6.3)** | Biblioteca LSEC validada, práctica guiada `APR01`, progreso y paneles admin/métricas | 5.2 (y catálogo `3.1`) | **Pendiente** | Solo señas `publicadas` por `ESP01`, aislamiento RLS, rollback de modelos auditado. |
| **Fase 7 (7.1–7.4)** | Service Worker PWA, Dexie.js, inferencia offline y matriz multi-navegador | 5.4 (y 6.3) | **Pendiente** | Caché ≤ 35 MB, reconocimiento operativo en modo avión y compatibilidad documentada (Chrome/Edge/Firefox/Safari). |
| **Fase 8 (8.1–8.5)** | Pruebas integrales, auditoría seguridad/LOPDP, evaluación experimental, SUS/WCAG manual y despliegue | Fases 6 y 7 | **Pendiente** | 0 fallos críticos seguridad/WCAG 2.2 AA manual, evaluación con usuarios (incluyendo personas sordas/especialistas) y despliegue HTTPS. |

---

## 4. Riesgos Clave y Ciclo Obligatorio de Ejecución

- **Riesgos principales activos** (detalle y mitigaciones en [16_riesgos_limitaciones.md](16_riesgos_limitaciones.md)): escasez de señas estáticas en fuentes públicas (`RT01`), disponibilidad de especialistas `ESP01` y validación jurídica LOPDP (`RL02`, `RL03`), confusión geométrica entre señas (`RT02`), falsos positivos OOD (`RT04`), límites de Supabase Free Tier (pausa 7 días / 0 backups automáticos) y limitaciones trazables `LIM-01`–`LIM-09` (escenarios dinámicos bloqueados por Compuerta 3.1 y auditorías manuales). *(Riesgo `T1.2-03` de vulnerabilidades en `vitest` resuelto en Prompt 07.7 con 0 vulnerabilidades).*
- **Ciclo obligatorio para toda entrega futura:** **1. Explorar → 2. Planificar → 3. Solicitar aprobación humana → 4. Implementar → 5. Verificar → 6. Presentar resultados → 7. Integrar en Git.** Prohibido avanzar automáticamente entre entregas.
