# 30. Cierre del Prototipo Funcional Académico y Preparación del Repositorio GitHub

**Proyecto:** Signa AI – *Conectando personas, eliminando barreras.*  
**Título académico oficial:** *Desarrollo de una aplicación inteligente para el reconocimiento de señas estáticas de la Lengua de Señas Ecuatoriana (LSEC) mediante visión artificial y aprendizaje automático.*  
**Línea base técnica cerrada:** Commit `90ae484`  
**Fecha de cierre de entrega universitaria:** `2026-12-19` *(entrega `2026-12-20`)*  
**Compuerta Temprana 3.1:** **BLOQUEADA** *(fases científicas de recolección, entrenamiento y evaluación estadística permanecen abiertas como trabajo futuro)*

---

## 1. Alcance Académico Entregado y Aprobación Humana Definitiva

El desarrollo funcional del **prototipo académico demostrativo** queda cerrado para la entrega universitaria con base en las aprobaciones físicas y verificaciones automatizadas reales:

### 1.1 Registro de comprobación física definitiva (PROMPT 12 sobre `90ae484`)
| Comprobación física | Resultado |
| :--- | :---: |
| Letra `A` se reconoce correctamente | **Aprobado** |
| Letra `E` se reconoce correctamente | **Aprobado** |
| Disminución de confusión entre `A` y `E` | **Aprobado** |
| Letra `O` se reconoce con mayor estabilidad | **Aprobado** |
| Letras `I`, `U` y `L` continúan funcionando | **Aprobado** |
| Reproducción del mensaje por voz | **Aprobado** |
| Observaciones adicionales | Ninguna |
| **Resumen final** | **`6/6` comprobaciones finales aprobadas** |

### 1.2 Acumulado de validación física y automatizada
- **Comprobación física previa (`61e984e`):** `6/6` letras experimentales reconocidas (`A, E, I, O, U, L`) y `6/6` funcionalidades principales comprobadas (cámara y landmarks, confirmación de letras, construcción de palabras, reproducción por voz, rechazo de gestos desconocidos y limpieza de predicciones al detener cámara).
- **Fase 2 aprobada previamente (`1cbcb4a` / `0a2eb6f`):** `6/6` comprobaciones físicas de extracción `signa_lsec_features_v2` (`132 float32`, observación física `369/384` vectores válidos [`96,09 %`], `15` rechazados [`3,91 %`], motivo frecuente `DUPLICATE_HANDEDNESS`).
- **Verificación automatizada final:** `74/74` pruebas unitarias e integración (Vitest `4.1.12`), `7/7` pruebas E2E Playwright Chromium + `@axe-core/playwright` (`0` violaciones WCAG 2.0/2.1/2.2 A/AA), `typecheck` 0 errores, `lint` 0 errores/warnings, `format:check` 100 %, `build` exitoso, `npm audit` y `npm audit --omit=dev` con **0 vulnerabilidades**, y ejecución verificada **sin credenciales privadas de Supabase**.
- **Rigor científico:** Ninguno de estos resultados representa una precisión estadística del 100 % ni equivale a una evaluación formal sobre un dataset multi-participante.

---

## 2. Resumen Técnico Consolidado

- **Arquitectura demostrativa:** `Cámara local (solo video)` → `MediaPipe HandLandmarker 1.4.0 (WASM + .task locales)` → `21 landmarks 3D` → `Extractor determinista signa_lsec_features_v2 (132 float32)` → `Clasificador geométrico experimental (A, E, I, O, U, L + rechazo desconocido/ambiguo)` → `Estabilizador temporal (500 ms, >= 4 fotogramas)` → `Confirmación manual` → `Constructor de mensajes` → `Web Speech API / Pantalla grande`.
- **Infraestructura complementaria:** Backend Supabase/PostgreSQL (`Entrega 1.2`, 21 tablas, 8 migraciones SQL, 57 políticas RLS, 4 buckets privados validados en `signa-ai-dev`), no requerido para ejecutar el reconocimiento visual local.
- **Tecnologías verificadas:** React `19.3.1`, TypeScript `5.7.3`, Vite `6.4.6`, Tailwind CSS `4.3.5`, React Router `7.18.7`, Lucide React `0.475.0`, `@mediapipe/tasks-vision@1.4.0`, `@supabase/supabase-js@2.120.1`, Web Speech API, Vitest `4.1.12`, Playwright `1.66.0`, `@axe-core/playwright@4.14.1`, ESLint `9.39.5`, Prettier `3.10.3`, Node.js `v26.13.0`, npm `11.20.0`, Git y **Google Antigravity** como herramienta de desarrollo asistido por IA. *(Python, scikit-learn y ONNX se documentan exclusivamente como tecnologías previstas para la etapa futura de entrenamiento).*
- **Privacidad:** Activación voluntaria tras aviso preliminar, procesamiento visual local, cero almacenamiento automático de fotos/videos/rostros/vectores, cero acceso al micrófono (`audio: false`), mensajes transitorios y aviso transparente sobre voces locales vs. potencialmente remotas en `speechSynthesis`.

---

## 3. Auditoría de Seguridad, Activos MediaPipe y Preparación de GitHub

- **Auditoría de archivos rastreados e historial Git completo:**
  - `0` archivos `.env.local` o `.env` reales en el árbol o historial (`git log --all`).
  - `0` claves secretas (`sb_secret_`, `service_role` real, tokens `ghp_`/`github_pat_`, llaves privadas, URLs reales de producción/desarrollo de Supabase).
  - `0` datos personales, consentimientos firmados, imágenes/videos de rostros, datasets reales, archivos CSV/ZIP/ONNX ni `node_modules`.
- **Activos locales de MediaPipe conservados para reproducibilidad:**
  - Se habilitó la excepción `!public/mediapipe/models/hand_landmarker.task` en `.gitignore` manteniendo `*.task` ignorado en el resto del proyecto, de modo que al clonar desde GitHub cualquier revisor disponga de los 5 archivos oficiales de Google MediaPipe (`Apache-2.0`, SHA-256 documentados en [01_activos_locales_mediapipe_y_regresion.md](evidencias/fase_2_vision_artificial/01_activos_locales_mediapipe_y_regresion.md); tamaño máximo por archivo `14,07 MiB`, muy por debajo del límite de 100 MiB de GitHub).
- **Evidencias visuales académicas:** 5 capturas reales de interfaz en `documentacion/evidencias/entrega_academica/` (`01_inicio_escritorio.png` a `05_constructor_mensajes_y_voz.png`, sin rostros ni predicciones simuladas).
- **Estado del repositorio remoto:**
  - Rama actual: `main`.
  - Remotos configurados: **ninguno** (`git remote -v` vacío).
  - GitHub CLI (`gh`): no instalado en el entorno local.
  - **No se creó repositorio remoto ni se ejecutó `git push`** (pendiente de autorización humana expresa; no utilizar el repositorio `ApuntIA` de la docente como destino).
  - Licencia del proyecto: sin asignar licencia nueva sin aprobación expresa del propietario.

---

## 4. Limitaciones y Estado de Fases Científicas Pendientes

Permanecen **expresamente pendientes (no completadas)**:
- **Fase 3 (Compuerta Temprana 3.1 BLOQUEADA):** validación lingüística `ESP01` (`G31-05`), revisión jurídica/institucional LOPDP (`G31-06`), Responsable del Tratamiento (`G31-07`) y recopilación de `signa_lsec_dataset_v1`.
- **Fase 4:** entrenamiento reproducible en Python, calibración de probabilidades, evaluación hold-out independiente por participante y exportación ONNX.
- **Fase 5 (inferencia ML):** sustitución del clasificador geométrico experimental por `onnxruntime-web`.
- **Fases 6–8:** biblioteca LSEC validada por `ESP01`, pruebas de usabilidad con personas sordas/oyentes y auditoría manual formal WCAG 2.2 AA.
