# Descomposición de Tareas Verificables (`tasks.md`) – Signa AI

**Proyecto:** Signa AI  
**Convención de estado real:**
- **`Completada`:** Implementada, verificada con evidencias reales e integrada en Git.
- **`Parcial`:** Base visual o documental implementada; falta integración técnica o validación externa en entregas futuras.
- **`Pendiente`:** No iniciada todavía; esperando su entrega y aprobación expresa.
- **`Bloqueada`:** Depende de compuertas externas (validación jurídica LOPDP, designación del Responsable del Tratamiento o dictamen `ESP01`).

---

## 1. Fase 0 y Entrega 1.1 (Línea Base Ejecutada)

| ID | Descripción de la tarea | Requisitos | Dependencias | Criterios de aceptación | Pruebas requeridas | Estado real |
|---|---|---|---|---|---|---|
| **T0-01** | Especificación inicial de ingeniería de requisitos (`01–16`) y auditoría independiente (`17`) | `RF01–RF32`, `RNF01–RNF24` | Ninguna | 17 documentos coherentes sin hallazgos críticos abiertos y sin código fuente. | Revisión cruzada e inventario de trazabilidad. | **Completada** (`6f2b5cc`) |
| **T1.1-01** | Inicializar React 19, TypeScript estricto, Vite 6, Tailwind 4, React Router 7, ESLint (`jsx-a11y`), Prettier, Vitest y Git | `RNF19` | `T0-01` | `typecheck`, `lint`, `format:check` y `build` con 0 errores. | `npm run typecheck`, `lint`, `format:check`, `build`. | **Completada** (`6f2b5cc`) |
| **T1.1-02** | Implementar sistema de diseño (tokens claro/oscuro, `SignaLogo`, 20 componentes UI, accesibilidad base y preparación PWA) | `RF30` (base), `RNF10–RNF12`, `RNF15` | `T1.1-01` | Contraste AA verificado en tokens, controles ≥ 44 px, modo claro/oscuro persistido y anti-FOUC. | Vitest (`ThemeAndAccessibility`, `ComponentsAndPages`) + Playwright `axe-core`. | **Completada** (`6f2b5cc`, `ae98759`) |
| **T1.1-03** | Construir 8 rutas públicas, bloqueo de 8 rutas protegidas, página 404 y modal preliminar de privacidad sin activar cámara | `RF01–RF02`, `RF10–RF12`, `RF14`, `RF16–RF17`, `RF19–RF21` (base visual) | `T1.1-02` | `Escape` no registra aceptación ni abre workspace; 0 llamadas `getUserMedia`; 8/8 rutas bloqueadas; edición/copia/pantalla grande locales. | Vitest (`24/24`) + Playwright (`5/5` suites). | **Completada** (`6f2b5cc`, `b37db6c`, `ae98759`) |
| **T1.1-04** | Validación final en Playwright Chromium + `axe-core` (5 viewports `360–1440 px`), 10 capturas PNG, `npm audit` y revisión `G31-02` | `RNF10`, `RNF15`, `RNF21` | `T1.1-03` | 0 desbordamiento horizontal, 0 violaciones `axe-core`, 10 capturas reales y `G31-02` en `verificacion_parcial`. | `npm run test:e2e`, `npm audit`. | **Completada** (`b37db6c`) |
| **T1.1-05** | Refinamiento visual y UX (hero 2 columnas con SVG conceptual de 21 nodos, lenguaje público simplificado, anti-FOUC y 10 nuevas capturas) | `RNF10`, `RNF13`, `RNF15` | `T1.1-04` | Sin jerga técnica en páginas públicas, 0 regresiones, 10 nuevas capturas verificadas. | Regresión completa + `npm run test:e2e`. | **Completada** (`ae98759`) |
| **T1.1-06** | Alineación metodológica SDD (`AGENTS.md`, `spec.md`, `DESIGN.md`, `ADR-001–008`, `plan.md`, `tasks.md`, `checklist_calidad.md`, `bitacora_ia.md`, `matriz_metodologica.md` y actualización Sec. 4 de `15`) | Gobernanza SDD | `T1.1-05` | 16 archivos SDD creados, referencias íntegras, sin cambios funcionales y regresión completa aprobada. | `typecheck`, `lint`, `format:check`, `test`, `build`, `test:e2e`. | **Completada** (`526873f` – aprobada en Prompt 07) |

---

## 2. Fase 1 – Resto de Fundaciones (Entregas 1.2 y 1.3)

| ID | Descripción de la tarea | Requisitos | Dependencias | Criterios de aceptación | Pruebas requeridas | Estado real |
|---|---|---|---|---|---|---|
| **T1.2-01** | Configurar entorno `signa-ai-dev` en Supabase (PostgreSQL 17) y migraciones SQL versionadas de las 21 entidades (`000100`–`000750`) con triggers, RPCs transaccionales, vistas `security_invoker`, RLS y correcciones `SQL-01`–`SQL-07` | `RNF01`, `RNF02`, `RNF04`, `RNF06` | Aprobación para Entrega 1.2 | 21 tablas con PK, FK, `CHECK` (edad ≥ 18, modelo activo único, anti-fuga `RN16`), Compuerta 3.1 en backend y RLS validado en instancia real. | Validación de 8 migraciones + `negative_rls_checks.sql` + `npm run test:supabase` (9/9 históricas en `2f7de1b`, 5/5 anónimas en `f803370`). | **Completada y cerrada (Prompt 07.8)** *(4 pruebas autenticadas pendientes de revalidación en Vitest 4 si se activa Auth)* |
| **T1.2-02** | Configurar 4 buckets privados (`recursos-educativos`, `recursos-pendientes`, `muestras-privadas`, `modelos-ia`), validación MIME sin SVG/magic bytes, `.env.example` y servicios TypeScript modulares | `RNF02`, `RNF03`, `RNF19` | `T1.2-01` | 4 buckets privados sin `UPDATE` ni SVG, anti-sustitución `DELETE`+`INSERT`; 0 secretos en Git; servicios con degradación `NOT_CONFIGURED`; acceso anónimo denegado verificado en vivo. | Unitarias (`SupabaseServices.test.ts`), estáticas (`migrations_static.test.ts` 9/9) y `npm run test:supabase` (9/9 históricas + 5/5 anónimas bajo `vitest@4.1.12`). | **Completada y cerrada (Prompt 07.8)** |
| **T1.2-03** | Actualizar de forma controlada `vitest` (`3.2.7` → `4.1.12`) y sus dependencias transitivas (`@vitest/mocker` `4.1.12`, eliminación de `tinypool`) para remediar `GHSA-82fw-gwwq-j7x9`, `GHSA-qxg6-89mg-rqv8`, `GHSA-5gmw-xhrv-c9v3` y `GHSA-85c8-ppgw-ccpr` antes de aprobar Entrega 1.2 / avanzar a Entrega 1.3 | `RNF02`, `RNF19` | Autorización expresa independiente (Prompt 07.7) | `npm audit` con **0 vulnerabilidades totales** sin usar `--force`; `npm ci` reproducible; compatibilidad validada con Vite 6, `jsdom`, `@testing-library/react` y `rls_integration.test.ts`. | `npm audit`, `npm ci`, `typecheck`, `lint`, `format:check`, `test` (43/43), `build`, `test:e2e` dual (5/5 + 5/5) y 5/5 anónimas reales. | **Completada y aprobada (`f803370`, Prompt 07.8)** |
| **T1.3-00** | *(Entrega 1.3 reducida – Prototipo académico)* Consolidar controles mínimos de privacidad, aviso honesto de procesamiento local y preparación de permisos previos a cámara en flujo sin registro (`RN02`, `RN03`) | `RF01`, `RF02`, `RN02` | Cierre 1.2 + aprobación de `22_reajuste_alcance_prototipo_academico.md` | Cámara bloqueada sin aceptación previa; 0 llamadas automáticas a `getUserMedia`; rutas protegidas intactas y bloqueadas; aviso obligatorio visible. | Unitarias RTL + Playwright privacidad/permisos + validación física 12/12. | **Completada y aprobada (`dc26b28`, Prompt 09)** |
| **T1.3-01** | Integrar Supabase Auth (`CU09`, `CU10`, `CU21`) y asignación en servidor del rol `APR01` en registro | `RF19`, `RF20`, `RF21`, `RN10` | Exigencia docente o tiempo disponible | Imposible auto-asignar `ESP01`/`ADM01`; errores genéricos; revalidación de 4 pruebas autenticadas bajo `vitest@4.1.12`. | Pruebas integración Auth + intentos de escalamiento. | **Pospuesta / Opcional (`COULD` – Prompt 07.8)** |
| **T1.3-02** | Integrar paneles autenticados con políticas RLS por rol (`APR01`, `ESP01`, `ADM01`) y vistas de auditoría | `RF21`, `RF29`, `RNF01`, `RNF04` | `T1.3-01` | Políticas RLS ya desplegadas y validadas en BD (`T1.2-01`); UI administrativa solo si se habilita Auth. | Suite negativa RLS multi-rol bajo `vitest@4.1.12`. | **Pospuesta / Opcional (`COULD` – BD ya lista en 1.2)** |
| **T1.3-03** | Implementar registro jurídico definitivo de privacidad (`CU01`) y módulo de derechos ARCO+P (`CU20`) | `RF01`, `RF04`, `RNF06` | `T1.3-01`, `G31-06`, `G31-07` | Textos validados jurídicamente bajo LOPDP; exportación JSON propia y revocación trazable. | Pruebas E2E privacidad + ARCO+P. | **Bloqueada (`G31-06`/`G31-07`) / Opcional para prototipo sin registro** |

---

## 3. Fase 2 – Motor de Visión Artificial Local (Entregas 2.1 – 2.3)

| ID | Descripción de la tarea | Requisitos | Dependencias | Criterios de aceptación | Pruebas requeridas | Estado real |
|---|---|---|---|---|---|---|
| **T2.1-01** | Implementar `cameraController` / `useCameraController` (`getUserMedia({ video: true, audio: false })`), conmutación frontal/trasera, pausa liberando pistas y parada automática | `RF05`, `CU02`, `RN02` | `T1.3-00` | Sin auto-activación; `track.stop()` al pausar, apagar, desmontar, ocultar pestaña o revocar privacidad; manejo accesible de permisos denegados. | Unitarias mocks (`CameraAndVision.test.tsx`) + Playwright (`vision_camera.spec.ts`) + prueba manual física 12/12 aprobada. | **Completada y aprobada (`dc26b28`, Prompt 09)** |
| **T2.2-01** | Integrar `@mediapipe/tasks-vision@1.4.0` (`HandLandmarker`) desde `/public/mediapipe/` locales + Canvas 21 puntos/conexiones + fallback GPU→CPU + métricas FPS/ms | `RF06`, `RNF05`, `RNF08` | `T2.1-01` | 0 peticiones CDN/video; soporte 0/1/2 manos; espejo visual sin mutar landmarks crudos; métricas reales medidas (`17 fps`, `34.4/21.8 ms`, `GPU`). | Unitarias mocks + Playwright Chromium + verificación física manual 12/12 aprobada. | **Completada y aprobada (`cfb486d`/`0fad2ed`, Prompt 09)** |
| **T2.3-01** | Implementar extractor y normalizador activo `signa_lsec_features_v2` (132 `float32`: 126 intra-mano + 2 máscara + 4 inter-manual X–Y) en TypeScript con contrato JSON, estabilización visual, contadores diagnósticos y fixtures sintéticos `v2` | `RF07`, `RNF19`, `RNF22` | `T2.2-01` | Dimensión fija visible (`132 float32`), sin `delta_wrist_z`, distancia X–Y sin doble normalización, invalidación instantánea sin reutilización, estabilización visual, 0 `NaN`/`Infinity`, fixtures `v2` ≤ $10^{-5}$. | Vitest (`FeatureExtractor.test.ts` + `ExtractionStability.test.tsx`, 65/65) + Playwright dual (7/7 + 7/7). | **Contrato v2 (132 float32) implementado (Prompt 09.2)** *(pendiente comprobación física visual, aprobación final Fase 2, paridad Python en Fase 4 y validación lingüística en Compuerta 3.1)* |

---

## 4. Fase 3 – Dataset Híbrido y Compuerta Temprana 3.1 (Entregas 3.1 – 3.4)

| ID | Descripción de la tarea | Requisitos | Dependencias | Criterios de aceptación | Pruebas requeridas | Estado real |
|---|---|---|---|---|---|---|
| **T3.1-01** | Auditar fuentes públicas LSEC (`AI-Ready Ecuadorian Sign Language Corpus` en Zenodo): licencia de archivos, derechos, clases estáticas e ID de firmantes | `RF26`, `RNF21`, `RN01` | Autorización explícita Fase 3 | Dictamen escrito sobre `G31-01`–`G31-04` y decisión Plan A vs. Plan B. | Auditoría documental/técnica de metadatos y licencia. | **Pendiente** |
| **T3.1-02** | Validar vocabulario preliminar de 25 señas estáticas con especialista acreditado `ESP01` y cerrar validación jurídica LOPDP + Responsable del Tratamiento | `RF03`, `RF25`, `RNF06`, `RN11` | Enlace institucional `ESP01` y asesoría legal | Acta firmada de 15–30 señas LSEC + consentimiento informado LOPDP aprobado (`G31-05`–`G31-07`). | Revisión lingüística e institucional. | **Bloqueada (`G31-05`, `G31-06`, `G31-07`)** |
| **T3.2-01** | Implementar registro seudonimizado `PAR01` (`CU22`) y captura supervisada por `ESP01` (`CU14`) priorizando landmarks | `RF03`, `RF22`, `RF23`, `RN06`–`RN08` | `T1.3-02`, `T2.3-01`, `T3.1-02` | Bloqueo estricto edad < 18 o sin consentimiento; 0 PII en `muestras_entrenamiento`; mínimo viable ≥ 12 adultos. | Pruebas seguridad/RLS + auditoría de calidad de capturas. | **Bloqueada por Compuerta 3.1** |
| **T3.3-01** | Implementar cola de validación lingüística `ESP01` (`CU15`) con visor de landmarks y URLs firmadas ≤ 15 min | `RF24`, `RNF03`, `RNF21`, `RN09` | `T3.2-01` | 100% muestras dictaminadas; motivo obligatorio en rechazos; Kappa ≥ 0,80 si ≥ 2 especialistas. | Pruebas funcionales + expiración URL firmada. | **Pendiente** |
| **T3.4-01** | Consolidar, deduplicar, particionar estrictamente por participante/sesiones y congelar versión SemVer `v1.0.0` + OOD (`CU24`) | `RF26`, `RNF22`–`RNF24`, `RN16` | `T3.3-01` | 0 fuga de participantes/sesiones; restricción a fuentes sin ID de firmante; checksum SHA-256. | Script automatizado *leakage check* + integridad. | **Pendiente** |

---

## 5. Fases 4 y 5 – Entrenamiento IA y Reconocimiento Inteligente (Ruta Crítica)

| ID | Descripción de la tarea | Requisitos | Dependencias | Criterios de aceptación | Pruebas requeridas | Estado real |
|---|---|---|---|---|---|---|
| **T4.1-01** | Entrenar líneas base reproducibles (RF, SVM, MLP) con `StratifiedGroupKFold` y semilla fija sin tocar `test` hold-out | `RNF22`, `RN16`, `RN17` | `T3.4-01` | Re-ejecución idéntica; ablación del esquema `v1` (133 vars). | Script de reproducibilidad + validación cruzada. | **Pendiente** |
| **T4.2-01** | Calibrar probabilidades (ECE/Brier) y optimizar umbrales de rechazo ($\tau_{conf}$, $\tau_{margen}$, $\tau_{entropia}$) con OOD-Val | `RF11`, `RN13` | `T4.1-01` | Compromiso FAR/FRR documentado antes de abrir `test`. | Curvas de calibración y evaluación OOD-Val. | **Pendiente** |
| **T4.3-01** | Evaluar modelo finalista una sola vez en `test` hold-out (participantes no vistos) y `OOD-Test`, registrando métricas reales | `RF28`, `RNF24`, `RN17` | `T4.2-01` | Todas las métricas registradas sin simulaciones (metas: F1 macro ≥ 85%, FAR ≤ 10%, FRR ≤ 12%). | Reporte experimental + matriz de confusión. | **Pendiente** |
| **T4.4-01** | Exportar `Pipeline` ganador a ONNX (`skl2onnx`, `zipmap: False`, `target_opset` fijado) y verificar paridad + SHA-256 | `RF27`, `RNF07`, `RNF09`, `RNF23` | `T4.3-01` | Concordancia 100% clase, error prob. ≤ $10^{-4}$, peso ≤ 5 MB, latencia ≤ 30 ms. | Suite paridad Python vs. `onnxruntime-web`. | **Pendiente** |
| **T5.1-01** | Integrar `OnnxModelRunner` (`onnxruntime-web` WASM `numThreads=1`) con verificación SHA-256 y manifiesto dinámico | `RF08`, `RNF07`, `RNF20`, `RN19` | `T2.3-01`, `T4.4-01` | Rechaza hash corrupto o esquema incompatible; 0 envíos de red en inferencia. | Pruebas unitarias de integridad + inferencia local. | **Pendiente** |
| **T5.2-01** | Conectar flujo completo de 12 pasos: estabilizador temporal, rechazo OOD, confianza orientativa y `aria-live` (`CU03`, `CU04`) | `RF08`–`RF11`, `RN13`–`RN15` | `T5.1-01` | Tiempo total estabilizado ≤ 1.000 ms; 0 persistencia cotidiana; gestos OOD rechazados. | Pruebas E2E + inspección red/storage. | **Pendiente** |
| **T5.3-01** | Conectar confirmación manual de señas al `MessageComposer`, Web Share API e historial voluntario *opt-in* (`CU05`, `CU07`, `CU23`) | `RF12`, `RF14`, `RF15`, `RN12` | `T5.2-01` | 0 inserciones automáticas sin confirmación; historial vacío por defecto. | Pruebas E2E constructor + historial *opt-in*. | **Pendiente** |
| **T5.4-01** | Integrar `SpeechService` (Web Speech API `es-*`, `onvoiceschanged`, prioridad voz local offline) preservando "Pantalla grande" | `RF13`, `CU06`, `RN22` | `T5.3-01` | Reproducción fluida donde existan voces; degradación sin errores sin voz local. | Matriz pruebas TTS multi-navegador. | **Pendiente** |

---

## 6. Fases 6, 7 y 8 – Plataforma Educativa, Offline y Validación Final

| ID | Descripción de la tarea | Requisitos | Dependencias | Criterios de aceptación | Pruebas requeridas | Estado real |
|---|---|---|---|---|---|---|
| **T6.1-01** | Implementar biblioteca básica pública con fichas LSEC validadas del subconjunto académico (`CU11`, `SHOULD`) | `RF16`, `RN09` | `T3.1-02` | Solo señas validadas por `ESP01`; `alt` obligatorio en recursos visuales; sin imágenes ASL. | Pruebas funcionales y accesibilidad. | **Pendiente (`SHOULD`)** |
| **T6.2-01** | Implementar ejercicios básicos / modo práctica guiada (`CU12`, `COULD`) reutilizando el motor de reconocimiento | `RF17`, `RN04`, `RN22` | `T5.2-01`, `T6.1-01` | Retroalimentación 100% visual; 0 guardado de video; solo si existe tiempo suficiente. | Pruebas funcionales práctica básica. | **Pospuesta / Opcional (`COULD`)** |
| **T6.3-01** | Implementar panel de progreso `APR01` (`CU13`) y paneles administrativos completos (`CU17`, `CU18`, `CU19`, `CU24`) | `RF18`, `RF27`–`RF29` | `T1.3-01`, `T6.2-01`, `T4.4-01` | Aislamiento RLS de progreso; gestión administrativa completa solo si se habilita Auth. | Pruebas RLS + E2E paneles admin. | **Pospuesta / Opcional (`COULD`)** |
| **T7.1-01** | Configurar `vite-plugin-pwa`, Service Worker, `Dexie.js` (IndexedDB) y sincronización diferida | `RF30`–`RF32`, `RNF09`, `RNF17` | `T5.4-01` | Ejecución offline completa (no exigida para la demostración académica). | Pruebas en modo avión + Lighthouse PWA. | **Pospuesta / Opcional (`COULD`)** |
| **T7.4-01** | Verificar compatibilidad en navegadores y tamaños de pantalla utilizados en la demostración | `RNF15`, `RNF16` | `T5.4-01` | Comportamiento reproducible documentado en el entorno de demostración. | Checklist multi-navegador acotado. | **Pendiente (`SHOULD`)** |
| **T8.1-01** | Ejecutar pruebas funcionales E2E integrales e informe experimental real del modelo entrenado | `RNF01`–`RNF09`, `RNF24` | `T5.4-01`, `T6.1-01` | 0 defectos bloqueantes; 0 vulnerabilidades críticas/altas; métricas reales verificadas sin simulaciones. | Suite E2E + informe experimental real. | **Pendiente** |
| **T8.4-01** | Ejecutar pruebas de usabilidad proporcionales al prototipo académico y revisión de accesibilidad | `RNF10`–`RNF14` | `T8.1-01` | Resultados reales de usabilidad y limitaciones WCAG documentados honestamente (`LIM-09`). | Protocolo proporcional de evaluación + revisión de teclado/lector. | **Pendiente** |
| **T8.5-01** | Preparar documentación final, manual de ejecución reproducible y demostración académica | `RNF18`, `RNF19` | `T8.4-01` | Repositorio instalable con `npm ci`, manual de ejecución claro y defensa en vivo estable. *(Publicación comercial no requerida).* | Verificación reproducible en entorno limpio. | **Pendiente** |
