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
| Evidencias ejecutadas y reajuste académico | [17_auditoria_fase_0.md](17_auditoria_fase_0.md), [18_entrega_1_1_frontend.md](18_entrega_1_1_frontend.md), [19_validacion_final_entrega_1_1.md](19_validacion_final_entrega_1_1.md), [20_refinamiento_visual_ux.md](20_refinamiento_visual_ux.md), [21_entrega_1_2_backend_supabase.md](21_entrega_1_2_backend_supabase.md), [22_reajuste_alcance_prototipo_academico.md](22_reajuste_alcance_prototipo_academico.md), [23_entrega_1_3_privacidad_minima_y_fase_2_vision_artificial.md](23_entrega_1_3_privacidad_minima_y_fase_2_vision_artificial.md), [24_entrega_2_3_extraccion_normalizacion_caracteristicas.md](24_entrega_2_3_extraccion_normalizacion_caracteristicas.md), [25_vocabulario_lsec_y_auditoria_datasets.md](25_vocabulario_lsec_y_auditoria_datasets.md), [26_investigacion_complementaria_datasets_lsec.md](26_investigacion_complementaria_datasets_lsec.md), [27_inspeccion_metadatos_corpus_lsec_zenodo.md](27_inspeccion_metadatos_corpus_lsec_zenodo.md), [28_preparacion_autorizaciones_y_diseno_dataset_propio.md](28_preparacion_autorizaciones_y_diseno_dataset_propio.md), [29_prototipo_funcional_demostrativo.md](29_prototipo_funcional_demostrativo.md), [30_cierre_prototipo_entrega_academica.md](30_cierre_prototipo_entrega_academica.md) | `ADR-003`, `ADR-004`, `ADR-006` |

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
| **Entrega 1.2** | Esquema SQL de 21 entidades en Supabase (`000100–000750`), 4 buckets privados, servicios TS, validación real multi-rol y resolución `T1.2-03` (`21_entrega_1_2_backend_supabase.md` + `evidencias/entrega_1_2/`) | Aprobación explícita post-1.1 | **Cerrada y aprobada en alcance técnico (Prompt 07.8 · `f803370`)** | 21 tablas migradas con RLS validado en vivo (9/9 históricas + 5/5 anónimas en Vitest 4.1.12 + `negative_rls_checks.sql`), 4 buckets privados, 0 secretos, `0` vulnerabilidades y `npm ci` reproducible. *(4 pruebas autenticadas pendientes de revalidación en Vitest 4 si se implementa Auth; no certificado para producción).* |
| **Entrega 1.3 (reducida)** | Controles mínimos de privacidad y permisos previos a cámara en flujo sin registro *(Auth completa y ARCO+P pospuestos como `COULD`, sujetos a exigencia docente)* | Cierre 1.2 + aprobación de reajuste académico (`22`) | **Completada y aprobada (`dc26b28`, Prompt 09)** | Modal de privacidad bloqueante antes de cámara, 0 activación automática, rutas protegidas intactas y bloqueadas, sin reactivar cuenta sintética `ADM01`. |
| **Fase 2 (2.1–2.3)** | Cámara voluntaria, MediaPipe `HandLandmarker` local WASM (`1.4.0`), detección 1–2 manos, Canvas, estabilidad visual y contrato activo `signa_lsec_features_v2` (`132 float32`) | Entrega 1.3 reducida + aprobación Fase 2 | **Aprobada funcionalmente (`1cbcb4a`, Prompt 10 y Complemento)** *(6/6 comprobaciones físicas; observación física: `369/384` válidos [`96,09 %`], `15` rechazados [`3,91 %`], motivo frecuente `DUPLICATE_HANDEDNESS`; paridad Python y validación lingüística pendientes)* | `65/65` Vitest, `7/7` Playwright con y sin Supabase, `0` vulnerabilidades, 0 peticiones CDN/video y limpieza de pistas verificada. |
| **Fase 3 (3.1–3.4)** | Compuerta 3.1 (`25`–`28` y paquete `documentacion/fase_3_dataset/`), **Plan B adoptado técnicamente** (`signa_lsec_dataset_v1`), validación de ~10–14 señas con `ESP01`, autorizaciones LOPDP/tutor, herramienta de captura (`3.2`) y partición anti-fuga | Compuerta `3.1` aprobada (`G31-01`–`G31-07`) | **Plan B adoptado y paquete documental listo / Bloqueada en `G31-05`–`G31-07`** | Documentos imprimibles, protocolo, diseño de captura y formato `CSV`/`JSON` preparados; toda captura real e implementación bloqueadas hasta cierre formal de Compuerta 3.1. |
| **Fase 4 (4.1–4.4)** | Entrenamiento reproducible (RF, SVM, MLP), calibración/umbrales de rechazo, evaluación hold-out y exportación ONNX | 3.4 | **Pendiente** | Partición independiente por participante, métricas reales (matriz confusión, precisión, recall, F1) sin simulaciones y paridad de exportación verificada. |
| **Fase 5 (5.1–5.4)** | Inferencia real en navegador (ONNX WASM), rechazo OOD, estabilización temporal, confirmación manual, mensajes editables y TTS *(prototipo demostrativo por reglas geométricas `A, E, I, O, U, L`, texto y Web Speech API **cerrado y aprobado físicamente 6/6** en Prompt 13 — [29](29_prototipo_funcional_demostrativo.md) y [30](30_cierre_prototipo_entrega_academica.md))* | 2.3 y 4.4 *(modo demostrativo usa 2.3 sin 4.4)* | **Prototipo demostrativo cerrado (Prompt 13 · `90ae484`) / Inferencia ONNX pendiente de Fases 3–4** | Modo demostrativo aprobado (`6/6` físico, `74/74` Vitest, `7/7` Playwright, `0` vulnerabilidades); inferencia ONNX y validación lingüística `ESP01` siguen pendientes. |
| **Fase 6 (6.1–6.3)** | Biblioteca básica de señas validadas (`SHOULD`); ejercicios/progreso/paneles (`COULD` si hay tiempo) | 5.2 (y catálogo `3.1`) | **Pendiente (reducida)** | Solo señas validadas por `ESP01` sin imágenes ASL/ficticias; ejercicios y paneles administrativos opcionales. |
| **Fase 7 (7.1–7.4)** | PWA y funcionamiento offline (`COULD` – opcional para la demostración académica) | 5.4 | **Opcional (pospuesta)** | Priorizar ejecución local reproducible para la defensa académica; PWA offline completa no exigida. |
| **Fase 8 (8.1–8.5)** | Pruebas funcionales, informe experimental real, usabilidad proporcional, manual de ejecución y defensa académica | Fases 5 y 6 | **Pendiente (reajustada)** | Demostración estable en vivo, evidencias reales, documentación final y repositorio reproducible (`npm ci`). *(Publicación comercial no obligatoria).* |

---

## 4. Riesgos Clave y Ciclo Obligatorio de Ejecución

- **Riesgos principales activos** (detalle y mitigaciones en [16_riesgos_limitaciones.md](16_riesgos_limitaciones.md)): escasez de señas estáticas en fuentes públicas (`RT01`), disponibilidad de especialistas `ESP01` y validación jurídica LOPDP (`RL02`, `RL03`), confusión geométrica entre señas (`RT02`), falsos positivos OOD (`RT04`), límites de Supabase Free Tier (pausa 7 días / 0 backups automáticos) y limitaciones trazables `LIM-01`–`LIM-09` (escenarios dinámicos bloqueados por Compuerta 3.1 y auditorías manuales). *(Riesgo `T1.2-03` de vulnerabilidades en `vitest` resuelto en Prompt 07.7 con 0 vulnerabilidades).*
- **Ciclo obligatorio para toda entrega futura:** **1. Explorar → 2. Planificar → 3. Solicitar aprobación humana → 4. Implementar → 5. Verificar → 6. Presentar resultados → 7. Integrar en Git.** Prohibido avanzar automáticamente entre entregas.
