# 10. Estrategia de Entrenamiento y Evaluación de Inteligencia Artificial

**Proyecto:** Signa AI  
**Fase:** Fase 0 – Análisis inicial e Ingeniería de Requisitos  
**Declaración de integridad científica:** En esta fase **no se ha entrenado ningún modelo ni existen resultados experimentales**. Todas las metas cuantitativas aquí establecidas son **objetivos experimentales preliminares propuestos** que deberán comprobarse empíricamente en la Fase 4.

---

## 1. Planteamiento del Problema de Aprendizaje Automático

El problema de reconocimiento de señas estáticas aisladas de LSEC se formula como una tarea de **clasificación multiclase supervisada con detección de muestras fuera de distribución (*open-set / rejection*)**:

- **Entrada ($x \in \mathbb{R}^d$):** Vector numérico determinista derivado de los 21 puntos de referencia 3D por mano extraídos con MediaPipe Hand Landmarker.
- **Salida ($\hat{y}$):** Distribución de probabilidades $P(y=c \mid x)$ sobre $K$ clases validadas de LSEC ($15 \le K \le 30$), más una regla de decisión que permite emitir `DESCONOCIDA / INCIERTA` cuando la evidencia del modelo es insuficiente.

---

## 2. Ingeniería de Características y Preprocesamiento

### 2.1 Variables de Entrada Propuestas (Esquema Canónico `v1` – 133 variables base)
1. **Bloque geométrico normalizado intra-mano (2 ranuras fijas ordenadas: Izquierda y Derecha):**
   - Para cada mano detectada (con fotograma procesado sin espejo antes de MediaPipe para preservar lateralidad consistente): 21 puntos $(x_i, y_i, z_i)$ trasladados al origen de su muñeca ($p'_i = p_i - p_0$) y divididos por la escala robusta de esa mano ($s_h = \max_i \|p'_i\|_2$ o distancia `0→9`, con $\epsilon = 10^{-6}$). Cuando una mano está ausente, su ranura se rellena deterministamente con ceros. Subtotal: $2 \times 21 \times 3 = 126$ variables.
   - Banderas explícitas de presencia de mano: `[has_left, has_right]` $\in \{0, 1\}^2$. Subtotal: 2 variables.
2. **Bloque espacial relativo inter-manual *(corrección de auditoría para conservación espacial en señas de 2 manos)*:**
   - Cuando ambas manos están presentes (`has_left = 1` y `has_right = 1`), se calcula sobre las coordenadas de imagen normalizadas de MediaPipe el desplazamiento relativo entre muñecas $(\Delta x, \Delta y, \Delta z) = (p_{0,R} - p_{0,L}) / \bar{s}$ (siendo $\bar{s} = (s_L + s_R)/2$), la distancia euclidiana normalizada $d_{LR}/\bar{s}$ y la razón de escalas $s_R / (s_L + \epsilon)$. Cuando hay 0 o 1 mano, este bloque vale `0`. Subtotal: 5 variables.
   - **Total base del Esquema `v1`:** $126 + 2 + 5 = 133$ variables `float32` con orden estrictamente fijo entre Python y TypeScript.
   - **Conservación de orientación:** No se aplica rotación global que borre la orientación de la palma/dedos, dado que la orientación es lingüísticamente distintiva en LSEC.
3. **Características geométricas derivadas (a evaluar en ablación durante validación cruzada):**
   - Distancias normalizadas entre puntas de dedos y muñeca/palma, ángulos de flexión articular y comparación de `landmarks` vs. `worldLandmarks`. Se incorporarán al esquema definitivo **solo si** demuestran mejora consistente en F1-score macro sobre validación cruzada agrupada por participante.
4. **Escalado estadístico:** `StandardScaler` ajustado **exclusivamente** sobre el conjunto de entrenamiento de cada pliegue (encapsulado dentro de un `sklearn.pipeline.Pipeline` para evitar fuga estadística y exportar el escalado dentro del archivo `.onnx`).

### 2.2 Etiquetas de Salida
- Codificación entera ordenada `0 .. K-1` mapeada de forma determinista al `codigo_clase` oficial de `catalogo_senas` mediante un archivo `manifiesto_clases.json` versionado junto al modelo.

### 2.3 Aumentación de Datos Controlada (Solo en Entrenamiento)
Si el análisis de validación cruzada lo justifica, se aplicará aumentación geométrica leve **únicamente sobre las muestras del conjunto `train` ya separado** (nunca en `validation` ni en `test`):
- Pequeño ruido gaussiano en coordenadas ($\sigma \approx 0.005$–$0.015$) simulando vibración de landmarks.
- Rotaciones pequeñas en el plano ($\pm 8^\circ$–$12^\circ$) y escalado leve ($\pm 5\%$).
- **Prohibición:** No aplicar espejo horizontal indiscriminado a señas asimétricas o dependientes de lateralidad sin verificar su validez en LSEC con `ESP01`.

---

## 3. Modelos Candidatos y Estrategia Comparativa

Se compararán sistemáticamente al menos **tres familias de algoritmos** sobre las mismas particiones exactas por participante:

| Algoritmo | Biblioteca | Fortalezas esperadas | Riesgos / Consideraciones de despliegue |
|---|---|---|---|
| **Random Forest (`RandomForestClassifier`)** | Scikit-learn | Robusto frente a relaciones no lineales, poco sensible al escalado, buen comportamiento en conjuntos medianos, exportable vía `skl2onnx`. | Puede generar archivos `.onnx` más pesados si se usan muchos árboles profundos; probabilidades a veces requieren calibración (Platt/Isotónica); en navegador requiere proveedor `wasm`. |
| **Support Vector Machine (`SVC` con kernel RBF / polinomial)** | Scikit-learn | Excelente frontera de decisión y generalización en espacios de ~128–150 dimensiones con datasets de tamaño académico (3.000–15.000 muestras). | Requiere activar `probability=True` (calibración interna de Platt) o calibración externa para obtener puntajes útiles para rechazo; tamaño depende del número de vectores soporte; en navegador requiere `wasm`. |
| **Multilayer Perceptron (`MLPClassifier`)** | Scikit-learn *(y opcionalmente Keras si se justifica)* | Modelo muy compacto (decenas o cientos de KB en ONNX), inferencia ultrarrápida (< 5 ms), compatible con `wasm`, WebGL y WebGPU, salida probabilística softmax natural. | Mayor riesgo de sobreajuste si hay pocos participantes; requiere regularización cuidadosa (`alpha`/L2, `early_stopping` por grupos) y calibración de temperatura/umbral. |

---

## 4. Protocolo Experimental y Prevención de Fuga de Datos

### 4.1 Diagrama del Pipeline de Entrenamiento, Evaluación y Exportación

```mermaid
flowchart TD
    D["Dataset Congelado SemVer\n(Muestras aprobadas por ESP01\ncon codigo de participante PAR01)"] --> SPLIT["Particion Estricta por Participante\n(70% Desarrollo / 15% Val-Calibracion / 15% Test Hold-Out)\n0 participantes compartidos"]

    SPLIT --> DEV["Conjunto de Desarrollo\n(Train + Validacion Cruzada\nStratifiedGroupKFold k=5)"]
    SPLIT --> CAL["Conjunto de Calibracion +\nMuestras Desconocidas OOD-Val"]
    SPLIT --> TEST["Conjunto de Prueba Final BLOQUEADO\n(Participantes No Vistos +\nDesconocidas OOD-Test)"]

    DEV --> HPO["Comparacion y Ajuste de Hiperparametros\n(RF, SVM, MLP con semillas fijas)\nPipeline: StandardScaler + Clasificador"]
    HPO --> SEL["Seleccion de Modelos Finalistas\ny Calibracion de Probabilidades"]
    SEL --> THR["Calibracion de Umbrales de Rechazo\n(tau_conf, tau_margen) usando CAL"]
    CAL --> THR

    THR --> EVAL["Evaluacion Unica Final en TEST\n(Accuracy, Precision/Recall/F1 macro,\nMatriz Confusion, FAR, FRR)"]
    TEST --> EVAL

    EVAL --> EXP["Exportacion ONNX (skl2onnx, zipmap=False)\n+ Prueba de Paridad Python vs ORT-Web"]
    EXP --> BENCH["Benchmark en Navegador\n(Latencia, Tamano, Memoria)"]
    BENCH --> REG["Registro en Supabase (versiones_modelo)\n+ Checksum SHA-256 + Metricas Reales"]
```

### 4.2 Reglas Estrictas de Particionamiento, Separación de Sesiones y Validación
1. **División estricta por participante y sesiones relacionadas (`RN16`):** Se agrupan todas las muestras por identificador de participante/firmante (`grupo_participante`), garantizando que todas las sesiones y tomas relacionadas de un mismo individuo caigan exclusivamente en **uno** de los bloques:
   - **Bloque de Prueba Final (*Test Hold-Out*, ~15%–20% de participantes propios):** Participantes nunca vistos durante entrenamiento ni selección. Permanece completamente bloqueado hasta la evaluación final (`RN17`).
   - **Bloque de Desarrollo y Validación Cruzada (~80%–85% de participantes):** Utilizado para `StratifiedGroupKFold` ($k = 5$ pliegues agrupados por participante) para selección de características, comparación de algoritmos y ajuste de hiperparámetros (`GridSearchCV` / `RandomizedSearchCV` con `groups=participant_ids`).
   - **Restricción para fuentes públicas sin ID de firmante:** Si una fuente pública carece de identificación verificable de firmantes, **queda prohibido dividirla entre `train` y `test`**; solo puede integrarse como bloque auxiliar dentro de `train` (siempre manteniendo `val` y `test` 100% libres de contaminación) o descartarse.
   - Dentro del bloque de desarrollo (o mediante predicciones *out-of-fold*), se realiza la **calibración de probabilidades** y la **optimización de umbrales de rechazo** ($\tau_{conf}$, $\tau_{margen}$, $\tau_{entropia}$) usando un subconjunto de validación de señas desconocidas (OOD-Val), nunca el conjunto OOD-Test.
2. **Reproducibilidad (`RNF22`):** Semilla aleatoria fija documentada (ej. `RANDOM_SEED = 42`) en NumPy, scikit-learn y particionamiento, más archivo de dependencias bloqueadas (`requirements.txt` / `pyproject.toml`) especificando versiones compatibles entre `scikit-learn` y `skl2onnx`.

---

## 5. Estrategia para Señas Desconocidas, Calibración y Rechazo de Predicciones Inciertas

Ningún clasificador softmax estándar reconoce por sí solo que un gesto está fuera de su vocabulario; tiende a asignar alta probabilidad a la clase más cercana. Por ello, **nunca se utilizará exclusivamente la probabilidad máxima cruda (`max(p)`) como garantía de reconocimiento correcto** (`RN13`). Se implementará un mecanismo combinado de **calibración + triple filtro + evaluación OOD**:

1. **Calibración formal de probabilidades:** Se aplicará calibración *post-hoc* (Platt / sigmoidea, isotónica o *temperature scaling* ajustada sobre predicciones *out-of-fold* agrupadas por participante) y se verificará su calidad mediante **Expected Calibration Error (ECE)** y **Brier Score** antes de fijar umbrales.
2. **Regla combinada de rechazo (umbral + margen + entropía):** Una predicción instantánea solo se considera candidata válida si cumple simultáneamente:
   $$p_{(1)} \ge \tau_{conf}, \quad (p_{(1)} - p_{(2)}) \ge \tau_{margen}, \quad H(p) = -\sum_{c=1}^{K} p_c \log p_c \le \tau_{entropia}$$
   donde $p_{(1)}$ y $p_{(2)}$ son las dos probabilidades calibradas más altas y $H(p)$ mide la dispersión/incertidumbre global de la distribución.
3. **Evaluación comparativa de estrategia OOD:** En la Entrega 4.2 se comparará el filtro combinado anterior frente a: (a) incorporar una clase negativa `NO_SENA / OTRO` entrenada con gestos neutros/cotidianos, y (b) un detector ligero de distancia en espacio de características (p. ej. distancia de Mahalanobis por clase), eligiendo el método con mejor equilibrio entre FAR OOD y FRR.
4. **Estabilización temporal y prevención de repetición en producción:** Además del filtro instantáneo, la PWA exige consenso durante una ventana temporal $W$ (descartando fotogramas de alta velocidad durante transiciones entre señas), aplica enfriamiento (*cooldown*) y exige confirmación manual (`RN12`) para impedir inserciones repetidas involuntarias.
5. **Honestidad hacia el usuario (`RN14`):** La confianza del modelo se presenta siempre como una estimación estadística orientativa, **nunca como garantía de exactitud**.

---

## 6. Métricas de Evaluación y Metas Preliminares Justificadas

> **Recordatorio:** Las metas siguientes son **criterios de referencia propuestos** para orientar la Fase 4, no resultados obtenidos. Si un experimento real no alcanza una meta, se reportará con total transparencia y se analizarán sus causas.

| Métrica | Nivel de medición | Meta preliminar propuesta | Justificación |
|---|---|---|---|
| **Accuracy (en participantes no vistos)** | Global (`test` hold-out) | **≥ 85% (ideal ≥ 90%)** | En evaluación realista *cross-subject* (firmantes nuevos), superar 85% demuestra generalización real sin memorizar usuarios. |
| **Precision macro** | Promedio no ponderado por clase | **≥ 85%** | Garantiza que el modelo no genere falsos positivos concentrados en clases dominantes. |
| **Recall macro** | Promedio no ponderado por clase | **≥ 85%** | Asegura que ninguna seña del vocabulario quede sistemáticamente sin reconocerse. |
| **F1-score macro** | Métrica principal de selección | **≥ 85% (ideal ≥ 90%)** | Métrica balanceada más robusta ante leves desbalances entre clases. |
| **Matriz de confusión** | Par a par entre clases | **Ningún par de clases con confusión mutua > 15%** | Permite detectar con `ESP01` pares geométricamente ambiguos en LSEC estática. |
| **Rendimiento por clase (F1 mínimo por clase)** | Individual | **≥ 75% en todas las clases** | Evita que un promedio alto oculte una seña específica inutilizable. |
| **Tasa de aceptación incorrecta de señas desconocidas (FAR OOD)** | Conjunto `OOD-Test` | **≤ 10% (ideal ≤ 5%)** | Mide la seguridad comunicativa: impide que gestos cotidianos produzcan texto falso. |
| **Tasa de rechazo de señas válidas (FRR)** | Conjunto `test` hold-out | **≤ 12%** | Evita que umbrales excesivamente estrictos frustren al usuario al rechazar señas correctas. |
| **Latencia de inferencia del clasificador** | Navegador (`onnxruntime-web` WASM) | **≤ 30 ms** (mediana) | Garantiza fluidez en tiempo real incluso en teléfonos móviles de gama media. |
| **Tiempo total de reconocimiento** | Desde postura fija hasta salida estable | **≤ 1.000 ms** | Incluye detección MediaPipe + inferencia + ventana de estabilización para respuesta ágil. |
| **Tamaño del modelo exportado (`.onnx`)** | Disco / Red | **≤ 5 MB (ideal ≤ 2 MB)** | Facilita descarga rápida y caché offline en dispositivos móviles. |
| **Consumo de recursos** | CPU / RAM en navegador | **Sin congelamiento de UI (< 200 ms bloqueo) y memoria estable sin fugas** | Indispensable para sesiones educativas o comunicativas prolongadas en móvil. |

---

## 7. Exportación, Paridad Numérica y Versionamiento

1. **Exportación ONNX:**
   - Conversión del `Pipeline` ganador (`StandardScaler` + modelo) con `skl2onnx` (o `tf2onnx` si se optara por Keras), configurando explícitamente `zipmap: False` para obtener tensores de probabilidad `float32`.
2. **Prueba obligatoria de paridad numérica:**
   - Antes de registrar un modelo, se ejecutan ≥ 200 vectores de validación tanto en Python (`scikit-learn` y `onnxruntime`) como en TypeScript (`onnxruntime-web`), verificando concordancia del 100% en clase predicha y diferencia máxima de probabilidad ≤ $10^{-4}$.
3. **Empaquetado y versionamiento (`RNF23`):**
   - Cada artefacto publicado se compone de: `signa_model_vX.Y.Z.onnx`, `manifest_vX.Y.Z.json` (clases, versión de esquema de características, $\tau_{conf}$, $\tau_{margen}$, `dataset_version`, `sha256`) y registro completo en `versiones_modelo` y `metricas_experimentales`.
