# 24. Entrega 2.3 – Extracción y Normalización de Características para Aprendizaje Automático

**Proyecto:** Signa AI – *Conectando personas, eliminando barreras.*  
**Título académico oficial:** *Desarrollo de una aplicación inteligente para el reconocimiento de señas estáticas de la Lengua de Señas Ecuatoriana (LSEC) mediante visión artificial y aprendizaje automático.*  
**Línea base de partida:** Commit `0fad2ed` *(aprobación física del Prompt 08 en `221c564`; Entrega 2.3 base en `53b6afa`/`221aca9`; estabilización y revisión científica Z en Prompt 09.1)*  
**Estado:** **Estabilidad de extracción implementada (`64/64` Vitest, `7/7` Playwright con y sin Supabase) – Contrato de características (`v1` vs. propuesta `v2`) pendiente de revisión humana final y validación lingüística posterior.**

---

## 1. Objetivo

Implementar un módulo TypeScript puro, determinista, versionado y verificable de **extracción y normalización geométrica de características** a partir de los landmarks 3D producidos por MediaPipe Hand Landmarker (`@mediapipe/tasks-vision@1.4.0`), que sirva como contrato común para la futura preparación del dataset, el entrenamiento reproducible en Python y la inferencia local en navegador.

---

## 2. Revisión y Confirmación del Contrato Canónico `v1` (133 Características)

Tras auditar la propuesta histórica de [10_estrategia_inteligencia_artificial.md](10_estrategia_inteligencia_artificial.md) y [ADR-004.md](adr/ADR-004.md) (hallazgo `H01`), se confirmó que la dimensión **133 (`float32`)** responde a una estructura geométrica exacta sin variables de relleno:

| Bloque | Índices | Dimensión | Contenido exacto |
| :--- | :---: | :---: | :--- |
| **Ranura mano izquierda (`Left`)** | `0 .. 62` | `63` | 21 landmarks × `(x', y', z')` normalizados respecto a la muñeca izquierda (`0`) y escala de palma `s_L` (`0.0` si ausente). |
| **Ranura mano derecha (`Right`)** | `63 .. 125` | `63` | 21 landmarks × `(x', y', z')` normalizados respecto a la muñeca derecha (`0`) y escala de palma `s_R` (`0.0` si ausente). |
| **Máscara de presencia explícita** | `126 .. 127` | `2` | `[has_left, has_right]` $\in \{0, 1\}^2$. Distingue inequívocamente una mano ausente (`0`) de una mano válida con muñeca en el origen (`1`). |
| **Relación espacial inter-manual** | `128 .. 132` | `5` | Activo solo si `has_left = 1` y `has_right = 1` (`0.0` en 0 o 1 mano): `delta_wrist_x`, `delta_wrist_y`, `delta_wrist_z`, `wrist_distance_norm` y `scale_ratio_right_over_left`. |
| **Total contrato `signa_lsec_features_v1`** | **`0 .. 132`** | **`133`** | **`Float32Array` de longitud estrictamente fija.** |

---

## 3. Sistema de Coordenadas y Corrección de Relación de Aspecto

- **Sistema elegido:** Landmarks normalizados de imagen de MediaPipe (`landmarks`), **sin mezclarlos** con `worldLandmarks`.
  - *Justificación:* `landmarks` están siempre presentes y comparten un marco de referencia común de fotograma que permite calcular el desplazamiento relativo entre ambas muñecas en señas bimanuales; en cambio, `worldLandmarks` están centrados independientemente en cada mano, perdiendo la separación espacial entre manos.
- **Corrección de relación de aspecto:** MediaPipe normaliza `x` respecto al ancho `W`, `y` respecto al alto `H` y estima `z` aproximadamente en la misma escala relativa que `x` *(profundidad relativa respecto a la muñeca, **no** distancia métrica absoluta)*. Para evitar deformación entre fotogramas `16:9`, `4:3`, `1:1` o móviles verticales, se proyecta al espacio isotrópico:
  $$x_{\text{adj}} = x, \qquad y_{\text{adj}} = y \cdot \frac{H}{W}, \qquad z_{\text{adj}} = z$$
  Si no se informan dimensiones válidas del fotograma, el factor por defecto es `1.0`; si se informan dimensiones $\le 0$ o no finitas, el fotograma se rechaza explícitamente (`INVALID_FRAME_DIMENSIONS`).

---

## 4. Fundamento Matemático: Posición, Escala, Orientación y Lateralidad

### 4.1 Normalización de posición (invariancia a traslación)
Para cada mano válida $h \in \{L, R\}$, se toma su muñeca (landmark índice `0`) como ancla:
$$p'_i = p_{\text{adj}, i} - p_{\text{adj}, 0}, \qquad i \in \{0, \dots, 20\}$$

### 4.2 Normalización de escala (referencia anatómica rígida de palma)
Para evitar depender de la flexión o extensión de los dedos (donde `max ||p'_i||` varía drásticamente entre puño cerrado y palma abierta) y resistir el acortamiento perspectivo en un solo eje, se emplea la media de dos distancias rígidas de la palma (longitud muñeca→MCP medio `0→9` y ancho MCP índice→MCP meñique `5→17`):
$$s_h = \frac{1}{2}\left(\|p_{\text{adj}, 9} - p_{\text{adj}, 0}\|_2 + \|p_{\text{adj}, 17} - p_{\text{adj}, 5}\|_2\right)$$
- **Protección numérica:** si $s_h < 10^{-4}$ (`minPalmScale`) o no es finito, la entrada se rechaza explícitamente con `DEGENERATE_SCALE` (cero divisiones por cero).
- **Coordenadas intra-mano normalizadas:** $u_i = p'_i / s_h$.

### 4.3 Bloque espacial inter-manual (señas de dos manos)
Cuando `has_left = 1` y `has_right = 1`, con escala promedio $\bar{s} = (s_L + s_R)/2$ y $\epsilon = 10^{-6}$:
$$\Delta = \frac{p_{\text{adj}, 0, R} - p_{\text{adj}, 0, L}}{\bar{s}}, \qquad d_{LR} = \frac{\|p_{\text{adj}, 0, R} - p_{\text{adj}, 0, L}\|_2}{\bar{s}}, \qquad r_s = \frac{s_R}{s_L + \epsilon}$$

### 4.4 Orientación y tratamiento de lateralidad
- **Conservación de orientación:** no se aplican rotaciones globales ni reflexiones horizontales automáticas, ya que la orientación de la palma y la asimetría manual pueden ser lingüísticamente distintivas en LSEC.
- **Orden determinista:** `Left` ocupa siempre los índices `0..62` y `Right` los índices `63..125`, independientemente del orden devuelto por MediaPipe (`[Right, Left]` y `[Left, Right]` generan el mismo vector bit a bit).
- **Fotogramas sin espejo en entrada:** el detector recibe el `<video>` sin espejar; el espejado frontal es únicamente visual en CSS/Canvas.
- **Rechazo seguro de ambigüedad:** si una mano reporta `Unknown`, `handednessScore < 0.5` (`AMBIGUOUS_HANDEDNESS`) o dos manos reportan la misma lateralidad (`DUPLICATE_HANDEDNESS`), el fotograma se rechaza de forma determinista sin adivinar ranuras ni interrumpir el ciclo de video.

---

## 5. Contrato Versionado Legible por Máquina y Validaciones

- **Fuente única de verdad:** [featureContract.v1.json](file:///c:/proyectos/SignaAI/src/features/recognition/vision/featureContract.v1.json) (`schemaVersion: "signa_lsec_features_v1"`, `dimension: 133`, `dtype: "float32"`).
- **Módulo puro TypeScript:** [featureExtractor.ts](file:///c:/proyectos/SignaAI/src/features/recognition/vision/featureExtractor.ts) y tipos en [features.ts](file:///c:/proyectos/SignaAI/src/types/features.ts). Sin dependencias de DOM, cámara ni Supabase; no muta entradas; incluye `validateFeatureVector` e `isCompatibleWithFeatureContract` para impedir alimentar modelos incompatibles.
- **Códigos de rechazo explícitos:** `NO_HANDS_DETECTED`, `TOO_MANY_HANDS`, `INCOMPLETE_LANDMARKS`, `NON_FINITE_COORDINATE`, `DEGENERATE_SCALE`, `AMBIGUOUS_HANDEDNESS`, `DUPLICATE_HANDEDNESS`, `INVALID_FRAME_DIMENSIONS`.

---

## 6. Casos Sintéticos de Referencia y Compatibilidad Futura con Python

Se creó [feature_extraction_reference_v1.json](file:///c:/proyectos/SignaAI/tests/fixtures/feature_extraction_reference_v1.json) con 6 casos **exclusivamente geométricos sintéticos** (`SYN-01` a `SYN-06`: mano izquierda única, dos manos con orden invertido y bloque inter-manual exacto, cero manos, landmarks incompletos, lateralidad ambigua y escala degenerada), tolerancia de paridad Python/TypeScript $\le 10^{-5}$. **No provienen de personas reales, no representan señas LSEC y está prohibido incluirlos en el dataset de entrenamiento.**

---

## 7. Integración con Visión Artificial, Pruebas y Rendimiento Medido

- **Integración volátil:** [useHandLandmarkerLoop.ts](file:///c:/proyectos/SignaAI/src/hooks/useHandLandmarkerLoop.ts) ejecuta `extractHandFeatures` solo cuando `handCount > 0`, almacena el `Float32Array` únicamente en una referencia volátil en memoria (`latestFeatureVectorRef`), lo limpia al pausar/detener/desmontar y expone solo telemetría compacta (estado, dimensión y ms) en [RecognitionResult.tsx](file:///c:/proyectos/SignaAI/src/features/recognition/RecognitionResult.tsx) (cambiando el texto a **«Reconocimiento de señas pendiente»** y manteniendo deshabilitados confirmación y voz).
- **Pruebas automatizadas:** `61/61` Vitest (`FeatureExtractor.test.ts` cubre las 18 condiciones solicitadas + todos los fixtures sintéticos), `7/7` Playwright con `.env.local` y `7/7` Playwright sin Supabase, `typecheck` 0 errores, `lint` 0 errores/warnings, `format:check` 100 %, `build` OK y `npm audit` **0 vulnerabilidades**.
- **Rendimiento real medido (micro-benchmark sintético, Node.js `v26.13.0`, `win32 x64`, `1.000` calentamiento + `10.000` iteraciones con `performance.now()`):**
  - 1 mano (`SYN-01`): promedio **`1.605 µs`** (`0.0016 ms`), mediana **`1.200 µs`**, p95 **`1.900 µs`**, p99 **`3.800 µs`**.
  - 2 manos (`SYN-02`): promedio **`1.878 µs`** (`0.0019 ms`), mediana **`1.600 µs`**, p95 **`2.400 µs`**, p99 **`4.500 µs`**.
  - Sobrecarga respecto a la latencia observada de MediaPipe GPU (`21.8–34.4 ms`): **< 0.01 %**. Detalles en [02_contrato_caracteristicas_y_benchmark_sintetico.md](evidencias/fase_2_vision_artificial/02_contrato_caracteristicas_y_benchmark_sintetico.md).

---

## 8. Validación Física (7/7), Diagnóstico de Intermitencia y Estabilización Visual (Prompt 09.1)

### 8.1 Resultados de la comprobación física del Prompt 09
El propietario verificó localmente la Entrega 2.3 aprobando **7/7 comprobaciones**: cámara y landmarks operativos, extracción válida con una mano, extracción de `133 float32` con dos manos, limpieza del vector al retirar las manos, limpieza al detener la cámara y ausencia de predicciones ficticias *(tiempo de extracción físico: no medido)*.

- **Observación reportada:** al mostrar dos manos, el indicador de dimensión alternaba intermitentemente entre `133 float32` y `—`, generando un efecto de parpadeo.

### 8.2 Diagnóstico técnico de la intermitencia
1. **Causa confirmada en interfaz (`useHandLandmarkerLoop.ts` + `RecognitionResult.tsx`):**
   - Anteriormente, la dimensión mostrada (`featureTelemetry.dimension`) dependía de la validez instantánea del último fotograma (`133` si válido, `null` → `—` si rechazado), y el hook disparaba una actualización inmediata de React ante cualquier cambio `valid ↔ rejected` de un solo fotograma.
2. **Hipótesis técnicas candidatas en detección de dos manos (pendientes de confirmación física mediante contadores agregados):**
   - `DUPLICATE_HANDEDNESS`: al presentar dos manos juntas o rotadas, MediaPipe Hand Landmarker puede etiquetar puntualmente ambas manos con la misma lateralidad (`Right + Right` o `Left + Left`) durante 1–2 fotogramas, lo que `featureExtractor.ts` rechaza de forma determinista.
   - `AMBIGUOUS_HANDEDNESS`: caída momentánea de `handednessScore < 0.5` o `Unknown`.
   - Pérdida puntual de landmarks (oclusión breve) o `DEGENERATE_SCALE`.
   - **No se afirma cuál hipótesis física predominó** hasta observar los contadores agregados en memoria incorporados en `RecognitionResult.tsx` (`Válidos`, `Rechazados` y `Motivo frecuente`, sin coordenadas ni datos personales).

### 8.3 Corrección visual e integridad estricta de datos
- **Separación permanente en UI:** el bloque de contrato muestra siempre **`133 float32`** obtenido directamente de `FEATURE_CONTRACT_V1.dimension` (`featureContract.v1.json`).
- **Estabilizador visual puro ([extractionVisualStabilizer.ts](file:///c:/proyectos/SignaAI/src/features/recognition/vision/extractionVisualStabilizer.ts)):** aplica una ventana deslizante corta (`instabilityWindowMs = 350 ms`, `invalidConfirmMs = 350 ms`, `noHandsGraceMs = 180 ms`, `stableRecoveryFrames = 3`) — equivalente a ~6–10 fotogramas a 17–30 FPS — mostrando cinco estados claros: **«Cámara desactivada»**, **«En espera de manos»**, **«Vector válido»**, **«Detección inestable»** y **«Entrada temporalmente no válida»**.
- **Integridad de datos garantizada:** la estabilización es **exclusivamente visual**. Ante cualquier fotograma inválido, `latestFeatureVectorRef.current` se invalida **de inmediato** a `null` (cero reutilización de vectores obsoletos, cero suavizado de coordenadas). Pausar, detener, desmontar o revocar privacidad limpia inmediatamente vector, estado visual y contadores.

---

## 9. Revisión Científica de la Coordenada Z y Alternativas para el Contrato (`v1` → Propuesta `v2`)

### 9.1 Hallazgo verificado en documentación oficial de MediaPipe Hand Landmarker
Según la documentación oficial de Google MediaPipe Hand Landmarker (`ai.google.dev` / especificación de `hand_landmarks` y `hand_world_landmarks`):
- En `hand_landmarks`, `x` e `y` están normalizados a `[0.0, 1.0]` por ancho y alto de imagen, mientras que **`z` representa la profundidad del landmark tomando la muñeca de cada mano como origen (`z_0 ≈ 0`)**, con escala aproximada a `x`.
- **Consecuencia científica directa:**
  - **Dentro de cada mano (`u_i.z`):** la coordenada `z` **sí es válida y útil** (describe si los dedos apuntan hacia la cámara o hacia atrás respecto a la propia muñeca).
  - **Entre dos manos independientes (`delta_wrist_z` y componente Z en `wrist_distance_norm`):** como MediaPipe estima cada mano sobre su propio recorte con `z_0 ≈ 0` independiente, restar `p_{0,R}.z - p_{0,L}.z` **no mide la separación física real en profundidad entre ambas manos**, sino ruido residual cercano a cero. Incluir `delta_wrist_z` dentro de `wrist_distance_norm` mezcla separación real 2D `(dx, dy)` con ruido sin significado físico.
  - Por el contrario, **`scale_ratio_right_over_left = s_R / (s_L + ε)`** sí constituye una aproximación monocular geométricamente válida de qué mano está más cerca de la cámara por efecto de perspectiva.

### 9.2 Alternativas evaluadas *(contrato `v1` conservado sin cambios hasta aprobación humana)*

| Alternativa | Versión / Dimensión | Bloque inter-manual | Ventajas y análisis de redundancia | Impacto TS / Python |
| :--- | :---: | :--- | :--- | :--- |
| **Alternativa A *(Recomendada)*** | `signa_lsec_features_v2` · **`132 float32`** | `delta_wrist_x`, `delta_wrist_y`, `wrist_distance_xy_norm` ($\sqrt{\Delta x^2 + \Delta y^2}/\bar{s}$), `scale_ratio` (`4` vars) | Elimina la única variable científicamente inválida (`delta_wrist_z`) y corrige `wrist_distance` al plano 2D X–Y. Aunque `d_xy` es derivable de `(dx, dy)`, facilita cortes ortogonales en `RandomForest` sin inflar dimensión (verificable en ablación Fase 4). | Cambio mínimo y determinista en JSON, `featureExtractor.ts`, fixtures y futuro extractor Python. |
| **Alternativa B** | `signa_lsec_features_v2b` · **`133 float32`** | Reemplazar `delta_wrist_z` por ángulo relativo 2D de orientación entre palmas ($\cos\theta$ entre `0→9` de ambas manos) + `wrist_distance_xy_norm` | Conserva 133 solo con una variable geométricamente válida; añade señal de alineación bimanual, aunque incrementa ligeramente la complejidad antes de validar qué señas bimanuales entran en el vocabulario. | Requiere definir fórmula de coseno 2D y casos de referencia adicionales. |
| **Alternativa C** | `signa_lsec_features_v2c` · **`131 float32`** | Solo `delta_wrist_x`, `delta_wrist_y`, `scale_ratio` (`3` vars) | Elimina completamente cualquier redundancia algebraica (`d_xy`); óptima para `SVC(RBF)`/`MLP`, aunque `RandomForest` puede requerir más divisiones para aproximar distancias radiales. | Cambio mínimo; requiere confirmar en Fase 4 que RF no pierda desempeño. |

> **Decisión pendiente:** No se modifica `featureContract.v1.json` (`133 float32`) ni los fixtures en esta entrega. Se recomienda aprobar la **Alternativa A (`signa_lsec_features_v2`, `132 float32`)** antes de iniciar la captura de datos de Fase 3 o implementar el espejo Python en Fase 4.

---

## 10. Limitaciones Científicas y Próximos Pasos

- **Limitaciones:** no captura rostro, expresiones faciales ni ubicación respecto al cuerpo (sin Face/Pose Landmarker); `z` es profundidad relativa por mano (no métrica absoluta); las causas físicas exactas de los rechazos intermitentes con dos manos quedan pendientes de lectura en pantalla mediante los nuevos contadores agregados; la idoneidad lingüística final del contrato queda sujeta a validación con `ESP01` y al vocabulario LSEC (~10–15 señas).
- **Compuerta Temprana 3.1:** intacta (`G31-01`–`G31-07`, sin datasets LSEC, sin capturas ni cambios en Supabase).
- **Pruebas verificadas en Prompt 09.1:** `64/64` Vitest (10 archivos, incluyendo `ExtractionStability.test.tsx`), `7/7` Playwright con `.env.local`, `7/7` Playwright sin Supabase, `typecheck`, `lint`, `format:check`, `build` y `npm audit` (**0 vulnerabilidades**).
- **Próximo paso propuesto:** tras confirmación física de la estabilidad visual (y lectura del motivo frecuente de rechazo si aparece) y decisión humana sobre el contrato (`Alternativa A – 132 float32` vs. `v1`/`B`/`C`), cerrar formalmente la Fase 2 e iniciar la **Compuerta Temprana 3.1**.
