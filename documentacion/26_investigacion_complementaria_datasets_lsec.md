# 26. Investigación Complementaria y Viabilidad de Datasets LSEC Existentes

**Proyecto:** Signa AI – *Conectando personas, eliminando barreras.*  
**Título académico oficial:** *Desarrollo de una aplicación inteligente para el reconocimiento de señas estáticas de la Lengua de Señas Ecuatoriana (LSEC) mediante visión artificial y aprendizaje automático.*  
**Naturaleza:** Prototipo funcional académico universitario  
**Línea base:** Commit `0a2eb6f` *(Fase 2 aprobada funcionalmente con evidencia física definitiva: 6/6 comprobaciones, `369/384` vectores válidos [`96,09 %`], `15` rechazados [`3,91 %`], motivo frecuente `DUPLICATE_HANDEDNESS`, contrato activo `signa_lsec_features_v2` de `132 float32`)*  
**Alcance:** Investigación documental complementaria previa a la decisión definitiva de estrategia de datos *(sin descargas de datasets ni ZIPs, sin capturas reales, sin entrenamiento, sin envíos de correos, sin cambios de código, contrato `v2` ni Supabase; Compuerta Temprana 3.1 **BLOQUEADA**)*. *(Actualizado con los resultados verificados de la inspección controlada de `lsec_metadata_1.0.0.zip` en [27_inspeccion_metadatos_corpus_lsec_zenodo.md](27_inspeccion_metadatos_corpus_lsec_zenodo.md)).*

> **Convención de rigor documental:** En todo este informe se distingue explícitamente entre:
> - **`Confirmado`:** dato verificado directamente en metadatos públicos, repositorios oficiales o registros indexados.
> - **`Declarado por autores`:** información reportada en artículos, resúmenes, fichas institucionales o documentación de los creadores, no auditada directamente sobre los archivos fuente.
> - **`Hipótesis`:** inferencia técnica razonada pendiente de comprobación empírica.
> - **`Evidencia pendiente`:** información que no figura en metadatos públicos y requiere inspección autorizada posterior o respuesta de los autores.

---

## 1. Evaluación Documental de Sign Language MNIST (Kaggle)

- **Fuente consultada:** `https://www.kaggle.com/datasets/datamunge/sign-language-mnist`

| Criterio | Resultado verificado | Nivel de evidencia |
| :--- | :--- | :---: |
| **Lengua de señas representada** | **ASL (American Sign Language)** — **NO representa LSEC**. | `Confirmado` |
| **Número de clases** | **24 clases** estáticas del alfabeto manual ASL (letras `A–Y`, excluyendo `J` y `Z` por requerir movimiento; etiquetas numéricas `0–25` con saltos en `9` y `25`). | `Confirmado` |
| **Número de imágenes** | **34.627 casos totales** (`27.455` en `sign_mnist_train.csv` y `7.172` en `sign_mnist_test.csv`). | `Confirmado` |
| **Resolución** | **`28 × 28` píxeles** en escala de grises (1 canal). | `Confirmado` |
| **Formato** | Tablas CSV (`785` columnas por fila: `label` + `pixel1`…`pixel784`). | `Confirmado` |
| **Licencia** | **`CC0: Public Domain`** en Kaggle. | `Confirmado` |
| **Compatibilidad con MediaPipe Hand Landmarker y contrato `v2` (`132 float32`)** | **Inviable / No compatible.** MediaPipe `HandLandmarker` requiere imágenes RGB con resolución y contexto suficientes para localizar la palma (`BlazePalm`) y estimar 21 landmarks 3D; recortes en escala de grises de `28 × 28` píxeles pierden la anatomía fina de articulaciones y generan brecha extrema de dominio frente a video real de cámara. Además, carece de identificadores verificables de participantes (`RN16`). | `Confirmado` / `Hipótesis técnica sólida` |
| **Compatibilidad lingüística con LSEC** | **NULA — DESCARTADO (`RN01`).** Prohibido utilizar ASL como sustituto de LSEC o asumir equivalencia dactilológica entre ambas lenguas. | `Confirmado` |

**Conclusión sobre Sign Language MNIST:** **Descartado por doble causal bloqueante** (incompatibilidad lingüística absoluta `RN01` + incompatibilidad técnica con MediaPipe `HandLandmarker`). No se descarga ni se utiliza en Signa AI.

---

## 2. Investigación Prioritaria del Corpus Ecuatoriano en Zenodo

### 2.1 Fuentes públicas consultadas (sin descargar archivos `.zip` ni muestras)
- **Zenodo v1.0.1:** `https://zenodo.org/records/21627229` (DOI: `https://doi.org/10.5281/zenodo.21627229`)
- **Zenodo v1.0.0:** `https://zenodo.org/records/21001360` (DOI: `https://doi.org/10.5281/zenodo.21001360`)
- **Publicación científica (*TICEC* – Springer CCIS):** `https://pure.ups.edu.ec/es/publications/an-ai-ready-ecuadorian-sign-language-corpus/`
- **Repositorio de código complementario localizado:** `https://github.com/andresrubiop/ecsl-sign-recognition` *(solo código fuente, scripts y pruebas del subconjunto de 16 señas de frutas `pfrutas`; no redistribuye videos crudos ni pesos)*

### 2.2 Hallazgos detallados por criterio

| Aspecto investigado | Hallazgo documentado | Nivel de evidencia |
| :--- | :--- | :---: |
| **Autores e instituciones** | Andrés Xavier Rubio Proaño (UTI / ex-RIKEN), Jorge Banet-Ponce, Xavier Alexander Calderón Hinojosa (EPN) y Christian Raúl Salamea Palacios (UPS – GIIRA); colaboración UTI, PUCE, EPN y UPS con apoyo CEDIA (`PIEX-CEDIA-24-27`). | `Confirmado` |
| **Archivos publicados en Zenodo v1.0.0 / v1.0.1** | Archivos `.zip` independientes: `lsec_lexical_level_1.0.0.zip` (~`12,9 GB`), `lsec_sentence_level_1.0.0.zip` (~`2,8 GB`), `lsec_metadata_1.0.0.zip` (`83,6 KB`), además de subconjuntos como `FrasesFrutas.zip` / `LSecFruits_subset.zip` (~`18 GB` agregados en el registro). | `Confirmado` |
| **Volumen y estructura de grabaciones** | `1.270` videos MP4 (~`14,7 GiB`): `1.142` videos de **nivel léxico (señas aisladas)** con etiqueta derivada del nombre de archivo/carpeta y `128` videos de **nivel oracional** con anotaciones temporales ELAN (`.eaf` / `.pfsx`). | `Declarado por autores` |
| **Distinción crítica: señas aisladas ≠ señas estáticas** | Las `1.142` grabaciones léxicas son **señas aisladas**, pero en LSEC las señas léxicas (p. ej., 16 señas de frutas en `pfrutas`) suelen ser **dinámicas** (con trayectoria, repetición, ubicación corporal o rasgos no manuales). El propio pipeline `ecsl-sign-recognition` usa arquitecturas **temporales** (BiLSTM con atención y ST-GCN). | `Confirmado` *(pipeline temporal)* / `Hipótesis` *(proporción estática reducida)* |
| **Inventario exacto de clases, glosas y ejemplos por clase** | No expuesto íntegramente en la página pública sin abrir `lsec_metadata_1.0.0.zip`. | `Evidencia pendiente` |
| **Presencia de letras, números y señas léxicas estáticas** | No confirmada en la descripción pública; se desconoce cuántas (si alguna) de las clases léxicas son puramente estáticas y compatibles con un único fotograma de manos en espacio neutro. | `Evidencia pendiente` |
| **Manifiestos y esquemas FAIR** | Los autores declaran esquemas legibles por máquina, checksums y metadatos en `lsec_metadata_1.0.0.zip` (`83,6 KB`). | `Declarado por autores` / `Evidencia pendiente` |
| **Identificadores de participantes** | Los autores reportan firmantes nativos/fluidos en estudio controlado y `ecsl-sign-recognition` aplica validación **Nested Leave-One-Signer-Out (LOSO)**, lo que indica separación por firmante en los metadatos; el formato exacto de ID por archivo no se ha comprobado aún. | `Declarado por autores` / `Evidencia pendiente` |
| **Licencia y derechos de entrenamiento** | Metadatos Zenodo declaran **`CC BY 4.0`** (permite uso, adaptación y entrenamiento con atribución). Condiciones exactas del `LICENSE` interno, consentimiento informado (referenciado por el grupo ante comités institucionales tipo CIRA/UTI en publicaciones relacionadas) y derechos de imagen bajo LOPDP: sin comprobar directamente en los archivos internos. | `Confirmado` (`CC BY 4.0` en metadatos) / `Evidencia pendiente` *(consentimiento y `LICENSE` internos)* |
| **Descarga de archivos individuales / subconjunto futuro** | Zenodo permite descargar **`lsec_metadata_1.0.0.zip` (`83,6 KB`) por separado** sin bajar los GB de video. En cambio, los videos léxicos están empaquetados en archivos `.zip` monolíticos (`12,9 GB`); no se exponen videos MP4 sueltos por clase en la lista de archivos de Zenodo. | `Confirmado` |

### 2.3 Resultado posterior de la inspección autorizada de `lsec_metadata_1.0.0.zip` (`83,6 KB` – Prompt 10.2)
- Tras la autorización expresa del propietario (Prompt 10.2), se verificó `lsec_metadata_1.0.0.zip` (`83.608` bytes, MD5 `564bef6c17b21371e5a5f77b3657fe1a`) en memoria sin extraer ni ejecutar scripts y se eliminó el directorio temporal externo (detalle completo en [27_inspeccion_metadatos_corpus_lsec_zenodo.md](27_inspeccion_metadatos_corpus_lsec_zenodo.md)).
- **Hallazgos concluyentes confirmados:** todo el corpus representa **únicamente `2` participantes** (`2/2` consentimientos verificados bajo `CC-BY-4.0`), **`signer_id` está vacío en el `100 %` de los `1.142` videos léxicos**, las `617` clases presentan cola larga extrema (`308/617` tienen `1` video; máximo `8` videos en la clase más grande) y los CSV de manifiestos residen dentro de los ZIP de video (`12,9 GB` y `2,8 GB`). Por ello, el **Plan A queda descartado** y se recomienda el **Plan B (recopilación propia autorizada de landmarks)** sin descargar los GB de video de Zenodo.

---

## 3. Investigación del Dataset de Vocales Ecuatorianas (LACCEI 2025)

- **Fuente consultada:** `https://doi.org/10.18687/LACCEI2025.1.1.629` (*Proceedings of the 23rd LACCEI International Multi-Conference*, Vol. 1, No. 12, julio 2025).
- **Título:** *Machine Learning Techniques for Sign Language Recognition*.

| Criterio | Hallazgo documentado | Nivel de evidencia |
| :--- | :--- | :---: |
| **Autores** | Víctor Osejo, Mateo Ballagán, Estefanía Oñate, Jeffrey Guerrero, **Viviana Isabel Moya González**, **Andrea Estefanía Pilco Ati** y **Juan Pablo Vásconez Hurtado**. | `Confirmado` |
| **Instituciones** | **Universidad Internacional del Ecuador (UIDE)**, Quito (Facultad de Ciencias Técnicas / Ingeniería Mecatrónica) y **Universidad Andrés Bello (UNAB)**, Santiago de Chile (Energy Transformation Center, Facultad de Ingeniería). | `Confirmado` |
| **Dataset descrito** | **500 imágenes RGB** en luz natural de gestos unimanuales para las **5 vocales de LSEC (`A, E, I, O, U`)**, procesadas con MediaPipe (landmarks normalizados para Random Forest) y YOLOv8. | `Declarado por autores` |
| **Repositorio público / Material suplementario / Licencia** | **No existe repositorio abierto verificado** (ni GitHub, ni Zenodo, ni Kaggle, ni enlace de descarga en los metadatos públicos del DOI) ni licencia de redistribución publicada. | `Confirmado` *(ausencia pública)* / `Evidencia pendiente` *(condiciones si comparten)* |
| **Posibilidad de acceso académico** | Viable únicamente mediante solicitud formal directa por correo académico (sin garantías de cesión ni licencia). | `Hipótesis` |
| **Contactos académicos públicos verificables** | • **Juan Pablo Vásconez Hurtado (UNAB):** `juan.vasconez@unab.cl` (`Confirmado` en directorio UNAB).<br>• **Viviana Isabel Moya González (UIDE):** docente Facultad de Ciencias Técnicas UIDE (`@uide.edu.ec`; variantes indexadas en publicaciones: `vmoyago@uide.edu.ec` / `vmoya@uide.edu.ec` — confirmar en el PDF oficial del artículo).<br>• **Andrea Estefanía Pilco Ati (UIDE):** docente Facultad de Ciencias Técnicas UIDE (`@uide.edu.ec`; variantes indexadas: `anpilcoat@uide.edu.ec` / `apilco@uide.edu.ec` — confirmar en el PDF oficial). | `Confirmado` (UNAB e instituciones UIDE) / `Evidencia pendiente` *(confirmar buzón exacto UIDE en PDF)* |
| **Compatibilidad con MediaPipe y contrato `v2`** | **Alta técnicamente** (imágenes RGB en luz natural de 1 mano compatibles con `HandLandmarker 1.4.0` y ranura unimanual de `v2`), pero **insuficiente en vocabulario** (solo 5 vocales frente al objetivo de 10–15 señas). | `Confirmado` *(cobertura)* / `Hipótesis` *(calidad de imagen)* |
| **Limitación crítica de usar 1 sola persona** | Si las 500 imágenes pertenecen a **una sola persona** (o carecen de IDs de múltiples firmantes), **no permiten evaluación independiente por participante (`RN16`)**: dividirlas aleatoriamente produce fuga de datos severa (memorización de mano, piel, fondo e iluminación de un único sujeto). En el mejor escenario solo podrían complementar `train` para las 5 vocales si cuentan con licencia, consentimiento y validación `ESP01`, nunca para `test`. | `Confirmado` *(regla metodológica `RN16`)* |

---

## 4. Investigación del Dataset EPN 2026

- **Fuente consultada:** `https://bibdigital.epn.edu.ec/handle/15000/27839` (Repositorio Digital Institucional EPN).
- **Título:** *Aplicaciones de la Inteligencia Artificial a la lengua de señas: estructuración de un Dataset de lengua de señas ecuatoriana mediante etiquetado, preprocesamiento y aumento de datos*.

| Criterio | Hallazgo documentado | Nivel de evidencia |
| :--- | :--- | :---: |
| **Autora y director** | **Autora:** Jhuliet Abigail Conza Chancosa · **Director:** Xavier Alexander Calderón Hinojosa (EPN; también coautor del corpus Zenodo). | `Confirmado` |
| **Origen de los datos** | Videos del proyecto de investigación **`PIEX-CEDIA-24-27`** (mismo programa CEDIA vinculado al corpus Zenodo LSEC). | `Confirmado` |
| **Disponibilidad del dataset y repositorios asociados** | Ficha institucional publicada en Bibdigital EPN; **no se localizó un repositorio público independiente** de descarga directa del dataset procesado o de keypoints. | `Confirmado` *(ausencia pública)* / `Evidencia pendiente` |
| **Clases, formato de keypoints, modelo de extracción e IDs de participantes** | El resumen declara extracción esquelética con **MediaPipe** (puntos clave de **manos y cuerpo**, típico de `MediaPipe Holistic`/Pose+Hands), almacenamiento en arreglos numéricos (`npy`/`csv`) y **aumento de datos** (*data augmentation*). El listado exacto de clases, versión exacta de MediaPipe, licencia del dataset procesado y preservación de IDs de firmantes no constan en los metadatos abiertos. | `Declarado por autores` / `Evidencia pendiente` |
| **Reutilización y compatibilidad con `signa_lsec_features_v2` (`132 float32`)** | **NO compatible directamente con keypoints ya procesados:**<br>1. Puntos de cuerpo/Holistic o normalizaciones distintas **no equivalen** a nuestro contrato `v2` (`HandLandmarker 1.4.0`, corrección isotrópica `y * H/W`, escala rígida de palma `0→9` y `5→17`, ranuras `Left/Right` con `handednessScore ≥ 0.5` y distancia intermanual X–Y).<br>2. Los datos con **aumento sintético preaplicado** conllevan alto riesgo de fuga si se mezclan entre particiones.<br>3. Solo serían reutilizables los **videos originales no aumentados** (con licencia, consentimiento e ID de firmante), reprocesándolos desde cero con nuestro extractor `v2`. | `Confirmado` *(incompatibilidad estructural de pipelines)* |
| **Contactos académicos públicos verificables** | • **Xavier Alexander Calderón Hinojosa (EPN):** `xavier.calderon@epn.edu.ec` (`Confirmado`).<br>• **Jhuliet Abigail Conza Chancosa (EPN):** correo personal/institucional no publicado abiertamente en metadatos indexados (`Evidencia pendiente`; canalizar vía director).<br>• **Coautores del consorcio Zenodo/`PIEX-CEDIA-24-27`:** Andrés Xavier Rubio Proaño (`arubio5@indoamerica.edu.ec`, ORCID `0000-0003-1270-9140`) y Christian Raúl Salamea Palacios (`csalamea@ups.edu.ec`, ORCID `0000-0002-5243-5714`) (`Confirmado`). | `Confirmado` *(docentes)* / `Evidencia pendiente` *(autora)* |

---

## 5. Búsqueda Complementaria en Plataformas Abiertas (Español e Inglés)

Se ejecutaron búsquedas sistemáticas en **Kaggle**, **Roboflow Universe**, **GitHub**, **Hugging Face Datasets**, **Zenodo**, **Mendeley Data**, **Google Dataset Search** y **repositorios universitarios ecuatorianos** (`EPN`, `UPS`, `ESPE`, `PUCE`, `UCACUE`, `UIDE`, `UTPL`):

| Plataforma / Fuente | Enlace original verificado | Contenido y licencia declarada | Auditoría crítica (autenticidad LSEC, LOPDP, `RN16`) | Veredicto |
| :--- | :--- | :--- | :--- | :---: |
| **GitHub – `andresrubiop/ecsl-sign-recognition`** | `https://github.com/andresrubiop/ecsl-sign-recognition` | Código reproducible oficial del subconjunto `pfrutas` (16 frutas del corpus Zenodo), MediaPipe + BiLSTM/ST-GCN + *Nested LOSO*. Sin videos ni pesos. | Confirma separación por firmante en la línea Zenodo y naturaleza **dinámica** de las señas léxicas de frutas. | **Referencia técnica verificada** *(no contiene dataset)* |
| **GitHub – `dievalhu/LSEC_Ecuadorian_Sign_Language`** | `https://github.com/dievalhu/LSEC_Ecuadorian_Sign_Language` | Componentes de software y configuración de temporizadores de deletreo/palabras LSEC. | No constituye un dataset entrenable de imágenes ni landmarks. | **Descartado** *(no es dataset)* |
| **Roboflow Universe – `ecuadorian-sign-language`** | `https://universe.roboflow.com/ecuadorian-sign-language/ecuadorian-sign-language` | Dataset comunitario de detección de objetos etiquetado como *Ecuadorian Sign Language* (variantes reportadas desde ~618 hasta miles de imágenes con aumentaciones). | **Sin respaldo académico ni validación `ESP01`**, sin evidencia de autenticidad LSEC frente a ASL, sin trazabilidad de consentimiento LOPDP, sin IDs de participantes (`RN16`) y con riesgo de duplicados por aumentación de Roboflow. | **No apto / Descartado salvo auditoría externa** |
| **Roboflow Universe – `sign-languaje/lenguaje-de-senas`** | `https://universe.roboflow.com/sign-languaje/lenguaje-de-senas` | Dataset comunitario de detección de manos con clases tipo `A, B, C, D, E...`, licencia `CC BY 4.0`. | Etiquetado genérico en español **NO acredita LSEC** (prohibido asumir LSEC solo por idioma español), sin consentimientos LOPDP ni IDs de participantes (`RN16`). | **Descartado (`RN01` / `RN16`)** |
| **Kaggle** | `https://www.kaggle.com` | **0 datasets LSEC verificados.** Los populares (`Sign Language MNIST`, `ASL Alphabet`) son ASL. | Incompatibles con LSEC (`RN01`). | **Sin candidatos LSEC** |
| **Hugging Face Datasets** | `https://huggingface.co/datasets` | **0 datasets LSEC verificados.** | — | **Sin candidatos LSEC** |
| **Mendeley Data** | `https://data.mendeley.com` | **0 datasets LSEC verificados** (solo hallazgos en LSM mexicana y ASL). | Incompatibles con LSEC (`RN01`). | **Sin candidatos LSEC** |
| **Repositorios universitarios ecuatorianos (ESPE, PUCE, UCACUE, UPS, UTPL)** | `repositorio.espe.edu.ec`, `repositorio.puce.edu.ec`, `dspace.ups.edu.ec`, `bibdigital.epn.edu.ec` | Tesis y artículos sobre LSEC (p. ej., *IEEE Access* 2026 UCACUE `10.1109/ACCESS.2026.3739101`, *SeñaPUCE*, alfabetos/números ESPE/UTPL), sin datasets abiertos redistribuibles con licencia ML verificada. | Útiles como referencia bibliográfica y metodológica; no disponibles como descarga abierta. | **Sin descarga abierta verificada** |

---

## 6. Flexibilidad del Vocabulario y Compatibilidad con `signa_lsec_features_v2`

- El conjunto preliminar de **14 señas estáticas** (vocales `A, E, I, O, U`; consonantes `B, C, D, L, V`; numerales `1, 3, 4, 5` en [25_vocabulario_lsec_y_auditoria_datasets.md](25_vocabulario_lsec_y_auditoria_datasets.md)) **continúa siendo provisional**.
- **Regla de flexibilidad aprobable:** Si la inspección autorizada de `lsec_metadata_1.0.0.zip` (Zenodo) o una cesión académica formal del consorcio `PIEX-CEDIA-24-27` confirmase la existencia de **10 a 15 señas léxicas estáticas auténticas de LSEC**, el vocabulario del prototipo puede **adaptarse** a esas clases **sin modificar `signa_lsec_features_v2` (`132 float32`)**, siempre que cumplan estrictamente:
  1. Autenticidad LSEC validada por `ESP01` (`G31-05`).
  2. Naturaleza **estática aislada** (representables mediante una única pose manual sin trayectoria obligatoria).
  3. Independencia esencial de rostro, expresiones faciales y ubicación respecto al torso.
  4. Compatibilidad geométrica directa con las `132` características (1 o 2 manos en espacio neutro; el bloque intermanual `[128..131]` soporta nativamente señas estáticas bimanuales).
  5. Identificadores seudonimizados de múltiples participantes que permitan partición `train/val/test` sin fuga (`RN16`).

---

## 7. Matriz Comparativa Actualizada de Estrategias (Planes A, B y C)

| Criterio | Plan A – Reutilización exclusiva de datasets existentes (Zenodo / solicitudes académicas) | Plan B – Recopilación propia autorizada de landmarks (`MediaPipe 1.4.0` + `v2`) | Plan C – Estrategia híbrida (`ADR-006`: núcleo propio + apoyo externo verificado) |
| :--- | :--- | :--- | :--- |
| **Esfuerzo de obtención** | **Bajo–Medio** para inspeccionar `lsec_metadata_1.0.0.zip` (`83,6 KB`), pero **incierto** si depende de respuestas de autores (LACCEI/EPN) o descarga de `12,9 GB` de video. | **Medio y predecible** (coordinar 6–15 voluntarios adultos `PAR01` y 2 sesiones por persona bajo calendario propio). | **Medio–Alto** (combina gestión de permisos/descarga externa + coordinación de sesiones propias). |
| **Esfuerzo de procesamiento** | **Alto** (decodificar videos MP4, filtrar fotogramas estáticos sin sesgo temporal, reprocesar con `HandLandmarker 1.4.0` y limpiar clases dinámicas). | **Bajo** (captura directa de landmarks ya alineados con `HandLandmarker 1.4.0` y contrato `v2` de `132 float32`). | **Medio–Alto** (armonizar resolución, iluminación, etiquetas y dominios entre dos fuentes distintas). |
| **Cobertura lingüística (10–15 señas estáticas LSEC)** | **Incierta / probablemente baja** (`Evidencia pendiente` en `lsec_metadata_1.0.0.zip`; LACCEI solo cubre 5 vocales; Zenodo es principalmente léxico/oracional dinámico). | **100 % controlada** sobre el vocabulario exacto validado por `ESP01` (10–14 señas estáticas). | **Alta** (garantizada por el bloque propio, con eventual enriquecimiento de vocales o señas estáticas verificadas). |
| **Calidad técnica** | **Variable** (videos diseñados para reconocimiento temporal de cuerpo completo; posible baja resolución de mano en plano abierto). | **Alta y homogénea** (encuadre optimizado para mano(s), control inmediato de `DEGENERATE_SCALE` y `DUPLICATE_HANDEDNESS`). | **Media–Alta** (requiere auditoría estricta de calidad sobre el bloque externo). |
| **Diversidad de participantes** | **Potencialmente buena en Zenodo** (múltiples firmantes nativos declarados, pendiente comprobar conteo); **crítica en LACCEI** si fuera 1 persona. | **Controlada** (mínimo viable 6–8 adultos; recomendado 12–15 adultos con 2–3 sesiones). | **Muy buena** si ambos orígenes aportan firmantes distintos y trazables. |
| **Riesgos legales (LOPDP y licencias)** | **Medio–Alto** (verificar `LICENSE` interno de Zenodo y derechos de imagen de videos con rostros; acuerdos escritos para LACCEI/EPN). | **Controlables internamente** (consentimientos informados propios, solo landmarks sin rostros/video `RN08`, previa aprobación `G31-06`/`G31-07`). | **Medio–Alto** (suma exigencias legales de ambos orígenes). |
| **Evaluación independiente sin fuga (`RN16`)** | **Condicionada** a confirmar `signer_id` por archivo y ausencia de aumentación previa. | **100 % garantizada** (`PART-XXXX` y bloque `test` hold-out sellado). | **Garantizada** solo si toda fuente externa sin ID verificable queda prohibida en `val`/`test`. |
| **Viabilidad académica (plazo universitario)** | **Baja como única vía** hasta confirmar que existan ≥ 10 clases estáticas en Zenodo. | **Alta** (autónoma, reproducible y libre de bloqueos de terceros). | **Media–Alta** si el complemento externo aporta valor real sin retrasar la entrega. |

### Estrategia recomendada (pendiente de aprobación humana)
1. **Antes de cerrar definitivamente entre Plan B y Plan C (paso verificatorio de bajo costo):**
   - Solicitar autorización al propietario para **inspeccionar únicamente `lsec_metadata_1.0.0.zip` (`83,6 KB`)** de Zenodo `21627229` (sin descargar videos ni abrir Compuerta 3.1), para confirmar de forma concluyente si existen 10–15 clases estáticas útiles y `signer_id` verificables.
   - Paralelamente (opcional, a criterio del propietario), enviar los borradores de consulta académica al consorcio Zenodo/EPN y al equipo UIDE/UNAB (LACCEI 2025).
2. **Decisión de contingencia más probable y segura:** Si la inspección de `lsec_metadata_1.0.0.zip` confirma que las clases léxicas de Zenodo son mayoritariamente dinámicas (hipótesis principal), **adoptar definitivamente el Plan B (recopilación propia autorizada de landmarks)** como núcleo del prototipo universitario — o **Plan C** únicamente si una fuente externa aporta clases estáticas verificadas, legales y con IDs de firmantes sin retrasar el cronograma.

---

## 8. Borradores de Solicitudes de Acceso Académico (NO ENVIADOS)

> **Nota:** Estos borradores son plantillas listas para revisión y eventual envío manual por parte del propietario. No se inventaron nombres del estudiante, universidad ni tutor, y **no se envió ningún mensaje automáticamente**.

### 8.1 Correo A – Consorcio *AI-Ready Ecuadorian Sign Language Corpus* (Zenodo / EPN / `PIEX-CEDIA-24-27`)
- **Destinatarios sugeridos (contactos públicos confirmados):** `arubio5@indoamerica.edu.ec` (Andrés Rubio Proaño), `xavier.calderon@epn.edu.ec` (Xavier Calderón Hinojosa), `csalamea@ups.edu.ec` (Christian Salamea Palacios).
- **Asunto:** Consulta académica sobre subconjuntos estáticos y metadatos del *AI-Ready Ecuadorian Sign Language Corpus* (LSEC) – Proyecto Signa AI

> Estimados investigadores:
>
> Reciban un cordial saludo. Mi nombre es **[Nombre del estudiante]**, estudiante de **[Carrera / Facultad]** en **[Nombre de la universidad]**, y desarrollo bajo la tutoría de **[Nombre del tutor/a]** un proyecto académico universitario denominado **Signa AI**, orientado a construir un prototipo funcional de reconocimiento local de **señas estáticas aisladas de la Lengua de Señas Ecuatoriana (LSEC)** mediante visión artificial (MediaPipe Hand Landmarker) y aprendizaje automático, con fines estrictamente académicos y sin ánimo de lucro.
>
> Hemos revisado su publicación *An AI-Ready Ecuadorian Sign Language Corpus* (Zenodo DOI `10.5281/zenodo.21627229` / `21001360`, licencia `CC BY 4.0`) y el trabajo de titulación asociado en EPN (`handle/15000/27839`, proyecto `PIEX-CEDIA-24-27`). Antes de descargar archivos voluminosos o diseñar una recolección propia, desearíamos consultar respetuosamente:
> 1. Si el subconjunto `lsec_lexical_level` o el corpus procesado en EPN incluye **señas estáticas aisladas** (p. ej., dactilología, numerales o señas léxicas estáticas en espacio neutro sin movimiento obligatorio) que puedan representarse desde puntos anatómicos de manos.
> 2. Si los manifiestos de `lsec_metadata_1.0.0.zip` incluyen **identificadores seudonimizados de participantes** por archivo para asegurar particiones entrenamiento/prueba estrictamente independientes por firmante.
> 3. Si existen condiciones adicionales de uso, atribución o restricciones derivadas del consentimiento informado de los firmantes para entrenar un modelo académico local.
>
> Nos comprometemos a respetar estrictamente la licencia, dar la atribución académica correspondiente y cumplir cualquier restricción ética o institucional que nos indiquen.
>
> Agradeciendo de antemano su tiempo y valioso aporte a la comunidad LSEC, quedo atento/a a su respuesta.
>
> Atentamente,  
> **[Nombre del estudiante]**  
> **[Carrera / Universidad]**  
> **[Correo institucional del estudiante]**

---

### 8.2 Correo B – Autores del Dataset de Vocales LSEC (`LACCEI 2025`, `10.18687/LACCEI2025.1.1.629`)
- **Destinatarios sugeridos:** `juan.vasconez@unab.cl` (Juan Pablo Vásconez, confirmado) y direcciones institucionales UIDE de Viviana Moya y Andrea Pilco *(confirmar buzón exacto `@uide.edu.ec` en el PDF oficial del artículo antes de enviar)*.
- **Asunto:** Solicitud de información y eventual acceso académico al dataset de vocales LSEC (LACCEI 2025) – Proyecto Signa AI

> Estimados autores:
>
> Reciban un cordial saludo. Mi nombre es **[Nombre del estudiante]**, estudiante de **[Carrera / Facultad]** en **[Nombre de la universidad]**, bajo la tutoría de **[Nombre del tutor/a]**. Actualmente desarrollo el proyecto académico **Signa AI**, un prototipo universitario sin fines comerciales para el reconocimiento local de **señas estáticas aisladas de la Lengua de Señas Ecuatoriana (LSEC)** utilizando MediaPipe y aprendizaje automático.
>
> Hemos leído con gran interés su artículo *Machine Learning Techniques for Sign Language Recognition* (LACCEI 2025, DOI `10.18687/LACCEI2025.1.1.629`), donde describen un conjunto de 500 imágenes RGB de las cinco vocales de LSEC (`A, E, I, O, U`). Quisiéramos consultar respetuosamente:
> 1. Si el conjunto de imágenes (o los puntos anatómicos extraídos con MediaPipe) puede compartirse con fines estrictamente académicos y bajo qué licencia o condiciones de uso.
> 2. Cuántos participantes distintos aportaron las muestras y si cuentan con **identificadores seudonimizados de participante** por imagen, con el fin de evitar fuga de datos al diseñar nuestras particiones experimentales.
>
> En caso de ser posible su reutilización, garantizamos la citación completa de su publicación y el respeto absoluto a las restricciones de privacidad y uso que establezcan.
>
> Agradeciendo de antemano su amable atención, quedo a su disposición.
>
> Atentamente,  
> **[Nombre del estudiante]**  
> **[Carrera / Universidad]**  
> **[Correo institucional del estudiante]**

---

### 8.3 Correo C – Consulta específica sobre tesis EPN 2026 (`handle/15000/27839`)
*(Nota: puede integrarse dentro del Correo A dirigido a `xavier.calderon@epn.edu.ec` para evitar duplicar comunicaciones al mismo investigador).*
- **Destinatario sugerido:** `xavier.calderon@epn.edu.ec` (Xavier Alexander Calderón Hinojosa – Director de tesis EPN).
- **Asunto:** Consulta académica sobre disponibilidad de datos originales y licencia del trabajo EPN `handle/15000/27839` (LSEC)

> Estimado Ing./Dr. Calderón Hinojosa:
>
> Reciba un cordial saludo. Mi nombre es **[Nombre del estudiante]**, estudiante de **[Carrera / Facultad]** en **[Nombre de la universidad]**, bajo la tutoría de **[Nombre del tutor/a]**. Desarrollo el proyecto universitario **Signa AI** para el reconocimiento académico local de señas estáticas de la Lengua de Señas Ecuatoriana (LSEC) mediante MediaPipe Hand Landmarker.
>
> Al revisar el trabajo de integración curricular *Aplicaciones de la Inteligencia Artificial a la lengua de señas: estructuración de un Dataset de lengua de señas ecuatoriana mediante etiquetado, preprocesamiento y aumento de datos* (autora: Jhuliet Abigail Conza Chancosa, `bibdigital.epn.edu.ec/handle/15000/27839`), quisiéramos consultar si los **videos/imágenes originales no aumentados** (con identificadores seudonimizados de firmantes) o un listado de clases estáticas están disponibles bajo la licencia `CC BY 4.0` del corpus Zenodo (`PIEX-CEDIA-24-27`), a fin de evaluar su reprocesamiento compatible con nuestro esquema de puntos anatómicos de manos y respetar íntegramente las condiciones de atribución y privacidad.
>
> Agradeciendo su orientación y tiempo, me despido cordialmente.
>
> Atentamente,  
> **[Nombre del estudiante]**  
> **[Carrera / Universidad]**  
> **[Correo institucional del estudiante]**

---

## 9. Autorizaciones Humanas Pendientes y Estado de Compuerta 3.1

La **Compuerta Temprana 3.1** permanece **BLOQUEADA** (`G31-01`–`G31-07`). No se han descargado archivos ni abierto permisos de captura. Las decisiones humanas pendientes son:
1. **Decisión inmediata sobre Zenodo:** autorizar (o descartar) la descarga e inspección **exclusiva** de `lsec_metadata_1.0.0.zip` (`83,6 KB`) para verificar clases, `signer_id` y licencia interna antes de fijar la estrategia final.
2. **Envío manual opcional de correos académicos** (Sección 8) por parte del propietario/tutor.
3. **Aprobación definitiva de estrategia de datos** (Plan B vs. Plan C) una vez evaluada la evidencia de Zenodo/correos.
4. **Cierre de controles bloqueantes de Compuerta 3.1:** validación lingüística del vocabulario final por `ESP01` (`G31-05`), revisión jurídica/institucional LOPDP (`G31-06`) y designación del Responsable del Tratamiento (`G31-07`).
