# Evidencia Técnica 01 – Activos Locales MediaPipe y Regresión (Entregas 1.3 Reducida, 2.1 y 2.2)

**Proyecto:** Signa AI  
**Fecha:** 2026-12-17  
**Línea base:** `5af62b5`  
**Nota de privacidad:** Evidencia estrictamente técnica y sanitizada; contiene **0 imágenes de rostros, manos o datos personales** y **0 credenciales**.

---

## 1. Dependencia Instalada y Auditoría de Seguridad

- Paquete instalado: `@mediapipe/tasks-vision@1.4.0` (`license: Apache-2.0`, `1` paquete añadido, `0` dependencias transitivas nuevas).
- `npm audit` → **`found 0 vulnerabilities`**
- `npm audit --omit=dev` → **`found 0 vulnerabilities`**

---

## 2. Inventario e Integridad SHA-256 de Activos Locales (`public/mediapipe/`)

| Archivo | Tamaño (bytes) | SHA-256 |
| :--- | :---: | :--- |
| `public/mediapipe/models/hand_landmarker.task` | `7819105` | `fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1` |
| `public/mediapipe/wasm/vision_wasm_internal.js` | `336883` | `6923fb81cd329cc178bf6431810b075a5318ed82d4727ed0c14b99b4657159bb` |
| `public/mediapipe/wasm/vision_wasm_internal.wasm` | `14754812` | `f576c8eb51efd419e700b13c5802cfb9df1d150e1ada442a73eb1194bb2683e3` |
| `public/mediapipe/wasm/vision_wasm_module_internal.js` | `336913` | `046d9379701c7dfe637daa64abfa9a7202b5600ce1ea59a8fed86a57bb7a35e7` |
| `public/mediapipe/wasm/vision_wasm_module_internal.wasm` | `14754828` | `14066d89e6339d0a5957754adb33f95e2e8b68a1276183d77dc7125e360cf48f` |

---

## 3. Resultados Reales de Regresión Automatizada

| Verificación | Comando | Resultado real | Detalle |
| :--- | :--- | :-: | :--- |
| TypeScript estricto | `npm run typecheck` | **Aprobado (0 errores)** | Incluye `vision.ts`, `cameraController.ts`, `handLandmarkerService.ts`, `landmarkRenderer.ts`, hooks y `CameraVisionPanel.tsx` |
| ESLint + `jsx-a11y` | `npm run lint` | **Aprobado (0 errores, 0 warnings)** | — |
| Formato Prettier | `npm run format:check` | **Aprobado (100 %)** | `public/mediapipe` excluido para no alterar binarios/glue oficial |
| Pruebas unitarias y estáticas (Vitest `4.1.12`) | `npm run test` | **8 archivos, 53/53 aprobadas (`5.24 s`)** | 24 frontend + 10 servicios Supabase + 9 auditorías estáticas SQL + **10 nuevas pruebas con mocks de cámara/MediaPipe** (`CameraAndVision.test.tsx`) |
| Compilación producción | `npm run build` | **Aprobado (`2.48 s`)** | `index.html 1.44 kB`, CSS `45.18 kB`, JS `398.69 kB`, chunk diferido `vision_bundle 145.73 kB` |
| Playwright E2E con `.env.local` | `npm run test:e2e` | **7/7 aprobadas (`16.8 s`)** | 5 suites previas + 2 suites `vision_camera.spec.ts` (flujo simulado Chromium, carga local `/mediapipe/*`, `0` peticiones externas, `audio: false`, `0` violaciones `axe-core`, pistas `ended` tras pausar y detener) |
| Playwright E2E sin Supabase | `npm run test:e2e` (sin vars en proceso) | **7/7 aprobadas (`17.0 s`)** | Confirmada independencia total de Supabase; `.env.local` preservado en disco |
| Auditoría de dependencias | `npm audit` / `--omit=dev` | **0 vulnerabilidades** | Sin uso de `--force` |

---

## 4. Validación Física con Cámara Real (Aprobada en Prompt 09)

- **Estado:** **Completada y aprobada por el propietario (`12/12` comprobaciones manuales aprobadas).**
- **Observaciones puntuales registradas en hardware real** *(no benchmark estadístico ni latencia total futura de clasificación)*:
  - `FPS de video`: `17 fps`
  - `FPS de procesamiento`: `17 fps`
  - `Latencia por fotograma`: `34.4 ms` y `21.8 ms` (en dos observaciones)
  - `Detector activo`: `GPU`
- **Privacidad de evidencias:** La captura original del propietario no se almacenó en el repositorio por contener información personal visible.
- **Compuerta Temprana 3.1:** Intacta (`G31-01`–`G31-07`, sin datasets LSEC, sin capturas ni cambios remotos en Supabase).
