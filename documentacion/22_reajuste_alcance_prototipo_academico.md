# 22. Cierre de la Entrega 1.2 y Reajuste del Alcance a Prototipo Funcional Académico

**Proyecto:** Signa AI – *Conectando personas, eliminando barreras.*  
**Título académico oficial (conservado):** *Desarrollo de una aplicación inteligente para el reconocimiento de señas estáticas de la Lengua de Señas Ecuatoriana (LSEC) mediante visión artificial y aprendizaje automático.*  
**Naturaleza del producto resultante:** **Prototipo funcional académico universitario** (no una aplicación comercial lista para publicación masiva ni certificada para producción).  
**Línea base de partida:** Commit `f803370`  
**Estado:** **Entrega 1.2 cerrada formalmente · Reajuste de alcance propuesto – Pendiente de aprobación humana.**

---

## 1. Cierre Formal de la Entrega 1.2 (Backend y Base de Datos Supabase)

Con base en los resultados verificados de los PROMPTS 07.1 a 07.7 (commits `705c0b4`, `1e95bba`, `871383d`, `2f7de1b` y `f803370`), queda **aprobado y cerrado formalmente el alcance técnico de la Entrega 1.2**:

- **Infraestructura desplegada y verificada en `signa-ai-dev` (PostgreSQL `17.12`):** 8/8 migraciones sincronizadas (`20261217000100` a `20261217000750`), 21 tablas PostgreSQL con RLS habilitado, 57 políticas RLS, 16 triggers, 23 funciones internas en `private_signa`, 11 RPCs públicas, 3 vistas `security_invoker`, 3 roles técnicos y 4 buckets privados sin SVG ni `UPDATE`.
- **Correcciones de seguridad y runtime:** 7 hallazgos SQL resueltos y verificados (`SQL-01` a `SQL-07`).
- **Pruebas y calidad:** `9/9` pruebas reales multi-rol históricas (`2f7de1b`) y `negative_rls_checks.sql` aprobados; `5/5` pruebas anónimas reales ejecutadas bajo `vitest@4.1.12`; `43/43` pruebas unitarias y estáticas aprobadas; `5/5` suites Playwright con Supabase y `5/5` sin Supabase; instalación reproducible `npm ci` exitosa y **0 vulnerabilidades** en `npm audit` (`T1.2-03` completada).
- **Compuerta Temprana 3.1:** intacta (`SELECT false;` en PostgreSQL 17; `0` datos personales reales, `0` muestras reales y `0` datasets descargados).
- **Salvedades expresas de cierre:**
  - Las **cuatro pruebas autenticadas multi-rol** de `tests/supabase/rls_integration.test.ts` (pruebas #5, #6, #7 y #8) **no fueron repetidas bajo Vitest `4.1.12`** para evitar reactivar la cuenta administrativa sintética bloqueada o alterar `signa-ai-dev`; su revalidación permanece pendiente en caso de implementarse posteriormente los flujos completos de autenticación.
  - **No se declara que el sistema esté certificado para producción** ni que cuente con certificación jurídica LOPDP o conformidad manual definitiva WCAG 2.2 AA.

---

## 2. Justificación del Reajuste a Prototipo Funcional Académico

El propietario del proyecto ha establecido que Signa AI corresponde a un **trabajo universitario de desarrollo de software e inteligencia artificial**. El propósito final no es lanzar una aplicación comercial masiva, sino entregar y defender un **prototipo funcional académico sólido, honesto y reproducible** que demuestre de extremo a extremo la aplicación integrada de:

1. Ingeniería de software y desarrollo dirigido por especificaciones (SDD).
2. Desarrollo web moderno, modular y responsive.
3. Visión artificial local sobre cámara (`MediaPipe HandLandmarker`).
4. Aprendizaje automático reproducible y evaluación experimental rigurosa.
5. Reconocimiento real de señas estáticas aisladas de LSEC (sin simulaciones).
6. Accesibilidad e inclusión digital.
7. Desarrollo asistido y auditado con agentes de inteligencia artificial.

Reajustar el alcance permite **concentrar el tiempo académico en la ruta crítica real** (cámara → detección de manos → dataset legítimo LSEC → modelo ML entrenado y evaluado → inferencia real → texto y voz), evitando sobreingeniería administrativa, autenticación compleja innecesaria para la demostración principal o infraestructura comercial fuera de propósito.

---

## 3. Comparación entre Alcance Anterior (V1.0 Integral) y Nuevo Alcance (Prototipo Funcional Académico)

| Dimensión | Alcance anterior (Línea base Fase 0 / V1.0) | Nuevo alcance (Prototipo Funcional Académico) |
| :--- | :--- | :--- |
| **Naturaleza del producto** | PWA integral multi-rol orientada a operación extendida | **Prototipo funcional académico** demostrable y reproducible |
| **Vocabulario LSEC** | 15–30 señas (25 candidatas preliminares) | **~10–15 señas estáticas** como subconjunto validado de las 25 de referencia histórica *(sujeto a `ESP01` y datos legítimos)* |
| **Flujo de reconocimiento** | Acceso sin registro + historial *opt-in* + paneles multi-rol | **Flujo principal sin registro obligatorio:** aviso de privacidad → cámara voluntaria → landmarks → inferencia real → rechazo baja confianza → confirmación manual → texto editable → síntesis de voz |
| **Autenticación y roles** | Entrega 1.3 obligatoria con Auth completa (`APR01`, `ESP01`, `ADM01`), ARCO+P y paneles | **Entrega 1.3 reducida** a privacidad/permisos indispensables; **autenticación completa opcional** (solo si el docente la exige); backend RLS existente se conserva íntegro sin debilitar |
| **Biblioteca y aprendizaje** | Biblioteca completa + práctica guiada + progreso + ejercicios | **Biblioteca básica** de señas validadas (`SHOULD`); ejercicios/aprendizaje/favoritos/historial personal pasan a **opcionales (`COULD`)** |
| **PWA y modo offline** | Service Worker completo + Dexie.js + sincronización diferida | **Opcional (`COULD`)**; se prioriza ejecución local reproducible para la demostración académica |
| **Controles éticos y científicos** | Compuerta 3.1 (`G31-01`–`G31-07`), LOPDP, división por participante, cero ASL como LSEC | **100 % conservados sin excepciones** |
| **Arquitectura y código base** | React 19, TS, Vite 6, Tailwind 4, Supabase (21 tablas, 8 migraciones, RLS), Vitest 4, Playwright | **100 % conservados** (no se eliminan tablas, políticas ni funcionalidades ya implementadas) |

---

## 4. Objetivo Funcional y Delimitación del Prototipo

### 4.1 Capacidades del prototipo funcional académico (16 capacidades)
El prototipo deberá permitir de forma real y demostrable:
1. Acceder a la interfaz de Signa AI.
2. Consultar información básica sobre el proyecto y su alcance académico.
3. Revisar y aceptar las condiciones de privacidad correspondientes antes de usar la cámara.
4. Activar, pausar y detener voluntariamente la cámara del dispositivo.
5. Detectar los puntos de referencia de las manos mediante visión artificial local.
6. Procesar y normalizar las características geométricas de las señas.
7. Ejecutar un modelo de aprendizaje automático realmente entrenado.
8. Reconocer señas estáticas aisladas de LSEC pertenecientes al vocabulario validado.
9. Mostrar claramente la predicción obtenida.
10. Mostrar un indicador de confianza del modelo correctamente interpretado (sin presentarlo como certeza absoluta).
11. Rechazar predicciones con confianza insuficiente o fuera de vocabulario (OOD).
12. Permitir confirmar o descartar manualmente cada predicción.
13. Construir mensajes de texto editables a partir de las señas confirmadas.
14. Reproducir el texto construido mediante síntesis de voz (manteniendo el respaldo visual de "Pantalla grande").
15. Consultar una biblioteca básica de las señas validadas del prototipo.
16. Demostrar de manera transparente los resultados experimentales reales del modelo.

### 4.2 Delimitación estricta y honestidad académica
- Limitado a **señas estáticas aisladas** de un vocabulario reducido y previamente validado de **LSEC**, capturadas en condiciones controladas mediante cámara, con inferencia preferentemente local, salida en texto y síntesis de voz.
- **Prohibiciones expresas:** no simular reconocimiento inteligente, no presentar predicciones ni porcentajes ficticios, no afirmar que el sistema traduce completamente la LSEC, no afirmar soporte de gramática, expresiones faciales, conversaciones continuas o señas dinámicas si no fueron implementadas y evaluadas, y **no sustituir nunca LSEC por ASL, LSC, LSE u otras lenguas de señas**.

### 4.3 Vocabulario académico propuesto (~10 a 15 señas estáticas)
- Se conserva el **catálogo preliminar histórico de 25 señas** ([09_estrategia_dataset.md](09_estrategia_dataset.md), [17_auditoria_fase_0.md](17_auditoria_fase_0.md)) como documento de referencia.
- Para el prototipo académico se propone seleccionar posteriormente un **subconjunto acotado de aproximadamente 10 a 15 señas estáticas de LSEC**, condicionado obligatoriamente a:
  1. Validación lingüística expresa por especialista acreditado `ESP01` (`G31-05`).
  2. Disponibilidad legítima de datos (fuente pública autorizada o muestras propias con consentimiento).
  3. Diferenciación geométrica/visual suficiente mediante landmarks de mano(s).
  4. Viabilidad técnica en configuración estática sin requerir movimiento ni expresión facial obligatoria.
  5. Representatividad comunicativa básica y adecuación al calendario académico disponible.
- **No se fijan ni inventan las 10–15 etiquetas definitivas en este documento**; su selección exacta requerirá justificación y aprobación expresa posterior.

---

## 5. Priorización Reajustada de Requisitos (MoSCoW)

> **Regla de preservación:** Ninguna funcionalidad ya implementada en las Entregas 1.1 y 1.2 (modo claro/oscuro, 21 tablas Supabase, 57 políticas RLS, 4 buckets privados, bloqueo de 8 rutas protegidas, pruebas Vitest/Playwright) se elimina por haber cambiado su prioridad.

### MUST HAVE — Obligatorios para el prototipo académico
- Interfaz web responsive (`RNF15`) y clara.
- Aviso de privacidad previo y consentimientos aplicables (`RF01`, `RF03`, `RNF06`, `RN02`).
- Activación, pausa y detención voluntarias de cámara (`RF05`, sin auto-activación ni guardado cotidiano).
- Detección local de manos y landmarks (`RF06`, `RNF05`, `RNF08`).
- Extracción y normalización reproducible de características (`RF07`, paridad Python/TS).
- Dataset legítimo, documentado y validado bajo Compuerta 3.1 (`RF22`–`RF24`, `RF26`, `RNF21`–`RNF22`).
- Entrenamiento reproducible y evaluación experimental honesta con partición por participante (`RN16`, `RN17`, `RNF24`).
- Reconocimiento real de señas estáticas del vocabulario validado (`RF08`–`RF10`, `RNF07`).
- Rechazo de predicciones de baja confianza / desconocidas (`RF11`, `RN13`, `RN14`).
- Confirmación manual, conversión a texto y edición de mensajes (`RF12`, `RN12`).
- Síntesis de voz con alternativa visual ("Pantalla grande") (`RF13`, `RN22`).
- Pruebas funcionales, de regresión y documentación académica verificable (`RNF19`, bitácora IA, evidencias).

### SHOULD HAVE — Recomendables
- Biblioteca básica de señas validadas (`RF16`, sin imágenes de otras lenguas).
- Indicaciones visuales de posicionamiento y retroalimentación de detección de manos (`RF06`, `RF09`).
- Modo claro y oscuro *(ya implementado y conservado)*.
- Accesibilidad base orientada a WCAG 2.2 AA (`RNF10`–`RNF12`, ya con base automatizada verificada).
- Demostración adaptable a distintos tamaños de pantalla (`360–1440 px`, ya verificada en Playwright).

### COULD HAVE — Opcionales (pospuestos salvo tiempo suficiente o exigencia docente)
- Autenticación sencilla (`RF19`–`RF21`, Entrega 1.3 ampliada).
- Historial personal de mensajes *opt-in* (`RF15`).
- Favoritos de señas.
- Ejercicios básicos de aprendizaje y progreso (`RF17`, `RF18`, `RF32`).
- Instalación PWA y soporte offline básico (`RF30`, `RF31`).
- Almacenamiento local de preferencias adicionales *(preferencia de tema ya implementada)*.

### WON'T HAVE — Fuera del alcance académico actual
- Publicación comercial en tiendas de aplicaciones o monetización.
- Escalabilidad masiva o infraestructura de alta disponibilidad.
- Administración institucional avanzada o sistema completo de gestión educativa (LMS).
- Analítica comercial o telemetría de usuarios.
- Traducción continua de conversaciones o reconocimiento integral de toda la LSEC.
- Interpretación gramatical avanzada, señas dinámicas complejas, expresiones faciales lingüísticas o multipersona simultánea.
- Funcionamiento offline avanzado con sincronización diferida compleja, salvo que resulte estrictamente necesario para la demostración.
- Reconocimiento facial / identificación biométrica y sustitución de intérpretes profesionales *(descartados permanentemente)*.

---

## 6. Arquitectura Conservada y Simplificación del Backend

### 6.1 Activos técnicos 100 % conservados
- **Frontend:** React 19, TypeScript estricto, Vite 6, Tailwind CSS 4, React Router 7, Lucide React, identidad visual `SignaLogo`, modo claro/oscuro, 20 componentes accesibles e ilustración conceptual.
- **Backend y seguridad:** Supabase (PostgreSQL 17), las **8 migraciones SQL** (`000100`–`000750`), **21 tablas**, **57 políticas RLS**, **16 triggers**, **23 funciones internas**, **11 RPCs**, **3 vistas públicas**, **4 buckets privados**, servicios modulares (`src/services/supabase/`) y degradación elegante sin Supabase.
- **Calidad y pruebas:** Vitest `4.1.12` (`43/43`), Playwright + `axe-core` (`5/5` con y sin Supabase), ESLint (`jsx-a11y`), Prettier y 0 vulnerabilidades en `npm audit`.
- **Tecnologías previstas para fases siguientes (aún no instaladas):** `@mediapipe/tasks-vision` (Fase 2), Python + Scikit-learn + `skl2onnx` (Fase 4) y `onnxruntime-web` WASM en hilo único (Fase 5).

### 6.2 Simplificación del backend y autenticación para la demostración
- **Flujo de demostración sin registro obligatorio:** el usuario accede directamente al reconocimiento (`/reconocimiento`), acepta el aviso de privacidad en el modal, activa la cámara voluntariamente, ejecuta visión artificial e inferencia local en el navegador, construye mensajes y reproduce voz **sin requerir cuenta ni inicio de sesión** (`RN03`, `RN04`).
- **Uso acotado del backend en el prototipo:** lectura pública mediante las vistas `security_invoker` (`v_catalogo_senas_publico`, `v_recursos_educativos_publicos`, `v_modelo_activo_publico`) para consultar el catálogo validado y metadatos del modelo activo cuando Supabase esté disponible, manteniendo operación local si no hay conexión o configuración cloud.
- **Autenticación y paneles protegidos:** las 8 rutas protegidas permanecen estrictamente bloqueadas (`ProtectedRouteGuard`), la cuenta sintética `ADM01` bloqueada no se reactiva y las políticas RLS no se reducen. Los flujos completos de autenticación (`CU09`, `CU10`, `CU20`, `CU21`) quedan como **alcance opcional (`COULD`)**, activables únicamente mediante autorización expresa si el docente los requiere.

---

## 7. Hoja de Ruta Académica Simplificada (Numeración Histórica Fases 0–8 Conservada)

| Fase / Entrega | Estado real | Alcance reajustado para el prototipo académico |
| :--- | :--- | :--- |
| **Fase 0** (`01`–`17`) | **Completada** *(aprobada condicionalmente)* | Línea base histórica de requisitos, arquitectura, modelo de datos, riesgos y auditoría. |
| **Fase 1 · Entrega 1.1** (`18`–`20`) | **Completada y aprobada** (`ae98759`, `526873f`) | Frontend accesible, identidad visual, refinamiento UX y alineación SDD. |
| **Fase 1 · Entrega 1.2** (`21`) | **Completada y cerrada** (`f803370`) | Backend Supabase (21 tablas, 8 migraciones, RLS, 4 buckets privados), `T1.2-03` resuelta (0 vulnerabilidades). |
| **Fase 1 · Entrega 1.3 (reducida)** | **Propuesta – Pendiente aprobación** | Enfocada en controles mínimos de privacidad, texto claro de alcance académico/borrador y preparación de permisos de cámara; autenticación completa pasa a **opcional (`COULD`)**. |
| **Fase 2** (Visión artificial) | **Pendiente – Prioridad siguiente** | Cámara voluntaria (`getUserMedia({ video: true, audio: false })`), MediaPipe `HandLandmarker` local, detección de 1 o 2 manos según vocabulario, render de landmarks en Canvas, normalización de características y medición de FPS/latencia (sin almacenar imágenes). |
| **Fase 3** (Dataset académico) | **Bloqueada por Compuerta 3.1** | Resolución formal de `G31-01`–`G31-07`, validación lingüística del subconjunto ~10–15 señas con `ESP01`, obtención legítima de datos, control de calidad y partición estricta por participante. |
| **Fase 4** (Aprendizaje automático) | **Pendiente** | Entrenamiento reproducible en Python, comparación razonable de modelos (RF, SVM, MLP), calibración/umbrales de rechazo, evaluación hold-out (matriz de confusión, precisión, recall, F1-score) y exportación compatible (ONNX). |
| **Fase 5** (Integración del reconocimiento) | **Pendiente** | Inferencia real en navegador (`onnxruntime-web`), umbrales de rechazo OOD, estabilización temporal, confirmación manual de señas, constructor de mensajes editables y síntesis de voz (`SpeechSynthesis` + pantalla grande). |
| **Fase 6** (Biblioteca básica) | **Pendiente (reducida)** | Catálogo y fichas educativas esenciales de las señas validadas del prototipo; ejercicios y progreso solo si hay tiempo (`COULD`). |
| **Fase 7** (PWA / operación local) | **Opcional (`COULD`)** | Priorizar ejecución local reproducible para la defensa académica; no exigir PWA offline completa ni sincronización diferida compleja. |
| **Fase 8** (Validación y defensa académica) | **Pendiente** | Pruebas funcionales integrales, informe experimental real, pruebas de usabilidad proporcionales al alcance, manual de ejecución, demostración en vivo y repositorio reproducible. *(Publicación comercial no requerida).* |

---

## 8. Compuerta Temprana 3.1, Riesgos y Limitaciones Pendientes

El reajuste a prototipo académico **NO elimina ni debilita ningún control ético, legal ni científico**:
- **Compuerta Temprana 3.1 intacta (`G31-01` a `G31-07`):** licencias de datasets (`G31-01`/`G31-02`), derechos y compatibilidad LSEC (`G31-03`/`G31-04`), validación lingüística por `ESP01` (`G31-05`), revisión jurídica LOPDP (`G31-06`) y designación del Responsable del Tratamiento (`G31-07`). Sigue prohibido descargar datasets o capturar muestras reales hasta contar con autorización expresa.
- **Separación de fase técnica vs. datos:** la demostración técnica de detección de manos en Fase 2 **sí puede planificarse independientemente** de la recopilación de datasets, siempre que opere 100 % en memoria local del navegador, sin almacenar imágenes ni landmarks y respetando la activación voluntaria y aviso de privacidad.
- **Limitaciones trazables conservadas (`LIM-01` a `LIM-09`):** registradas en [21_entrega_1_2_backend_supabase.md](21_entrega_1_2_backend_supabase.md) y [04_auditoria_dependencias_y_regresion.md](evidencias/entrega_1_2/04_auditoria_dependencias_y_regresion.md), además de la **revalidación pendiente bajo Vitest 4 de las 4 pruebas autenticadas** si se llega a activar la autenticación opcional.

---

## 9. Criterios Medibles de Éxito del Prototipo Académico

> **Integridad científica:** No se inventan resultados experimentales ni se comprometen porcentajes de precisión garantizados antes de entrenar y evaluar sobre datos reales. Los umbrales cuantitativos definitivos de aceptación deberán justificarse y aprobarse antes de la evaluación final de Fase 4/8.

| Dimensión | Criterio verificable para la demostración académica | Evidencia requerida |
| :--- | :--- | :--- |
| **Privacidad y cámara** | El modal de privacidad bloquea el acceso si se rechaza o cierra con `Escape`; la cámara solo inicia por acción explícita y se detiene limpiamente liberando pistas (`MediaStreamTrack.stop()`). | Pruebas automatizadas + inspección de red (0 envío de video). |
| **Detección de manos** | `HandLandmarker` detecta 21 landmarks por mano localmente en navegador con medición documentada de FPS y latencia real en el equipo de demostración. | Registro de FPS/latencia en ejecución real y captura del Canvas. |
| **Reconocimiento real** | El modelo entrenado clasifica señas del vocabulario validado (~10–15 señas) ejecutándose en vivo sin valores simulados. | Demostración grabada/en vivo y manifiesto del modelo con SHA-256. |
| **Evaluación sin fuga de datos** | Evaluación realizada sobre partición de prueba independiente no usada en entrenamiento, con separación por participante cuando exista identificador de firmante. | Script reproducible, semilla fija y reporte de particiones. |
| **Métricas experimentales reales** | Reporte completo y honesto de matriz de confusión, accuracy, precision macro, recall macro, F1-score macro, F1 por clase y latencia de inferencia. | Salida real del pipeline Python y tabla en memoria académica. |
| **Rechazo de entradas no reconocidas** | Gestos fuera del vocabulario o con confianza/margen/entropía insuficientes muestran estado explícito de "seña no reconocida / resultado incierto". | Pruebas con gestos OOD y reporte de tasa de rechazo. |
| **Texto y voz** | Confirmación manual agrega la seña al constructor editable; reproducción audible mediante `SpeechSynthesis` funcional (con respaldo "Pantalla grande"). | Pruebas funcionales E2E y verificación manual en navegador. |
| **Estabilidad y reproducibilidad** | Ejecución estable durante la demostración académica y repositorio instalable con `npm ci` + instrucciones claras de ejecución. | `npm ci`, regresión verde y manual de ejecución (Fase 8). |

---

## 10. Correspondencia con la Metodología Docente (*De la idea a la app*)

Se mantiene íntegra la alineación con *De la idea a la app: Desarrollo móvil potenciado por inteligencia artificial* (Ing. Mónica López González; referencia metodológica `https://github.com/mlopezgl/ApuntIA` sin clonar ni migrar de stack):
- Se conservan: SDD (`AGENTS.md`, `spec.md`, `DESIGN.md`, `ADR-001`–`008`, `plan.md`, `tasks.md`, `checklist_calidad.md`), `bitacora_ia.md`, evidencias verificables, control de versiones Git y aprobaciones humanas por entrega.
- Se simplifica la burocracia documental futura: solo se crearán nuevos documentos cuando aporten evidencia técnica o académica concreta de la implementación, evaluación experimental o defensa final.

---

## 11. Propuesta del Siguiente Prompt (Transición Controlada a Entrega 1.3 Reducida + Fase 2.1/2.2: Visión Artificial Local)

*(Solo propuesta de planificación — **no ejecutar** sin aprobación humana expresa).*

### Objetivo propuesto del siguiente prompt (PROMPT 08)
Implementar la **Entrega 1.3 reducida** (ajustes mínimos de privacidad/permisos en el flujo sin registro) e iniciar la **Fase 2 (Entregas 2.1 y 2.2: Cámara voluntaria y detección local de manos con MediaPipe)** sin almacenar imágenes ni iniciar todavía la captura de datasets.

### Alcance técnico propuesto
1. **Controles mínimos de privacidad pendientes:** reforzar el flujo de `/reconocimiento` garantizando que la cámara solo pueda habilitarse tras aceptación explícita en la sesión actual, con indicador visible de "Procesamiento 100 % local – sin grabación ni envío de video" y botón siempre accesible para detener la cámara (deteniendo todas las pistas al salir de la ruta o cambiar de pestaña).
2. **Necesidad real de autenticación:** **no requerida** para la Fase 2 ni para el flujo principal de demostración (`RN03`); `/login`, `/registro` y las 8 rutas protegidas permanecen bloqueadas sin cambios, preservando el backend de la Entrega 1.2 intacto.
3. **Permisos y controlador de cámara (`Entrega 2.1`):** crear `src/features/recognition/camera/cameraController.ts` usando `navigator.mediaDevices.getUserMedia({ video: { facingMode }, audio: false })`, selector frontal/trasera (cuando existan múltiples dispositivos), manejo accesible de estados (`idle`, `requesting`, `active`, `paused`, `denied`, `not_found`, `error`) y limpieza garantizada en `useEffect` / `visibilitychange`.
4. **Requisitos y dependencias de MediaPipe (`Entrega 2.2`):**
   - Instalar únicamente `@mediapipe/tasks-vision` (versión estable verificada con `npm audit = 0`).
   - Alojar los binarios WASM de visión y el archivo del modelo oficial `hand_landmarker.task` **localmente en `public/mediapipe/`** para garantizar ejecución local sin peticiones a CDNs en tiempo de inferencia.
5. **Estrategia de detección de manos:**
   - Inicializar `HandLandmarker` en modo `VIDEO` con `numHands: 2` (soportando señas de 1 o 2 manos), delegando a `GPU` con fallback automático a `CPU` y control de cadencia (`requestAnimationFrame`) respetando `prefers-reduced-motion` en elementos decorativos.
   - Dibujar los 21 puntos y conexiones sobre `<canvas>` superpuesto al `<video>` en tiempo real, exponiendo métricas en vivo de detección (manos detectadas, lateralidad orientativa y FPS reales) sin generar predicciones de señas todavía.
   - Emitir avisos accesibles cuando no se detecten manos o la iluminación/encuadre sea insuficiente.
6. **Pruebas iniciales y criterios de aceptación propuestos:**
   - Pruebas unitarias en Vitest con mocks de `mediaDevices` y `HandLandmarker` cubriendo permiso concedido, permiso denegado, ausencia de cámara, pausa/detención y liberación de `MediaStreamTrack`.
   - Verificación en Playwright de que la cámara **nunca** se solicita automáticamente al cargar `/reconocimiento`, de que 0 peticiones externas de video se emiten, y regresión completa (`typecheck`, `lint`, `format:check`, `test`, `build`, `test:e2e`, `npm audit = 0`).
   - Validación manual documentada en navegador real con cámara física verificando renderizado de landmarks y FPS reales.
   - **Restricciones intactas:** sin inferencia de señas (sin ONNX ni predicciones simuladas), sin descarga de datasets, sin captura/almacenamiento de imágenes y con Compuerta 3.1 intacta.
