# 29. Prototipo Funcional Demostrativo (Reconocimiento Geométrico Experimental, Texto y Voz)

**Proyecto:** Signa AI – *Conectando personas, eliminando barreras.*  
**Línea base:** Commit `eafe23c`  
**Fecha:** `2026-12-19` *(prioridad académica ante presentación universitaria del `2026-12-20`)*  
**Contrato de características preservado sin cambios:** `signa_lsec_features_v2` (`132 float32`)  
**Compuerta Temprana 3.1:** **BLOQUEADA** *(sin recopilación de dataset, sin registro de participantes, sin entrenamiento ML ni cambios en Supabase)*

---

## 1. Reajuste Temporal del Alcance

Para contar con una demostración funcional ejecutable y honesta en el plazo académico inmediato, se posponen temporalmente sin eliminar lo avanzado:
- Recopilación del dataset científico `signa_lsec_dataset_v1`, reclutamiento de participantes (`PAR01`), entrenamiento de modelos propios (Fase 4), exportación ONNX (Entrega 4.4 / 5.1), evaluación estadística definitiva, módulos administrativos avanzados y publicación comercial.
- Se conservan íntegramente las fundaciones frontend, el backend Supabase (`Entrega 1.2`), los controles de privacidad mínima (`Entrega 1.3 reducida`), la cámara y MediaPipe local (`Fase 2`), el contrato `v2` (`132 float32`) y toda la documentación y paquete de autorizaciones de la Compuerta 3.1 (`documentacion/25`–`28` y `fase_3_dataset/`).

---

## 2. Clases Implementadas y Referencias Lingüísticas Utilizadas

Todas las clases implementadas son **experimentales y pendientes de validación por especialista acreditado en LSEC (`ESP01`)**. No se sustituyó LSEC por ASL ni se descargaron datasets ni imágenes externas.

| Letra | Categoría | Referencia ecuatoriana consultada | Descripción geométrica implementada (1 mano en espacio neutro) | Estado |
| :---: | :--- | :--- | :--- | :---: |
| **`A`** | Vocal | Diccionario Digital LSEC «Gabriel Román» (CONADIS–FENASEC) y estudio *LACCEI 2025* (`10.18687/LACCEI2025.1.1.629`) | Puño cerrado (4 dedos plegados) con el pulgar recto reposando al costado lateral del índice. | Experimental *(pendiente `ESP01`)* |
| **`E`** | Vocal | CONADIS–FENASEC y *LACCEI 2025* | Los 4 dedos encogidos hacia la palma con las yemas aproximándose al pulgar plegado transversalmente bajo ellas. | Experimental *(pendiente `ESP01`)* |
| **`I`** | Vocal | CONADIS–FENASEC y *LACCEI 2025* | Únicamente el dedo meñique extendido hacia arriba; índice, medio y anular plegados en puño y pulgar recogido (rechaza gesto tipo `Y`). | Experimental *(pendiente `ESP01`)* |
| **`O`** | Vocal | CONADIS–FENASEC y *LACCEI 2025* | Dedos arqueados uniendo las yemas (índice y medio) con la punta del pulgar formando un anillo/círculo visible. | Experimental *(pendiente `ESP01`)* |
| **`U`** | Vocal | CONADIS–FENASEC y *LACCEI 2025* | Índice y medio extendidos hacia arriba y juntos (paralelos); anular y meñique plegados (rechaza `V` abierta). | Experimental *(pendiente `ESP01`)* |
| **`L`** | Consonante | Guías pedagógicas LSEC (CONADIS–FENASEC) | Índice extendido hacia arriba y pulgar extendido en ángulo recto (~L); medio, anular y meñique plegados. | Experimental *(pendiente `ESP01`)* |

---

## 3. Método Geométrico y Diferencia frente a IA Entrenada

- **Módulo puro separado:** [geometricSignClassifier.ts](../src/features/recognition/classifier/geometricSignClassifier.ts) consume exclusivamente el vector normalizado `Float32Array` de **`132` características (`signa_lsec_features_v2`)** ya producido en tiempo real por MediaPipe `HandLandmarker` (`@mediapipe/tasks-vision@1.4.0`) + `featureExtractor.ts`, evaluando:
  - Ángulos articulares interiores (`PIP`, `DIP`), relación de extensión punta/muñeca respecto a `PIP`/muñeca, distancias 3D normalizadas entre yemas/nudillos/pulgar, ángulo pulgar–índice y orientación vertical básica de la palma.
  - Rechazo determinista de entradas inválidas, ausencia de manos, dos manos simultáneas, gestos fuera del vocabulario (`unknown`) y configuraciones que cumplan más de una regla simultáneamente (`ambiguous`).
- **Estabilización temporal y confirmación manual:** [recognitionStabilizer.ts](../src/features/recognition/classifier/recognitionStabilizer.ts) exige sostener la misma clase durante `500 ms` y al menos `4` fotogramas consecutivos antes de habilitar los botones **`Confirmar letra`** y **`Descartar`**. Limpia inmediatamente la predicción al detener/pausar cámara, revocar privacidad, detectar entrada inválida o desmontar la vista.
- **Diferencia fundamental frente a un modelo ML entrenado:**
  - **Este prototipo usa un clasificador heurístico por reglas geométricas explícitas** sobre los landmarks detectados por el modelo preentrenado de visión (`MediaPipe HandLandmarker`). **NO utiliza un modelo LSEC entrenado con datos propios ni exportado a ONNX**, y por ello **no presenta porcentajes de probabilidad estadística ni métricas de precisión**, sino únicamente un indicador de estabilidad temporal y la advertencia visible *«Reconocimiento experimental mediante reglas geométricas. Pendiente de validación lingüística.»*
- **Composición de texto y voz:** [MessageComposer.tsx](../src/features/recognition/MessageComposer.tsx) y [speech.ts](../src/services/speech.ts) integran confirmación de letras, agregar espacio, borrar último carácter, edición manual, copia, limpieza, «Pantalla grande» y síntesis de voz mediante `window.speechSynthesis` (priorizando voces en español locales del dispositivo, informando honestamente si el navegador selecciona una voz remota, sin micrófono, sin APIs externas y sin guardado automático de mensajes).

---

## 4. Limitaciones Explícitas

1. **Sin modelo ML entrenado ni validación estadística:** las reglas geométricas son sensibles a variaciones anatómicas, ángulos extremos de cámara y oclusión severa (especialmente en el par `E` vs. `O` o `A` vs. `E`).
2. **Validación lingüística pendiente:** las 6 clases requieren dictamen de `ESP01` (`G31-05`).
3. **Comprobación física pendiente:** las pruebas automatizadas con fixtures sintéticos y stream simulado de Chromium **no sustituyen la comprobación física con cámara y manos humanas reales**.
4. **Voces del navegador:** la disponibilidad y ejecución estrictamente local de `speechSynthesis` dependen del sistema operativo y navegador del usuario (mitigado con aviso honesto y «Pantalla grande»).

---

## 5. Resultados de Verificación Automatizada

- `npm run typecheck`: **0 errores**.
- `npm run lint` (ESLint + `jsx-a11y`): **0 errores y 0 advertencias**.
- `npm run format:check` (Prettier): **100 % conforme**.
- `npm run test` (Vitest `4.1.12`): **`72/72` pruebas aprobadas** en `11/11` archivos (incluyendo `7` nuevas suites en `GeometricRecognitionAndSpeech.test.tsx`).
- `npm run build`: **compilación de producción exitosa** (`0` dependencias nuevas añadidas).
- `npm run test:e2e` (Playwright Chromium + `@axe-core/playwright`): **`7/7` pruebas aprobadas**, **0 violaciones WCAG 2.0/2.1/2.2 A/AA**.

---

## 6. Instrucciones de Ejecución y Comprobación Física Breve

1. Ejecutar en la raíz del proyecto: `npm run dev` y abrir `http://localhost:5173/reconocimiento`.
2. Leer y confirmar el modal de privacidad (verificar que la cámara no se activa automáticamente).
3. Pulsar **`Activar cámara`** y conceder permiso de video.
4. Probar una mano en posición vertical frente a la cámara con **`I`**, **`L`**, **`U`**, **`A`**, **`O`** y **`E`**, sosteniendo ~0,5 s cada una hasta ver **`Letra lista`** y pulsar **`Confirmar letra`** (y probar **`Descartar`** en al menos una).
5. Probar un gesto fuera del conjunto (p. ej. palma abierta `5` o `V` abierta) y confirmar que reporta **`Gesto desconocido`**.
6. Usar **`Agregar espacio`**, **`Borrar último`**, edición manual, **`Reproducir voz`** / **`Detener reproducción`** y **`Pantalla grande`**.
7. Pausar y detener la cámara confirmando limpieza inmediata de la letra candidata y liberación de la cámara.

---

## 7. Trabajo Futuro de Entrenamiento (Fases 3–5 Científicas)

Al obtener las aprobaciones formales de la Compuerta Temprana 3.1 (`G31-05`, `G31-06`, `G31-07` y paquete `documentacion/fase_3_dataset/`), se implementará la herramienta de captura supervisada del dataset `signa_lsec_dataset_v1`, se entrenarán y calibrarán modelos supervisados en Python con partición estricta por participante (`StratifiedGroupKFold` / `GroupKFold`), y se sustituirá el clasificador geométrico provisional por inferencia local con **ONNX Runtime Web** preservando exactamente la misma interfaz y contrato `signa_lsec_features_v2`.
