# Matriz Metodológica de Correspondencia (`matriz_metodologica.md`) – Signa AI

**Proyecto:** Signa AI – *Conectando personas, eliminando barreras.*  
**Referencia académica adoptada:**
- **Documento:** *De la idea a la app: Desarrollo móvil potenciado por inteligencia artificial*
- **Autora:** Ing. Mónica López González
- **Repositorio de referencia académica:** `https://github.com/mlopezgl/ApuntIA`

---

## 1. Deslinde Académico: Buenas Prácticas Adoptadas vs. Propuesta Original de Signa AI

El proyecto **ApuntIA** constituye únicamente una guía académica y tecnológica proporcionada durante la actividad de internacionalización de la asignatura. **Signa AI es nuestra propuesta original** enfocada en la Lengua de Señas Ecuatoriana (LSEC).

| Dimensión | Buenas prácticas metodológicas adoptadas de *De la idea a la app* | Decisiones tecnológicas originales de Signa AI *(conservadas)* |
|---|---|---|
| **Gobernanza y especificación (SDD)** | Uso de `AGENTS.md`, especificación concisa del MVP (`spec.md`), sistema visual (`DESIGN.md`), `ADR`, `plan.md`, `tasks.md`, `checklist_calidad.md`, bitácora de uso de IA y ciclo humano-en-el-bucle (*Explorar → Planificar → Aprobar → Implementar → Verificar*). | Conservación íntegra de la ingeniería de requisitos formal de Fase 0 (`01`–`17`: 32 RF, 24 RNF, 24 CU, 22 RN, 21 entidades) y de la numeración incremental Fases 0–8 con Compuerta Temprana 3.1. |
| **Tipo de aplicación y frontend** | Desarrollo móvil-first, diseño responsivo y experiencia limpia centrada en el usuario. | **PWA con React 19 + TypeScript estricto + Vite 6 + Tailwind CSS 4** (no se clona ApuntIA ni se migra a Flutter; ver [ADR-001](adr/ADR-001.md) y [ADR-002](adr/ADR-002.md)). |
| **Backend y seguridad** | Autenticación segura, protección de datos y control de acceso del lado del servidor. | **Supabase (PostgreSQL + Row Level Security + Auth + Storage privado)** alineado con la LOPDP de Ecuador (no se sustituye Supabase por Firebase; ver [ADR-003](adr/ADR-003.md) y [ADR-007](adr/ADR-007.md)). |
| **Inteligencia artificial dentro de la app** | Integración responsable de capacidades de IA con métricas verificables y control de errores/incertidumbre. | **Visión artificial local (`MediaPipe HandLandmarker`) + modelos propios entrenados en Python/Scikit-learn (RF, SVM, MLP) exportados a ONNX Runtime Web (WASM en hilo único)** sobre dataset híbrido LSEC (no se utiliza Gemini como reemplazo del modelo propio LSEC; ver [ADR-004](adr/ADR-004.md), [ADR-005](adr/ADR-005.md) y [ADR-006](adr/ADR-006.md)). |

---

## 2. Matriz de Equivalencia: 7 Fases Académicas vs. Fases 0–8 de Signa AI

Se conserva intacta la numeración original de las **Fases 0 a 8** de Signa AI, estableciendo su correspondencia formal con las **7 fases** de *De la idea a la app*:

| Fase *De la idea a la app* | Fases / Entregas equivalentes en Signa AI | Entregables asociados | Evidencias verificables actuales | Estado real | Actividades pendientes |
|---|---|---|---|---|---|
| **1. Idea y especificación** | **Fase 0** (Ingeniería de requisitos y auditoría) + Compuerta Temprana `3.1` | `01`–`06`, `13`, `15`, `16`, `17`, `spec.md`, `matriz_metodologica.md` | Línea base auditada (12 hallazgos resueltos en `17`), aprobación condicional de Fase 0, commit `6f2b5cc` + `spec.md`. | **Completada en base documental** *(parcial en validaciones externas `3.1`)* | Cerrar `G31-05` (validación del vocabulario preliminar de 25 señas por `ESP01`), `G31-06` (LOPDP) y `G31-07` (Responsable del Tratamiento). |
| **2. Diseño UX/UI** | **Fase 0** (`12`) + **Entrega 1.1** (Identidad visual y refinamiento UX) | `12_diseno_ux_ui_accesibilidad.md`, `18`, `20`, `DESIGN.md`, `tokens.css`, 20 componentes base, `SignaLogo`, `HandLandmarksIllustration` | 20 capturas PNG reales (`entrega_1_1/` y `refinamiento_visual/`), commits `6f2b5cc`, `b37db6c`, `ae98759`, refinamiento visual aprobado. | **Completada para V1.1** *(evolución de paneles protegidos en fases siguientes)* | Diseñar/implementar vistas internas de paneles protegidos (`APR01`, `ESP01`, `ADM01`) en Entregas 1.3, 3.2, 3.3 y 6.3. |
| **3. Arquitectura y stack tecnológico** | **Fase 0** (`07`, `08`, `11`, `14`) + **Entregas 1.1, 1.2, 1.3** | `07`, `08`, `11`, `14`, `21`, `AGENTS.md`, `plan.md`, `tasks.md`, `adr/ADR-001`–`008`, `supabase/migrations/`, `src/services/supabase/`, `evidencias/entrega_1_2/` | Arquitectura de 7 subsistemas, 21 entidades migradas y validadas en PostgreSQL 17 (`000100`–`000750`, 4 buckets privados, 9/9 pruebas reales multi-rol, `negative_rls_checks.sql`, `vitest@4.1.12` con 0 vulnerabilidades, evidencias `01`–`04`), cliente/servicios TS y 8 ADRs. | **En progreso** *(frontend aprobado; backend 1.2 validado y `T1.2-03` resuelta, preparada para aprobación humana final; Auth 1.3 pendiente)* | Obtener aprobación humana final de Entrega 1.2 y ejecutar posteriormente Entrega 1.3 (Auth, privacidad jurídica y ARCO+P) previa autorización. |
| **4. Construcción con agentes de inteligencia artificial** | **Transversal en Fases 1 a 7** (ciclo incremental supervisado) | `AGENTS.md`, `tasks.md`, `bitacora_ia.md`, código fuente modular (`src/`) y pruebas | Flujo supervisado verificado en commits `6f2b5cc`–`2f7de1b` y Prompt 07.7 (`bitacora_ia.md` `BIA-01`–`BIA-10`). | **Activa y verificada en Entregas 1.1 y 1.2** | Mantener el ciclo obligatorio de 7 pasos (*Explorar → Planificar → Aprobar → Implementar → Verificar → Presentar → Integrar*) en Entregas 1.3 a 8.5. |
| **5. Inteligencia artificial dentro de la aplicación** | **Fase 2** (Visión artificial), **Fase 3** (Dataset híbrido), **Fase 4** (Entrenamiento), **Fase 5** (Reconocimiento local + TTS) | `09`, `10`, motor MediaPipe local, esquema `v1` (hipótesis 133 vars), dataset SemVer, modelos ONNX WASM, estabilizador, rechazo OOD, TTS | Especificación técnica, auditoría `H01`/`H02`/`H12` y vistas visuales sin inferencia (`CameraPlaceholder`, `RecognitionResult`, `ConfidenceIndicator`). | **Pendiente / Bloqueada parcialmente por Compuerta 3.1** | Completar Compuerta `3.1` (`G31-01`–`G31-07`), implementar Fase 2, recolectar/validar dataset (Fase 3), entrenar/exportar ONNX (Fase 4) e integrar reconocimiento/TTS (Fase 5). |
| **6. Calidad y seguridad** | **Entregas 1.1 y 1.2** (validación frontend/backend/dependencias), **Entrega 1.3** (Auth/ARCO+P), **Fase 7** (offline), **Entregas 8.1–8.4** | `11`, `13`, `15`, `19`, `21`, `checklist_calidad.md`, suites Vitest `4.1.12`, `negative_rls_checks.sql` y Playwright + `axe-core` | 43/43 Vitest `4.1.12`, 9/9 RLS reales (`2f7de1b`), 5/5 anónimas reales (Prompt 07.7), 5/5 Playwright con y sin Supabase, 0 violaciones `axe-core`, 8/8 rutas bloqueadas y **0 vulnerabilidades en `npm audit`**. | **Activa (frontend, RLS backend 1.2 y dependencias verificados; Auth UI, IA y manuales pendientes)** | Validar escenarios `LIM-01`–`LIM-05` en entorno desechable, auditoría de cero envío de video en vivo (2.2/5.2/8.2), pruebas modo avión (7.3), dispositivos físicos (7.4), evaluación experimental (8.3) y SUS + WCAG 2.2 AA manual (`LIM-09`, 8.4). |
| **7. Publicación y crecimiento** | **Fase 6** (Plataforma educativa), **Fase 7** (PWA offline) y **Entrega 8.5** (Documentación final y despliegue) | Biblioteca LSEC validada, modo práctica, Service Worker + `Dexie.js`, despliegue HTTPS, manuales y líneas de trabajo futuro (`02`) | Preparación inicial de `manifest.webmanifest`, favicon e iconos SVG en `public/`. | **Pendiente** | Implementar Fase 6 (tras priorizar el núcleo de reconocimiento), Fase 7 (PWA offline real) y Entrega 8.5 (despliegue HTTPS y memoria académica final). |

---

## 3. Verificación de Coherencia Metodológica

- **Conservación de numeración original:** Las Fases `0` a `8` y Entregas `1.1` a `8.5` permanecen inalteradas como estructura operativa del proyecto.
- **Compuerta Temprana 3.1 preservada:** Ninguna actividad de descarga de datasets, captura real ni entrenamiento se marca como autorizada o completada.
- **Honestidad de estado:** Se diferencian con claridad las fases completadas documentalmente, implementadas en frontend, pendientes de entregas futuras y bloqueadas por validaciones externas.
