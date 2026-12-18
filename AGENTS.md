# AGENTS.md – Guía de Gobernanza para Agentes de IA en Signa AI

> Este documento define las reglas obligatorias de arquitectura, ingeniería, privacidad, accesibilidad, verificación y control humano para cualquier agente de inteligencia artificial o desarrollador que trabaje sobre el repositorio **Signa AI**.

---

## 1. Contexto del Proyecto

- **Nombre:** Signa AI – Sistema inteligente de reconocimiento de la Lengua de Señas Ecuatoriana mediante visión artificial y aprendizaje automático para facilitar la comunicación inclusiva.
- **Título académico oficial (conservado):** _Desarrollo de una aplicación inteligente para el reconocimiento de señas estáticas de la Lengua de Señas Ecuatoriana (LSEC) mediante visión artificial y aprendizaje automático._
- **Eslogan:** _Conectando personas, eliminando barreras._
- **País y lengua:** Ecuador · **Lengua de Señas Ecuatoriana (LSEC)**. Prohibido confundir LSEC con ASL, LSC, LSE u otras lenguas de señas o asumir equivalencias entre ellas (`RN01`).
- **Naturaleza y alcance vigente (Prototipo Funcional Académico – Prompt 07.8):** Trabajo universitario orientado a demostrar un prototipo funcional reproducible de reconocimiento local de **señas estáticas aisladas** de LSEC (subconjunto propuesto de **~10 a 15 señas** derivado del catálogo preliminar histórico de 25 candidatas, **pendiente de validación lingüística por `ESP01`**), conversión a texto editable, síntesis de voz, biblioteca básica y evaluación experimental real. La autenticación completa, ejercicios avanzados y PWA offline completa pasan a **alcance opcional (`COULD`)** sin eliminar infraestructura ni controles ya implementados (ver [documentacion/22_reajuste_alcance_prototipo_academico.md](documentacion/22_reajuste_alcance_prototipo_academico.md)).
- **Carácter ético:** Proyecto académico, experimental e inclusivo; **no está certificado para producción ni sustituye a intérpretes profesionales de LSEC** ni pretende traducción continua completa (`RN21`).
- **Referencia metodológica académica:** Alineado con _De la idea a la app: Desarrollo móvil potenciado por inteligencia artificial_ (Ing. Mónica López González; repositorio de referencia académica: `https://github.com/mlopezgl/ApuntIA`). Se adoptan sus buenas prácticas de _Spec-Driven Development_ (SDD), sin clonar ApuntIA ni sustituir el stack propio de Signa AI (no se migra a Flutter, no se sustituye Supabase por Firebase y no se usa Gemini como reemplazo del modelo propio LSEC).

---

## 2. Stack Tecnológico Aprobado

### Activo actualmente (Entregas 1.1 y 1.2 cerradas – Línea base `f803370`)

- **Frontend:** React 19, TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`), Vite 6, Tailwind CSS 4 (`@tailwindcss/vite`), React Router 7, Lucide React.
- **Backend (Entrega 1.2 cerrada en `signa-ai-dev`):** `@supabase/supabase-js`, PostgreSQL 17 con 21 tablas, 8 migraciones SQL (`000100`–`000750`), 57 políticas RLS, 4 buckets privados y degradación elegante sin Supabase.
- **Calidad y pruebas:** ESLint 9 + `typescript-eslint` + `eslint-plugin-jsx-a11y`, Prettier 3, Vitest `4.1.12` + React Testing Library (`jsdom`), Playwright + `@axe-core/playwright` (Chromium independiente), **0 vulnerabilidades** en `npm audit`.

### Aprobado para entregas futuras _(NO instalar antes de su entrega autorizada)_

- **Visión artificial local (Fase 2 – prioridad siguiente):** MediaPipe Tasks Vision (`@mediapipe/tasks-vision`, `HandLandmarker` con binarios WASM y `.task` locales) + `MediaDevices`/`getUserMedia` + HTML5 Canvas.
- **Entrenamiento ML offline (Fase 4):** Python, NumPy, Pandas, Scikit-learn (`RandomForestClassifier`, `SVC`, `MLPClassifier`; Keras solo si se justifica experimentalmente) + `skl2onnx` (`zipmap: False`).
- **Inferencia local en navegador (Fase 5):** ONNX Runtime Web (`onnxruntime-web`), ejecución inicial **WASM en hilo único** (`numThreads = 1`).
- **Texto a voz (Entrega 5.4):** Web Speech API (`SpeechSynthesis`) con respaldo visual ("Pantalla grande"), sin garantizar disponibilidad offline universal.
- **Opcionales (`COULD`):** flujos completos de Supabase Auth / paneles protegidos (Entrega 1.3 ampliada, solo si se requieren) y `vite-plugin-pwa` / `Dexie.js` (Fase 7).

---

## 3. Arquitectura Modular (7 Subsistemas) y Rutas Vigentes

1. **Frontend accesible (`src/`):** React, tokens WCAG 2.2 AA (`src/styles/tokens.css`), componentes base (`src/components/ui`, `layout`, `accessibility`), módulos de dominio (`src/features/*`).
2. **Motor de visión artificial local** _(Fase 2 – `@mediapipe/tasks-vision@1.4.0` local + contrato activo `signa_lsec_features_v2` de 132 características `float32`, sustituyendo al `v1` histórico de 133; sujeto a validación lingüística)._
3. **Motor de inferencia local** _(Fase 5 – ONNX Runtime Web WASM + rechazo OOD + estabilización temporal)._
4. **Almacenamiento local offline** _(Fase 7 – Service Worker + Dexie.js)._
5. **Backend gestionado** _(Entregas 1.2–1.3 – Supabase PostgreSQL + RLS + Auth + Storage privado)._
6. **Gestión de datasets híbridos** _(Fase 3 – Compuerta Temprana 3.1, `PAR01`, `ESP01`, SemVer)._
7. **Pipeline de entrenamiento reproducible** _(Fase 4 – Python, `StratifiedGroupKFold` por participante)._

### Rutas oficiales vigentes (`src/config/routes.ts`)

- **Públicas:** `/`, `/reconocimiento`, `/biblioteca`, `/aprender`, `/privacidad`, `/acerca-de`, `/login`, `/registro`.
- **Protegidas (bloqueadas por `ProtectedRouteGuard` hasta Entrega 1.3):** `/aprendiz`, `/especialista`, `/especialista/dataset`, `/especialista/validacion`, `/admin`, `/admin/modelos`, `/admin/metricas`, `/admin/usuarios`.
- **Fallback:** `*` → `NotFoundPage` (404).
- _(Nota de evolución: reemplazan los borradores conceptuales de Fase 0 en `12_diseno_ux_ui_accesibilidad.md` como `/reconocer` o `/panel/*`)._

---

## 4. Convenciones de Programación

- **Idioma:** Interfaz de usuario y documentación en español claro de Ecuador; identificadores de código, tipos y archivos en inglés o convenciones existentes coherentes con `src/`.
- **Lenguaje en vistas públicas:** Mantener tono claro, accesible y libre de jerga técnica interna (entregas, fases, ONNX, RN, Compuerta 3.1 viven en `/acerca-de` y `documentacion/`).
- **TypeScript estricto:** Cero uso de `any` injustificado; tipado explícito en props, estados y contratos.
- **Separación de responsabilidades:** Prohibido colocar lógica de inferencia de IA o llamadas directas de red dentro de componentes visuales genéricos (`src/components/ui/`).
- **Formato y estilo:** Prettier obligatorio (`.prettierrc`), ESLint con `eslint-plugin-jsx-a11y` sin errores ni advertencias, commits atómicos estilo _Conventional Commits_ (`feat`, `fix`, `docs`, `test`, `style`, `chore`).

---

## 5. Comandos de Verificación Obligatorios

Antes de proponer el cierre de cualquier entrega, ejecutar y verificar con éxito:

```bash
npm run typecheck     # tsc -b --noEmit (TypeScript estricto)
npm run lint          # eslint . (incluye jsx-a11y)
npm run format:check  # prettier --check .
npm run test          # vitest run (pruebas unitarias e integración)
npm run build         # tsc -b && vite build (compilación producción)
npm run test:e2e      # playwright test (responsive 360-1440 px + axe-core + seguridad)
```

---

## 6. Restricciones de Seguridad, Privacidad y Accesibilidad

- **Cero secretos ni credenciales:** Prohibido almacenar claves privadas, `SUPABASE_SERVICE_ROLE_KEY`, tokens, contraseñas o datos personales reales en el repositorio, pruebas o bitácoras.
- **Privacidad por diseño (LOPDP – Ecuador):**
  - El aviso de privacidad debe mostrarse antes del reconocimiento y **nunca** activa la cámara automáticamente (`RN02`).
  - El reconocimiento cotidiano no requiere cuenta (`RN03`) ni almacena imágenes, videos ni landmarks (`RN04`).
  - Prohibido el reconocimiento facial y la identificación biométrica de personas.
  - Diferenciar estrictamente los 5 actos de autorización (`RN05`).
- **Seguridad RBAC/RLS:** Jamás crear autenticación simulada ni permitir acceso a rutas protegidas manipulando la URL; toda autorización real deberá validarse en servidor con RLS (`RN10`).
- **Accesibilidad (objetivo WCAG 2.2 Nivel AA):**
  - HTML semántico con exactamente un `<h1>` por página, `SkipLink`, foco visible, `useFocusTrap` en modales, regiones `aria-live`, controles ≥ 44×44 px, respeto a `prefers-reduced-motion`, contraste AA verificado en claro y oscuro, y no depender nunca únicamente del color ni del sonido (`RN22`).
  - **No declarar conformidad definitiva WCAG 2.2 AA** basándose solo en pruebas automatizadas (`axe-core`); la conformidad formal requiere auditoría manual con lectores de pantalla y usuarios reales (Fase 8).

---

## 7. Prohibiciones de Integridad Científica y Ciclo Obligatorio de Entregas

- **Prohibido inventar** resultados experimentales, métricas de precisión, porcentajes de confianza, estadísticas nacionales, citas bibliográficas, datos del responsable del tratamiento, imágenes de LSEC, datasets o pruebas no ejecutadas.
- **Compuerta Temprana 3.1 activa:** No descargar datasets, no capturar muestras reales de participantes ni entrenar modelos mientras `G31-01`–`G31-07` no cuenten con autorización formal.
- **Ciclo obligatorio para toda entrega futura (aprobación humana obligatoria):**
  1. **Explorar** (inspeccionar código, docs y estado real).
  2. **Planificar** (proponer alcance acotado, riesgos y pruebas).
  3. **Solicitar aprobación humana expresa** antes de cambiar código o avanzar de entrega.
  4. **Implementar** respetando estrictamente el alcance aprobado.
  5. **Verificar** ejecutando toda la batería aplicable de pruebas.
  6. **Presentar resultados** con evidencias reales verificables.
  7. **Revisar e integrar mediante Git** en commits limpios y trazables.

---

## 8. Mapa de Documentación del Proyecto

- **Capa SDD (Spec-Driven Development):**
  - [documentacion/spec.md](documentacion/spec.md) – Especificación resumida del MVP, historias de usuario y MoSCoW.
  - [documentacion/DESIGN.md](documentacion/DESIGN.md) – Sistema visual implementado y accesibilidad.
  - [documentacion/adr/](documentacion/adr/) – Registros de decisiones arquitectónicas (`ADR-001` a `ADR-008`).
  - [documentacion/plan.md](documentacion/plan.md) – Plan técnico consolidado y criterios Go/No-Go.
  - [documentacion/tasks.md](documentacion/tasks.md) – Tareas verificables por entrega con estado real.
  - [documentacion/checklist_calidad.md](documentacion/checklist_calidad.md) – Controles de calidad, seguridad, IA y revisión humana.
  - [documentacion/bitacora_ia.md](documentacion/bitacora_ia.md) – Bitácora académica verificable de uso de IA.
  - [documentacion/matriz_metodologica.md](documentacion/matriz_metodologica.md) – Equivalencia con _De la idea a la app_.
- **Línea base histórica y entregas (`01`–`22`):**
  - Fase 0 y auditoría: `documentacion/01_planteamiento_problema.md` a `documentacion/17_auditoria_fase_0.md`.
  - Entrega 1.1, validación y refinamiento visual: `18_entrega_1_1_frontend.md`, `19_validacion_final_entrega_1_1.md`, `20_refinamiento_visual_ux.md` y evidencias en `documentacion/evidencias/`.
  - Entrega 1.2 (cerrada) y reajuste académico: [21_entrega_1_2_backend_supabase.md](documentacion/21_entrega_1_2_backend_supabase.md), `documentacion/evidencias/entrega_1_2/` y [22_reajuste_alcance_prototipo_academico.md](documentacion/22_reajuste_alcance_prototipo_academico.md).
