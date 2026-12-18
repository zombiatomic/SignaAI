# 24. Entrega 2.3 – Extracción y Normalización de Características para Aprendizaje Automático

**Proyecto:** Signa AI – *Conectando personas, eliminando barreras.*  
**Título académico oficial:** *Desarrollo de una aplicación inteligente para el reconocimiento de señas estáticas de la Lengua de Señas Ecuatoriana (LSEC) mediante visión artificial y aprendizaje automático.*  
**Línea base de partida:** Commit `0fad2ed` *(aprobación física del Prompt 08 registrada en `221c564`)*  
**Estado:** **Implementación técnica y pruebas automatizadas completadas – Pendiente de aprobación humana, validación física incremental y validación lingüística posterior con el vocabulario LSEC aprobado.**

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

## 8. Limitaciones Científicas y Próximos Pasos

- **Limitaciones:** no captura expresiones faciales ni ubicación respecto al rostro o torso (sin Face/Pose Landmarker); `z` es profundidad relativa y no métrica absoluta (puede afectarse bajo perspectiva extrema u oclusiones severas); la idoneidad lingüística definitiva de la lateralidad y de las 133 variables frente a ~10–15 señas de LSEC queda **pendiente de validación con `ESP01`** y evaluación experimental en Fase 4.
- **Compuerta Temprana 3.1:** intacta (`G31-01`–`G31-07`, sin datasets LSEC, sin capturas ni cambios en Supabase).
- **Próximo paso propuesto:** tras aprobación humana de la Fase 2 completa (`2.1`–`2.3`), iniciar la **Compuerta Temprana 3.1** (auditoría de fuentes/licencias LSEC, validación lingüística del subconjunto ~10–15 señas con `ESP01` y validaciones LOPDP) antes de cualquier captura o descarga de datos.
