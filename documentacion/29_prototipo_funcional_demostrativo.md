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

## 5. Resultados de Comprobación Física (Prompt 11) y Ajuste Final (Prompt 12)

### 5.1 Comprobación física real realizada por el propietario sobre `61e984e`
- **Resultado general:** **6/6 clases reconocidas** (`A, E, I, O, U, L`) y **6/6 funcionalidades comprobadas** (cámara y landmarks, confirmación de letras, construcción de palabras, reproducción por voz, rechazo de gestos desconocidos y limpieza de predicciones al detener la cámara). *(No se interpreta como una precisión estadística del 100 % ni sustituye validación lingüística por `ESP01`.)*
- **Observaciones específicas registradas:**
  - `I`, `U` y `L`: funcionan correctamente.
  - `A` y `E`: funcionan, pero ocasionalmente se confunden entre sí.
  - `O`: funciona, pero ocasionalmente no se detecta.

### 5.2 Diagnóstico técnico realizado
- **Causas confirmadas en el código anterior (`geometricSignClassifier.ts`):**
  1. **Acoplamiento artificial `A ↔ E`:** la regla `E` incluía `!thumbUpAlongsideIndex`, impidiendo la detección independiente de ambigüedad y provocando conmutación brusca de `A` a `E` ante mínimas variaciones de ángulo o altura del pulgar.
  2. **Ausencia de eje lateral palmar:** la condición `thumbToIndexMcp < thumbToRingMcp` en `A` seguía cumpliéndose incluso cuando el pulgar se plegaba hacia el centro de la palma, generando solapamiento geométrico con `E`.
  3. **Rigidez en `O` frente a profundidad relativa `z`:** los umbrales 3D (`thumbToIndexTip <= 0.36`, `thumbToMiddleTip <= 0.48`, `index.tipToWrist >= 0.85`, `index.pipAngle >= 55°`) eran sensibles a la variabilidad de la coordenada relativa `z` estimada por MediaPipe al acercar yemas o girar levemente la mano.
- **Hipótesis asociadas a la ejecución física (no asumidas como error del usuario):** leves variaciones naturales de rotación lateral de la mano, iluminación frontal/sombra entre dedos plegados y cercanía real entre pulgar e índice en puño cerrado.

### 5.3 Ajustes implementados (conservando intactas `I`, `U`, `L` y el contrato `v2`)
- **Separación independiente `A` vs. `E`:** se eliminó `!thumbUpAlongsideIndex`, se incorporó la proyección lateral palmar invariante a mano izquierda/derecha `lateralOffsetFromIndexMcp` (`ringMcp -> indexMcp`) creando una zona neutra explícita entre `A` (`>= -0.06`, pulgar en borde lateral del índice con separación `thumbToMiddleMcp >= thumbToIndexMcp + 0.08`) y `E` (`<= -0.18`, pulgar plegado medialmente hacia el centro de la palma bajo los nudillos `thumbTip.y >= index.mcp.y + 0.10`). Si ambas reglas llegan a coincidir, se mantiene el rechazo explícito como **`ambiguous`** sin prioridades artificiales.
- **Estabilidad de `O`:** se combinaron tolerancias moderadas 3D y en plano `XY` (`thumbToIndexTip <= 0.44` y `XY <= 0.38`; `thumbToMiddleTip <= 0.56` y `XY <= 0.48`; `index.tipToWrist >= 0.74`; `pipAngle` en `[45°, 160°]`) junto con restricción de altura de yemas en arco (`index.tip.y <= index.mcp.y + 0.08`, `middle.tip.y <= middle.mcp.y + 0.08`) y cohesión `ringToMiddleTip <= 0.64`, mejorando la resistencia a jitter en `z` sin confundirse con `A`, `E` ni gestos desconocidos (como `OK`).
- **Ayuda contextual discreta:** se incorporó un bloque desplegable `<details>` accesible en [RecognitionResult.tsx](../src/features/recognition/RecognitionResult.tsx) con 5 recomendaciones prácticas generales sin alterar el diseño ni añadir imágenes ASL.

### 5.4 Resultados de Verificación Automatizada y Comprobación Física Final (Prompt 12–13)

- **Comprobación física final sobre `90ae484` (aprobada en Prompt 13):** **`6/6` comprobaciones aprobadas** (`A` correcta, `E` correcta, disminución de confusión `A ↔ E`, mayor estabilidad en `O`, `I`/`U`/`L` operativas y reproducción por voz correcta; sin observaciones adicionales). *(No representa una precisión estadística del 100 % ni validación lingüística `ESP01`).*
- `npm run typecheck`: **0 errores**.
- `npm run lint` (ESLint + `jsx-a11y`): **0 errores y 0 advertencias**.
- `npm run format:check` (Prettier): **100 % conforme**.
- `npm run test` (Vitest `4.1.12`): **`74/74` pruebas aprobadas** en `11/11` archivos (incluyendo `9` suites en `GeometricRecognitionAndSpeech.test.tsx` con variantes de `A`/`E`, zona intermedia rechazada, variaciones de `O` con jitter `z`, rechazo de `OK`, ambigüedad y no regresión en `I`, `U`, `L` en ambas manos).
- `npm run build`: **compilación de producción exitosa** (`0` dependencias nuevas añadidas).
- `npm run test:e2e` (Playwright Chromium + `@axe-core/playwright`): **`7/7` pruebas aprobadas**, **0 violaciones WCAG 2.0/2.1/2.2 A/AA**.
- `npm audit` y `npm audit --omit=dev`: **0 vulnerabilidades**. *(Ver cierre consolidado en [30_cierre_prototipo_entrega_academica.md](30_cierre_prototipo_entrega_academica.md)).*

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
