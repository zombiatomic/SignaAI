# 23. Entrega 1.3 Reducida (Privacidad Mínima) y Fase 2 (Entregas 2.1–2.2: Cámara y Visión Artificial Local con MediaPipe)

**Proyecto:** Signa AI – *Conectando personas, eliminando barreras.*  
**Título académico oficial:** *Desarrollo de una aplicación inteligente para el reconocimiento de señas estáticas de la Lengua de Señas Ecuatoriana (LSEC) mediante visión artificial y aprendizaje automático.*  
**Línea base de partida:** Commit `5af62b5` *(commits de implementación: `dc26b28`, `cfb486d`, `0fad2ed`)*  
**Estado:** **APROBADA FORMALMENTE EN SU ALCANCE ACADÉMICO (Prompt 09)** — Validación manual con cámara física completada (**12/12 comprobaciones aprobadas**, observaciones puntuales: `17 FPS` video / `17 FPS` procesamiento, `34.4 ms` y `21.8 ms` por fotograma, detector `GPU`).

---

## 1. Objetivo

Implementar los controles mínimos de privacidad previos al uso de cámara (Entrega 1.3 reducida), el controlador de ciclo de vida de cámara local (Entrega 2.1) y la detección real de hasta dos manos en tiempo real mediante **MediaPipe Hand Landmarker** ejecutado 100 % localmente en el navegador (Entrega 2.2), sin reconocimiento lingüístico simulado ni persistencia de imágenes o landmarks.

---

## 2. Arquitectura Implementada

```mermaid
flowchart LR
    PM["PrivacyModal + PrivacyNoticeContext\n(Aceptación temporal en sesión)"] -->|"isPrivacyAccepted = true"| CC["useCameraController + cameraController.ts\ngetUserMedia({ video, audio: false })"]
    CC -->|"MediaStream volátil"| VP["CameraVisionPanel\n(<video playsInline muted> + <canvas>)"]
    VP -->|"fotogramas nuevos"| HL["useHandLandmarkerLoop + HandLandmarkerService\nMediaPipe VIDEO · numHands=2 · GPU→CPU"]
    ASSETS["public/mediapipe/\nwasm/* + models/hand_landmarker.task"] -->|"Carga 100% local (sin CDN)"| HL
    HL -->|"21 landmarks crudos (x,y,z)"| LR["landmarkRenderer.ts\nProyección object-fit + espejo solo visual"]
    LR --> VP
```

- **Independencia de Supabase:** La detección de manos funciona íntegramente en el navegador sin requerir conexión ni configuración de Supabase (verificado en Playwright con y sin `.env.local`).
- **Carga diferida (*lazy loading*):** `@mediapipe/tasks-vision` se importa dinámicamente (`vision_bundle-*.js`, `145.73 kB`) únicamente cuando el usuario activa la cámara voluntariamente.

---

## 3. Flujo de Privacidad y Permisos (Entrega 1.3 Reducida)

- Se reutiliza `PrivacyModal` + `PrivacyNoticeContext` con aceptación temporal en `sessionStorage` sin almacenar datos personales.
- El acceso a `/reconocimiento` muestra el borrador del aviso de privacidad y **nunca** solicita la cámara automáticamente al cargar ni al aceptar el aviso.
- Se muestra de forma permanente junto a los controles el aviso obligatorio:
  > **Procesamiento de video local. Signa AI no graba ni envía las imágenes de tu cámara.**
- Si el usuario rechaza o revoca el aviso mientras la cámara está activa, se ejecuta `stopCamera()` liberando inmediatamente todas las pistas.
- **No se solicita acceso al micrófono (`audio: false`)** y no se almacena ningún fotograma, video ni landmark. Se mantiene el carácter explícito de borrador preliminar LOPDP (no certificación jurídica definitiva).

---

## 4. Ciclo de Vida de la Cámara (Entrega 2.1)

Implementado en [cameraController.ts](file:///c:/proyectos/SignaAI/src/features/recognition/camera/cameraController.ts) y [useCameraController.ts](file:///c:/proyectos/SignaAI/src/hooks/useCameraController.ts):
- **Estados gestionados:** `idle`, `requesting`, `active`, `paused`, `denied`, `not_found`, `error`.
- **Activar:** únicamente tras aceptación del aviso + acción voluntaria (`getUserMedia({ video: true, audio: false })`, con soporte opcional de cámara frontal/trasera `facingMode` cuando existan múltiples entradas).
- **Pausar:** detiene el ciclo de detección y ejecuta `track.stop()` liberando las pistas de video conforme al criterio de privacidad.
- **Reanudar:** exige una nueva acción voluntaria del usuario.
- **Detener:** ejecuta `track.stop()` en todas las pistas activas, limpia el `<canvas>` y desvincula `video.srcObject`.
- **Detención automática garantizada:** al desmontar el componente, abandonar `/reconocimiento`, ocultar la pestaña (`visibilitychange`), producirse un error o revocar el aviso de privacidad. Si `getUserMedia` resuelve después de desmontar el componente, las pistas tardías se detienen inmediatamente.

---

## 5. MediaPipe Hand Landmarker y Recursos Locales (Entrega 2.2)

- **Dependencia instalada:** `@mediapipe/tasks-vision@1.4.0` (licencia **Apache-2.0**, `0` vulnerabilidades en `npm audit`).
- **Recursos alojados localmente en `public/mediapipe/` (cero CDN en tiempo de ejecución):**

| Archivo local | Origen oficial | Licencia | Tamaño (bytes) | SHA-256 |
| :--- | :--- | :---: | :---: | :--- |
| `public/mediapipe/models/hand_landmarker.task` | `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task` | Apache-2.0 | `7,819,105` | `fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1` |
| `public/mediapipe/wasm/vision_wasm_internal.js` | `@mediapipe/tasks-vision@1.4.0/wasm/` | Apache-2.0 | `336,883` | `6923fb81cd329cc178bf6431810b075a5318ed82d4727ed0c14b99b4657159bb` |
| `public/mediapipe/wasm/vision_wasm_internal.wasm` | `@mediapipe/tasks-vision@1.4.0/wasm/` | Apache-2.0 | `14,754,812` | `f576c8eb51efd419e700b13c5802cfb9df1d150e1ada442a73eb1194bb2683e3` |
| `public/mediapipe/wasm/vision_wasm_module_internal.js` | `@mediapipe/tasks-vision@1.4.0/wasm/` | Apache-2.0 | `336,913` | `046d9379701c7dfe637daa64abfa9a7202b5600ce1ea59a8fed86a57bb7a35e7` |
| `public/mediapipe/wasm/vision_wasm_module_internal.wasm` | `@mediapipe/tasks-vision@1.4.0/wasm/` | Apache-2.0 | `14,754,828` | `14066d89e6339d0a5957754adb33f95e2e8b68a1276183d77dc7125e360cf48f` |

- **Procedimiento reproducible de obtención:**
  1. Instalar `@mediapipe/tasks-vision@1.4.0` vía `npm ci` (los 4 archivos WASM/JS en `public/mediapipe/wasm/` ya están versionados en Git; también pueden recopiarse desde `node_modules/@mediapipe/tasks-vision/wasm/*`).
  2. Descargar `hand_landmarker.task` (float16, revisión `1`, excluido de Git por `.gitignore` regla `*.task` para no inflar el repositorio con pesos binarios, pero presente localmente en `public/mediapipe/models/hand_landmarker.task`) ejecutando en PowerShell:
     ```powershell
     New-Item -ItemType Directory -Force -Path public\mediapipe\models | Out-Null
     Invoke-WebRequest -Uri 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task' -OutFile 'public\mediapipe\models\hand_landmarker.task'
     (Get-FileHash public\mediapipe\models\hand_landmarker.task -Algorithm SHA256).Hash.ToLower()
     ```
     y verificar coincidencia exacta con `fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1`.
  *(La descarga del modelo genérico preentrenado de detección de manos no constituye descarga de dataset LSEC ni viola la Compuerta Temprana 3.1).*

---

## 6. Configuración Técnica del Detector y Visualización en Canvas

- **Configuración inicial (`DEFAULT_HAND_LANDMARKER_CONFIG`):** `runningMode: 'VIDEO'`, `numHands: 2`, `delegate: 'GPU'` con fallback automático a `'CPU'`, `minHandDetectionConfidence: 0.5`, `minHandPresenceConfidence: 0.5`, `minTrackingConfidence: 0.5`. *(Son parámetros técnicos ajustables de MediaPipe, no umbrales lingüísticos de señas).*
- **Protecciones implementadas:** deduplicación de inicializaciones concurrentes (incluyendo doble montaje en React `StrictMode`), timestamps monotónicos crecientes para `detectForVideo`, evitación de reprocesamiento del mismo `video.currentTime`, uso de `requestVideoFrameCallback` con respaldo a `requestAnimationFrame` y liberación vía `.close()`.
- **Canvas superpuesto (`landmarkRenderer.ts`):** proyecta los 21 puntos y 21 conexiones anatómicas oficiales de MediaPipe respetando `object-fit: cover` y `devicePixelRatio`. El efecto espejo en cámara frontal (`-scale-x-100` en video + `1 - x` al dibujar) es estrictamente visual y **no muta las coordenadas crudas** entregadas por MediaPipe.

---

## 7. Contrato de Datos para Fases Posteriores (`src/types/vision.ts`)

Se definieron `LandmarkPoint3D`, `DetectedHand` (21 puntos crudos + `worldLandmarks` opcionales + `handedness` + `handednessScore`), `HandDetectionFrame` (`timestampMs`, `handCount: 0 | 1 | 2`, `hands`, `detectorStatus`, `activeDelegate`) y `VisionPerformanceMetrics` (`videoFps`, `processingFps`, `lastProcessingTimeMs`).
- **Relación con ADR-004:** en la siguiente entrega de visión (Entrega 2.3) estos landmarks volátiles servirán como entrada para diseñar y validar en paridad Python/TypeScript el normalizador preliminar de 133 características (orden de manos, invariancias y consistencia entrenamiento/inferencia). No se fija ni persiste todavía el vector definitivo.

---

## 8. Pruebas Ejecutadas, Resultados y Limitaciones

Detalle completo en [01_activos_locales_mediapipe_y_regresion.md](evidencias/fase_2_vision_artificial/01_activos_locales_mediapipe_y_regresion.md):
- **Vitest (`npm run test`):** **8 archivos, 53/53 pruebas aprobadas** (43 previas conservadas + 10 nuevas en `CameraAndVision.test.tsx`, explícitamente identificadas como pruebas con mocks).
- **Playwright Chromium (`npm run test:e2e`):** **7/7 pruebas aprobadas con `.env.local` (`16.8 s`)** y **7/7 aprobadas sin Supabase (`17.0 s`)** — 5 suites previas + 2 nuevas en `e2e/vision_camera.spec.ts` usando video simulado de Chromium (`--use-fake-device-for-media-stream`), verificando `audio: false`, carga local de `/mediapipe/wasm/*` y `/mediapipe/models/hand_landmarker.task` con **0 peticiones externas**, actualización de `metric-processing-ms`, `0` violaciones `axe-core` y liberación real de pistas (`readyState === 'ended'`).
- **Regresión técnica:** `typecheck` (0 errores), `lint` (0 errores, 0 warnings), `format:check` (100 %), `build` exitoso, `npm audit` (**0 vulnerabilidades**).
- **Limitación principal:** El agente no dispone de cámara física humana; las pruebas con video simulado de Chromium **no demuestran precisión física de MediaPipe sobre manos reales**. La validación física queda **pendiente de comprobación manual por el propietario**.

---

## 9. Validación Manual con Cámara Física (Aprobada – 12/12 Comprobaciones en Prompt 09)

El propietario ejecutó localmente la comprobación física completa en `localhost`, aprobando las **12/12 verificaciones**:
1. Apertura en `localhost` y acceso a `/reconocimiento` sin registro: **Aprobado**.
2. Revisión y aceptación del aviso de privacidad sin activación automática de cámara: **Aprobado**.
3. Activación voluntaria de cámara (sin solicitud de micrófono): **Aprobado**.
4. Detección correcta de **una mano** con visualización de 21 landmarks y conexiones: **Aprobado**.
5. Detección correcta de **dos manos** con 21 landmarks por mano: **Aprobado**.
6. Seguimiento continuo de movimientos: **Aprobado**.
7. Desaparición limpia de landmarks al retirar las manos: **Aprobado**.
8. Pausa, reanudación y detención correctas con apagado del indicador de cámara: **Aprobado**.
9. Liberación automática de cámara al cambiar de pestaña y repetición del ciclo: **Aprobado**.

### Mediciones puntuales observadas en hardware real
- **FPS de video observados:** `17 fps`
- **FPS de procesamiento observados:** `17 fps`
- **Latencia por fotograma observada:** `34.4 ms` y `21.8 ms` (en dos observaciones puntuales)
- **Delegate activo confirmado:** `GPU`

> **Nota metodológica y de privacidad:** Estas cifras se registran estrictamente como **observaciones puntuales** en un equipo de desarrollo; **no** constituyen un benchmark estadístico ni representan la latencia total del futuro reconocimiento de señas. La captura original proporcionada por el propietario **no se almacena en el repositorio** debido a que contiene información personal visible.
