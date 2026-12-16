# 07. Arquitectura Tecnológica y Diseño del Motor de Visión Artificial

**Proyecto:** Signa AI  
**Fase:** Fase 0 – Análisis inicial e Ingeniería de Requisitos  
**Nota de etapa:** En esta fase únicamente se evalúa la viabilidad y se define la arquitectura; no se instalan dependencias ni se inicializa código.

---

## 1. Análisis de Viabilidad del Stack Tecnológico

### 1.1 Frontend y Experiencia de Usuario
| Tecnología | Evaluación de viabilidad | Justificación y consideraciones |
|---|---|---|
| **React + TypeScript** | **Alta – Recomendada** | Ecosistema maduro, tipado estricto (`strict: true`) indispensable para garantizar paridad exacta de vectores de landmarks, contratos de inferencia ONNX y seguridad en roles. |
| **Vite** | **Alta – Recomendada** | Compilación rápida, manejo eficiente de assets estáticos (`/public/wasm`, `/public/models`) y excelente integración con PWA (`vite-plugin-pwa`). |
| **Tailwind CSS** | **Alta – Recomendada** | Facilita la definición sistemática de tokens de diseño accesibles (paleta violeta/azul/neutros con contraste WCAG 2.2 AA verificado) y diseño *mobile-first*. |
| **React Router** | **Alta – Recomendada** | Ruteo declarativo con guardias de ruta (*route guards*) por rol y separación clara entre vistas públicas y autenticadas. |
| **Lucide Icons** | **Alta – Recomendada** | Íconos vectoriales ligeros, nítidos y personalizables con atributos ARIA para reforzar independencia sensorial (`RN22`). |

### 1.2 Visión Artificial en el Navegador
| Tecnología | Evaluación de viabilidad | Justificación y consideraciones |
|---|---|---|
| **MediaPipe Tasks Vision (`HandLandmarker`)** | **Alta – Recomendada** | Extrae 21 puntos 3D por mano (hasta 2 manos) y lateralidad (`Left`/`Right`) en tiempo real directamente en el navegador mediante WebAssembly (WASM) y aceleración GPU (WebGL/WebGPU) con respaldo automático a CPU (XNNPACK). |
| **API `MediaDevices` / `getUserMedia`** | **Alta – Estándar W3C** | Soportada en Chrome, Edge, Firefox y Safari modernos en contextos seguros (HTTPS/`localhost`). Permite seleccionar cámara frontal/trasera (`facingMode`). |
| **HTML5 Canvas** | **Alta – Estándar** | Permite dibujar selectivamente el esqueleto de landmarks y guías de encuadre sin re-renderizar el DOM de React en cada fotograma. |

**Consideración técnica clave para modo offline con MediaPipe:**
Para operar 100% sin conexión, tanto el conjunto de archivos WASM (`@mediapipe/tasks-vision/wasm`) como el modelo `hand_landmarker.task` (versión `float16`) deberán servirse desde activos locales de la PWA (no desde CDN externo) y precachearse mediante el Service Worker. Asimismo, debe evaluarse en la Fase 2 si se usa WASM de hilo único (evitando conflictos de cabeceras `COOP`/`COEP` con recursos externos de Supabase) o multihilo con aislamiento de origen cruzado.

### 1.3 Entrenamiento de Inteligencia Artificial (Entorno Offline de Investigación)
| Tecnología | Evaluación de viabilidad | Justificación |
|---|---|---|
| **Python + NumPy + Pandas** | **Alta – Estándar** | Ecosistema de referencia para preprocesamiento, auditoría de dataset y reproducibilidad científica. |
| **Scikit-learn (RF, SVM, MLP)** | **Alta – Recomendada** | Permite construir `Pipeline` unificados (`StandardScaler` + clasificador), ejecutar `StratifiedGroupKFold` por participante y comparar de forma justa Random Forest, Support Vector Machine y Multilayer Perceptron. |
| **TensorFlow / Keras** | **Condicional (Opcional)** | Solo se incorporará si el experimento demuestra que un MLP en scikit-learn es insuficiente y se requiere regularización avanzada (Dropout, early stopping personalizado, calibración) o una arquitectura tabular ligera. En tal caso también es exportable a ONNX (`tf2onnx`). |

### 1.4 Inferencia en Navegador: Selección de Estrategia de Exportación

| Criterio | **ONNX Runtime Web (`onnxruntime-web`) + `skl2onnx`** *(SELECCIONADA)* | **TensorFlow.js (`@tensorflow/tfjs`)** *(Alternativa descartada como primaria)* |
|---|---|---|
| Compatibilidad con **Random Forest** y **SVM** de scikit-learn | **Nativa** mediante `skl2onnx` (operadores `TreeEnsembleClassifier` y kernels SVM) ejecutados en proveedor `wasm`. | **No nativa**; requiere reimplementar manualmente árboles/SVM o limitar el despliegue solo a redes neuronales. |
| Compatibilidad con **MLP** (scikit-learn o Keras) | **Nativa** (`skl2onnx` / `tf2onnx`), operable en `wasm`, WebGL o WebGPU. | Nativa para Keras/TF; requiere conversión adicional desde scikit-learn. |
| Inclusión del preprocesamiento en el artefacto | Permite empaquetar el `Pipeline` completo (`StandardScaler` + modelo) en un único archivo `.onnx`. | Requiere exportar estadísticas de escalado por separado y replicarlas manualmente en JS. |
| Desempeño para vectores tabulares (~126–150 características) | Latencia típica de pocos milisegundos en `wasm` (CPU), sin sobrecarga de inicialización de shaders GPU. | Sobrecarga de tamaño del runtime y optimizado principalmente para tensores de imágenes/CNN. |
| Portabilidad académica | Formato abierto estándar de la industria (ONNX) con validación de paridad numérica directa en Python (`onnxruntime`) antes de subir a la web. | Ecosistema específico de TensorFlow. |

**Decisión arquitectónica justificada:** Se selecciona **ONNX (`skl2onnx` / `tf2onnx`) + ONNX Runtime Web con proveedor de ejecución `wasm`** como estrategia oficial de exportación e inferencia. El reconocimiento se ejecuta **100% localmente en el navegador del usuario sin depender de ninguna API de inteligencia artificial de pago**.
- *Detalles críticos verificados:* Al exportar clasificadores de scikit-learn con `skl2onnx`, se especificará explícitamente `target_opset` compatible con `onnxruntime-web` y se deshabilitará `ZipMap` (`zipmap: False`) para obtener directamente un tensor `float32` de probabilidades por clase fácilmente consumible en TypeScript. El proveedor `wasm` garantiza 100% de soporte de operadores tanto para Random Forest (`TreeEnsembleClassifier`) y SVM como para MLP, evitando fallos de operadores faltantes en WebGL/WebGPU.

### 1.8 Análisis de Posibles Incompatibilidades entre Versiones y Limitaciones en Móviles

| Componente / Interacción | Riesgo técnico o incompatibilidad identificada | Mitigación arquitectónica planificada |
|---|---|---|
| **`skl2onnx` ↔ `scikit-learn`** | Versiones recién publicadas de `scikit-learn` suelen modificar atributos internos de estimadores antes de que `skl2onnx` publique soporte o genere el opset adecuado. | Fijar versiones compatibles probadas en `requirements.txt` / `pyproject.toml`, declarar `target_opset` explícito y ejecutar prueba automatizada de paridad numérica contra `onnxruntime`. |
| **`onnxruntime-web` ↔ Vite** | Vite intenta empaquetar o renombrar con hash los binarios `.wasm` y scripts de worker de `onnxruntime-web`, rompiendo su carga dinámica en tiempo de ejecución. | Copiar los artefactos `ort-wasm*.wasm` a `/public/wasm/` (sin hash) y configurar explícitamente `ort.env.wasm.wasmPaths = '/wasm/'` antes de crear sesiones. |
| **WASM multihilo (`SharedArrayBuffer`) ↔ Supabase / Safari iOS** | El modo multihilo exige cabeceras `COOP: same-origin` y `COEP: require-corp`, lo que puede bloquear cargas cruzadas (ej. Storage) o fallar/saturar memoria en Safari iOS (límite estricto por pestaña y regresiones históricas de SIMD). | Configurar ejecución **WASM de hilo único por defecto** (`ort.env.wasm.numThreads = 1`) para inferencia tabular ligera (donde 1 hilo ya toma pocos ms), evitando dependencias frágiles de `SharedArrayBuffer` y maximizando compatibilidad móvil. |
| **Cámara (`getUserMedia`) en móviles (especialmente iOS Safari)** | Requiere estrictamente HTTPS, atributo `playsInline` y `muted` en `<video>` para evitar pantalla completa forzada; el espejo visual de cámara frontal puede confundir la lateralidad si no se corrige antes de inferencia. | Aplicar `playsInline`, `muted`, control explícito de `facingMode`, liberación inmediata de pistas al ocultar pestaña (`visibilitychange`) y corrección determinista de espejo sobre `handedness`. |
| **Web Workers y memoria móvil** | Ejecutar MediaPipe y ONNX simultáneamente en el hilo principal puede bloquear la UI en teléfonos económicos; en Safari iOS el uso excesivo de memoria WASM cierra silenciosamente la pestaña. | Mantener modelos compactos (≤ 5 MB), reutilizar una sola instancia de `HandLandmarker` e `InferenceSession` durante la sesión, controlar FPS adaptativamente y evaluar aislamiento en Web Worker solo si es estable en navegadores objetivo. |
| **Web Speech API (`SpeechSynthesis`) en móviles y offline** | **No se garantiza síntesis de voz offline en todos los dispositivos.** Depende de paquetes de voz `es-*` instalados localmente (`localService: true`); Safari iOS presenta inconsistencias con voces descargables y Chrome requiere `onvoiceschanged` y referencia persistente al `Utterance`. | Declarar honestamente la limitación, priorizar voces locales en modo offline y ofrecer siempre el modo visual **"Mostrar mensaje en pantalla grande"** como respaldo universal (`RN22`). |

### 1.5 Backend, Autenticación y Almacenamiento
| Tecnología | Evaluación de viabilidad | Justificación |
|---|---|---|
| **Supabase (PostgreSQL + Auth + Storage + RLS)** | **Alta – Recomendada** | Centraliza base de datos relacional robusta, autenticación JWT, políticas **Row Level Security** nativas en servidor y buckets privados con URLs firmadas para muestras autorizadas y artefactos ONNX. Minimiza mantenimiento de infraestructura en un proyecto académico. |

### 1.6 Funcionamiento Offline (PWA)
| Tecnología | Evaluación de viabilidad | Justificación |
|---|---|---|
| **vite-plugin-pwa + Service Workers (Workbox)** | **Alta – Recomendada** | Precaché determinista del shell de aplicación, archivos WASM de MediaPipe, `hand_landmarker.task` y modelo ONNX activo. |
| **IndexedDB + Dexie.js** | **Alta – Recomendada** | Almacenamiento local estructurado para manifiesto del modelo, biblioteca educativa de señas, historial voluntario de mensajes y cola de sincronización diferida de progreso para `APR01`. |

### 1.7 Conversión de Texto a Voz (Web Speech API – `SpeechSynthesis`)
Análisis técnico verificado de capacidades y limitaciones reales:
- **Funcionamiento offline:** `SpeechSynthesis` opera sin conexión **solo si** el sistema operativo del dispositivo tiene instalada localmente una voz en español (`voice.localService === true`). Si el navegador depende de voces remotas en la nube (`localService === false`, común en algunas voces de Google en Chrome de escritorio), fallará al perder conectividad.
- **Disponibilidad de voces en español (`es-*`):** Varía por plataforma (`es-ES`, `es-MX`, `es-US`, raramente `es-EC` de forma nativa). El sistema nunca debe buscar una voz por nombre literal fijo; debe filtrar dinámicamente por prefijo de idioma (`lang.toLowerCase().startsWith('es')`), priorizando voces locales en modo offline.
- **Limitaciones conocidas por navegador:**
  - *Chrome:* `getVoices()` suele devolver un arreglo vacío inicialmente y requiere escuchar el evento `onvoiceschanged`. Presenta un comportamiento conocido de pausa/corte en locuciones extensas (~15 s) y recolección prematura de basura si la instancia de `SpeechSynthesisUtterance` no mantiene referencia activa.
  - *Safari (macOS/iOS):* Suele marcar múltiples voces como `default: true` y presenta inconsistencias con voces "mejoradas" descargables que a veces no aparecen en `getVoices()`.
  - *Firefox (Android):* Inconsistencias históricas en códigos de idioma BCP-47.
- **Mitigación arquitectónica:** Encapsular TTS tras una interfaz `SpeechService` con *feature detection*, manejo dual síncrono/asíncrono de voces, división de mensajes largos en frases cortas, advertencia transparente cuando no haya voz local disponible y **modo visual de respaldo** ("Mostrar mensaje en pantalla grande") para garantizar comunicación efectiva en cualquier dispositivo (`RN22`).

---

## 2. Arquitectura Modular Propuesta (7 Subsistemas Desacoplados)

Se propone una arquitectura cliente-nube **desacoplada en 7 subsistemas claramente delimitados**, con enfoque **Local-First** para visión artificial e inferencia (sin APIs de IA de pago):

1. **Frontend (Capa de Presentación Accesible):** React, TypeScript, Tailwind CSS, React Router, Lucide Icons, gestión de estado, constructor de mensajes y respaldo visual TTS.
2. **Motor de Visión Artificial (Local):** `CameraController`, `@mediapipe/tasks-vision` (`HandLandmarker` WASM local), control adaptativo de FPS, detección de calidad ambiental y normalizador canónico de landmarks.
3. **Motor de Inferencia (Local):** `OnnxModelRunner` (`onnxruntime-web` WASM en hilo único), verificación SHA-256, calibración/rechazo de señas desconocidas y `TemporalStabilizer`.
4. **Almacenamiento Local (Offline-First):** Service Worker (`vite-plugin-pwa` / Workbox) + IndexedDB (`Dexie.js`) para caché de assets MediaPipe, modelo ONNX activo, biblioteca básica, historial voluntario y cola de sincronización diferida.
5. **Backend (Servicios Cloud):** Supabase Auth, PostgreSQL con RLS, Supabase Storage (buckets privados + URLs firmadas) y auditoría administrativa.
6. **Gestión de Datasets (Gobernanza de Datos Híbridos):** Módulo supervisado de consentimiento/seudonimización (`PAR01`), captura supervisada, cola de validación `ESP01`, auditoría de fuentes públicas, deduplicación y congelamiento de versiones SemVer sin fuga de participantes.
7. **Pipeline de Entrenamiento (Entorno Offline Reproducible):** Scripts Python (NumPy, Pandas, Scikit-learn, `skl2onnx`) para validación cruzada agrupada, calibración de umbrales OOD, evaluación en `test` hold-out y verificación de paridad antes de registrar artefactos.

```mermaid
flowchart TB
    subgraph S1["1. Frontend (React + TS + WCAG 2.2 AA)"]
        UI["Interfaz, Rutas RBAC, Constructor\ny Adaptador TTS + Pantalla Grande"]
    end

    subgraph S2["2. Motor de Vision Artificial (Local)"]
        CAM["CameraController + MediaPipe\nHandLandmarker (WASM Local)"]
        FEAT["Normalizador Intra-mano +\nVector Espacial Inter-manual"]
    end

    subgraph S3["3. Motor de Inferencia (Local)"]
        ORT["ONNX Runtime Web (WASM)\n+ Rechazo OOD + Estabilizador"]
    end

    subgraph S4["4. Almacenamiento Local (Offline)"]
        IDB["Service Worker + IndexedDB (Dexie.js)\nCache MediaPipe, ONNX y Biblioteca"]
    end

    subgraph S5["5. Backend (Supabase)"]
        AUTH["Supabase Auth + PostgreSQL (RLS)\n+ Storage Privado (URLs Firmadas)"]
    end

    subgraph S6["6. Gestion de Datasets"]
        DATA["Captura PAR01, Validacion ESP01,\nFuentes Publicas y Versiones SemVer"]
    end

    subgraph S7["7. Pipeline de Entrenamiento (Python)"]
        ML["GroupKFold (RF/SVM/MLP) +\nCalibracion + Exportacion ONNX/SHA-256"]
    end

    UI --> CAM --> FEAT --> ORT --> UI
    UI <--> IDB
    IDB <--> CAM
    IDB <--> ORT
    UI <-->|"HTTPS / TLS"| AUTH
    UI <-->|"Solo ESP01/ADM01"| DATA
    DATA <--> AUTH
    DATA -.->|"Exportacion seudonimizada\ncongelada (0 PII)"| ML
    ML -.->|"Registro controlado ONNX\ny Metricas Reales"| AUTH
```

### Separación de Módulos del Frontend (Diseño Conceptual)
1. `core/vision`: Encapsula `CameraController`, `HandLandmarkerAdapter`, cálculo de calidad de cuadro (iluminación/encuadre) y renderizado desacoplado en Canvas.
2. `core/features`: Funciones puras y deterministas para normalización de landmarks y generación del vector de características (cubiertas por pruebas de paridad contra Python).
3. `core/inference`: Encapsula `OnnxModelRunner`, verificación SHA-256 del artefacto, lógica de rechazo de señas desconocidas ($\tau_{conf}$, $\tau_{margen}$) y `TemporalStabilizer`.
4. `core/speech`: Encapsula `SpeechSynthesis` con normalización entre navegadores y respaldo visual.
5. `core/storage`: Esquema Dexie.js (IndexedDB), gestor de caché offline y cola de sincronización diferida.
6. `services/supabase`: Cliente Supabase, repositorios de dominio y capa de manejo seguro de errores.
7. `features/*`: Módulos funcionales independientes (`privacy`, `recognition`, `messages`, `library`, `learning`, `capture`, `validation`, `admin`, `auth`, `account`).

---

## 3. Diseño del Motor de Visión Artificial (Flujo Técnico de 12 Pasos)

### 3.1 Diagrama del Flujo de Reconocimiento

```mermaid
flowchart TD
    S1["1. Confirmacion previa de privacidad y\nsolicitud voluntaria de camara"] --> S2["2. Captura de fotograma con\ncontrol adaptativo de FPS"]
    S2 --> C1{"Camara activa y\nfotograma valido?"}
    C1 -->|"No"| E1["Mostrar estado/error accionable\n(permiso, hardware, pausa)"]
    C1 -->|"Si"| S3["3. Deteccion de 1 o 2 manos\n(MediaPipe HandLandmarker)"]
    S3 --> C2{"Manos detectadas\ncon calidad suficiente?"}
    C2 -->|"No"| E2["Limpiar ventana temporal;\nindicar ausencia de manos o baja luz"]
    C2 -->|"Si"| S4["4. Extraccion de 21 landmarks 3D\npor mano + lateralidad (Izq/Der)"]
    S4 --> S5["5. Normalizacion invariante a\ntraslacion y escala (origen: muneca)"]
    S5 --> S6["6. Ordenamiento canonico\nIzquierda / Derecha y padding controlado"]
    S6 --> S7["7. Ensamblaje y validacion del\nvector de caracteristicas (float32)"]
    S7 --> S8["8. Inferencia local en navegador\n(ONNX Runtime Web - WASM)"]
    S8 --> S9["9. Evaluacion de umbrales\n(confianza >= tau_conf y margen >= tau_margen)"]
    S9 --> S10["10. Estabilizacion temporal\n(ventana de N fotogramas + cooldown)"]
    S10 --> C3{"Prediccion estable\ny dentro de vocabulario?"}
    C3 -->|"Incierta / Desconocida"| S11B["11b. Mostrar 'Sena no reconocida /\nResultado incierto'"]
    C3 -->|"Valida y estable"| S11A["11a. Mostrar texto de sena LSEC\ne indicador de confianza orientativo"]
    S11A --> S12["12. Confirmacion manual del usuario\npara agregar al constructor de mensajes"]
```

### 3.2 Especificación de los 12 Pasos Técnicos

1. **Solicitud voluntaria de acceso a la cámara:** Solo habilitada tras `CU01`. Pide únicamente `video` (`audio: false`) con resolución ideal balanceada (ej. `640×480` o `720p` degradable) para optimizar velocidad y consumo de batería.
2. **Captura de fotogramas:** Bucle basado en `requestAnimationFrame` regulado por un *throttler* adaptativo (ej. intervalo objetivo de 50–100 ms según capacidad del equipo) para evitar saturar la CPU.
3. **Detección de manos:** `HandLandmarker` en modo `VIDEO`, configurado con `numHands` según el vocabulario aprobado (1 o 2 manos) y umbrales mínimos de detección y seguimiento (`minHandDetectionConfidence`, `minHandPresenceConfidence`, `minTrackingConfidence`).
4. **Extracción de 21 puntos de referencia por mano:** Coordenadas $(x, y, z)$ normalizadas en el plano de imagen (`landmarks`, preservando relación espacial entre dos manos en el mismo encuadre) y coordenadas métricas por mano (`worldLandmarks`, evaluables en ablación durante Fase 4).
5. **Normalización de coordenadas (intra-mano + preservación espacial inter-manual):**
   - **Invarianza a traslación y escala intra-mano:** Para cada mano presente, se resta la coordenada de su muñeca (punto `0`) a sus 21 puntos: $p'_i = p_i - p_0$, y se divide por la escala robusta de esa mano ($s_h = \max_i \|p'_i\|_2$ o distancia `0 → 9`, acotada por $\epsilon = 10^{-6}$).
   - **Conservación de información espacial relativa en señas de 2 manos *(corrección de auditoría)*:** Normalizar cada mano por separado eliminaría la posición relativa entre ambas. Por ello, cuando se detectan **dos manos**, se calcula adicionalmente un **vector espacial inter-manual** de 5 dimensiones: desplazamiento relativo entre muñecas $(\Delta x, \Delta y, \Delta z) = (p_{0,R} - p_{0,L}) / \bar{s}$ (donde $\bar{s} = (s_L + s_R)/2$), distancia euclidiana normalizada entre muñecas $d_{LR} / \bar{s}$ y razón de escalas $s_R / (s_L + \epsilon)$. Cuando hay 0 o 1 mano, este bloque se rellena con ceros controlados.
   - **Conservación de orientación distintiva:** Dado que en LSEC la orientación de la palma y de los dedos (arriba/abajo, frontal/lateral) distingue significados, **NO** se aplica rotación canónica que elimine la orientación global; la tolerancia a inclinaciones menores se obtiene mediante diversidad de captura y aumentación controlada de ángulos leves ($\pm 8^\circ$–$12^\circ$) en entrenamiento.
6. **Identificación de mano izquierda y derecha y control de espejo:** Se procesa el fotograma **sin espejo** hacia MediaPipe (aplicando el espejo visual únicamente mediante CSS en la vista previa de cámara frontal para comodidad del usuario), garantizando consistencia entre cámara frontal, trasera y muestras capturadas. Se asignan ranuras fijas `[bloque_mano_izquierda, bloque_mano_derecha]` con banderas explícitas de presencia `[has_left, has_right]` y relleno de ceros determinista para la mano ausente.
7. **Preparación del vector de características:** Ensamblaje determinista `Float32Array` de longitud fija bajo el **Esquema Canónico `v1`**: $2 \times 21 \times 3$ (126 coordenadas normalizadas intra-mano) + $2$ (banderas `[has_left, has_right]`) + $5$ (vector espacial inter-manual) = **133 características base**, más distancias/ángulos interdigitales solo si superan validación cruzada en Fase 4. Se valida ausencia de `NaN`/`Infinity`.
8. **Inferencia local mediante ONNX Runtime Web:** Ejecución sobre el `InferenceSession` previamente cargado en WASM, devolviendo el vector de probabilidades calibradas por clase.
9. **Evaluación del resultado:** Se calcula $p_{\max} = \max_c P(y=c|x)$ y el margen $m = p_{(1)} - p_{(2)}$. Si $p_{\max} < \tau_{conf}$ o $m < \tau_{margen}$, el fotograma se etiqueta como `DESCONOCIDA / INCIERTA`.
10. **Estabilización temporal:** Búfer circular de tamaño $W$ (ej. 8–12 muestras procesadas, equivalente a ~0.5–0.8 s). Se emite una seña estable solo si al menos una proporción $q$ (ej. ≥ 70%) de los fotogramas de la ventana coincide en la misma clase válida y mantiene una probabilidad promedio ≥ $\tau_{conf}$. Un mecanismo de estado/enfriamiento (*cooldown* o exigencia de cambio de estado) impide repetir la misma seña involuntariamente.
11. **Visualización de la seña reconocida:** Renderizado de texto de alto contraste, confianza orientativa (barra + porcentaje + nivel cualitativo) y anuncio `aria-live`.
12. **Confirmación manual del usuario:** El usuario valida visualmente y pulsa "Agregar al mensaje" (o atajo de teclado) para incorporar la seña al constructor (`RN12`).

### 3.3 Matriz de Control de Condiciones Adversas y Casos Borde

| Condición adversa | Mecanismo de detección | Respuesta técnica y de UX |
|---|---|---|
| **Ausencia de manos** | `result.landmarks.length === 0` | Reinicia ventana temporal; muestra indicador neutral "Muestra tu mano dentro del recuadro". |
| **Iluminación insuficiente** | Muestreo periódico de luminancia promedio (Y) sobre una copia reducida del fotograma (ej. cada 1 s) + baja confianza de detección | Muestra aviso ámbar no bloqueante: "Iluminación baja; acércate a una fuente de luz". |
| **Manos parcialmente visibles** | Landmarks con coordenadas cercanas o fuera de los bordes `[0.02, 0.98]` o baja confianza de presencia | Advierte "Mantén toda la mano visible dentro del cuadro" y suspende emisión estable. |
| **Diferentes distancias a cámara** | Normalización por escala de la mano + control de tamaño mínimo de caja delimitadora (*bounding box*) | Si la mano es demasiado pequeña (< umbral de área), sugiere acercarse; en rango útil la normalización compensa la distancia. |
| **Diferentes orientaciones** | Conservación de orientación distintiva + aumentación controlada de rotación leve en entrenamiento | Tolera variaciones posturales naturales sin confundir señas cuya orientación cambia el significado en LSEC. |
| **Predicciones inestables / transiciones** | Ventana temporal $W$ + umbral de consenso $q$ + verificación de velocidad de desplazamiento entre fotogramas | Durante el movimiento rápido entre dos señas (alta velocidad de landmarks), el sistema marca "Estabilizando postura..." y no emite falsos positivos. |
| **Señas desconocidas / gestos cotidianos** | Umbrales calibrados $\tau_{conf}$ y $\tau_{margen}$ + evaluación con clase negativa/gestos OOD (*Out-of-Distribution*) | Muestra explícitamente "Seña no reconocida / Resultado incierto"; nunca fuerza una clase del vocabulario. |
| **Repetición involuntaria** | Confirmación manual obligatoria (`RN12`) + enfriamiento visual de detección repetida | Aunque el usuario mantenga la postura, nunca se duplican caracteres automáticamente en el mensaje. |
| **Cámaras no disponibles / ocupadas** | Captura de `NotFoundError`, `NotReadableError`, `OverconstrainedError` | Mensaje claro en español, intento de respaldo con restricciones mínimas (`video: true`) y acceso mantenido a biblioteca/texto manual. |
| **Permisos denegados** | Captura de `NotAllowedError` / `SecurityError` | Guía contextual visual por navegador para habilitar permisos y botón "Reintentar". |
| **Dispositivos de bajo rendimiento** | Medición móvil del tiempo de ciclo (EMA de ms/frame) | Reduce automáticamente frecuencia de análisis (ej. de 20 FPS a 10 u 8 FPS) y desactiva dibujo decorativo pesado manteniendo estabilidad de la UI. |

### 3.4 Limitación Lingüística Reconocida del Motor de Manos

Se deja constancia expresa de que los **21 puntos de referencia de las manos son insuficientes para reconocer la totalidad de la Lengua de Señas Ecuatoriana**, ya que muchas señas de LSEC dependen de trayectoria de movimiento, punto de contacto con el rostro o torso, orientación corporal y rasgos no manuales (expresiones faciales). Por ello, el motor se restringe deliberadamente a **señas estáticas cuya distinción depende de la configuración manual**, verificadas previamente por especialistas (`RN11`).
