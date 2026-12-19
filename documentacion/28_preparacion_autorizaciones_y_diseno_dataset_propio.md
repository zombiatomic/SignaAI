# 28. Adopción Técnica del Plan B, Preparación de Autorizaciones y Diseño del Dataset Propio

**Proyecto:** Signa AI – *Conectando personas, eliminando barreras.*  
**Título académico oficial:** *Desarrollo de una aplicación inteligente para el reconocimiento de señas estáticas de la Lengua de Señas Ecuatoriana (LSEC) mediante visión artificial y aprendizaje automático.*  
**Naturaleza:** Prototipo funcional académico universitario  
**Línea base:** Commit `8ad2e99` *(Fase 2 aprobada funcionalmente en `1cbcb4a` / `0a2eb6f`; contrato activo `signa_lsec_features_v2`, `132 float32`)*  
**Alcance:** Adopción técnica del Plan B y preparación documental de autorizaciones, protocolo, diseño de captura y formato de dataset *(sin descargas, sin capturas reales, sin reclutamiento, sin cambios de código, contrato `v2` ni Supabase; **Compuerta Temprana 3.1 BLOQUEADA**)*.

---

## 1. Aprobación de Entregas Anteriores y Preservación de Línea Base

Quedan aprobadas documentalmente las entregas:
- **PROMPT 10** (`fba7801` + complemento físico `0a2eb6f`): cierre funcional de Fase 2, vocabulario candidato y auditoría inicial de datasets ([25_vocabulario_lsec_y_auditoria_datasets.md](25_vocabulario_lsec_y_auditoria_datasets.md)).
- **PROMPT 10.1** (`46890e3`): investigación complementaria de Sign Language MNIST, Zenodo, LACCEI 2025, EPN 2026 y plataformas abiertas ([26_investigacion_complementaria_datasets_lsec.md](26_investigacion_complementaria_datasets_lsec.md)).
- **PROMPT 10.2** (`8ad2e99`): inspección controlada y segura de `lsec_metadata_1.0.0.zip` (`83.608` B, MD5 confirmado, temporal eliminado) ([27_inspeccion_metadatos_corpus_lsec_zenodo.md](27_inspeccion_metadatos_corpus_lsec_zenodo.md)).

Se preservan íntegramente el cierre funcional de la **Fase 2** (`6/6` comprobaciones físicas, `369/384` vectores válidos [`96,09 %`], `15` rechazados [`3,91 %`], motivo frecuente `DUPLICATE_HANDEDNESS`, `65/65` Vitest, `7/7` Playwright dual, `0` vulnerabilidades) y el contrato activo **`signa_lsec_features_v2` (`132 float32`)**.

---

## 2. Decisión Técnica: Adopción del Plan B (Recopilación Propia Autorizada)

El propietario aprueba el **Plan B (recopilación propia autorizada)** como **estrategia técnica principal** del prototipo universitario. *Esta decisión técnica no sustituye las autorizaciones lingüísticas (`ESP01`), jurídicas/institucionales (`LOPDP`), éticas ni del Responsable del Tratamiento que continúan pendientes.*

### Justificación basada en evidencia verificada
- **Sign Language MNIST (Kaggle):** representa **ASL**, no LSEC (`RN01`), y sus recortes `28×28` en escala de grises son incompatibles con MediaPipe `HandLandmarker`.
- **AI-Ready Ecuadorian Sign Language Corpus (Zenodo `21627229`):** la inspección directa de `lsec_metadata_1.0.0.zip` confirmó que `lexical_level` tiene `617` clases y `1.142` videos aislados, pero **solo representa `2` participantes totales**, el **`100 %` de las muestras léxicas carece de `signer_id` conocido**, **`308` clases tienen un único video** y **la clase más numerosa contiene solo `8` videos**, impidiendo una evaluación independiente por firmante (`RN16`). **No se descargarán los archivos de video de Zenodo.**
- **Restantes fuentes (LACCEI 2025, EPN 2026, Roboflow comunitario, CONADIS/FENASEC):** limitaciones de acceso privado, cobertura (5 vocales), keypoints incompatibles/aumentados o ausencia de autenticidad LSEC y trazabilidad de participantes.
- **Conservación de fuentes y alcance del Plan C:** todas las fuentes investigadas se conservan como **referencias académicas**; se detienen búsquedas generales de datasets salvo aparición de una fuente claramente relevante; el **Plan C (híbrido)** queda únicamente como **ampliación futura condicionada** a evidencias, licencias y trazabilidad suficiente para evitar contaminación entre entrenamiento y prueba.

---

## 3. Identidad del Dataset Propio y Separación de Versiones

- **Nombre provisional:** **Signa AI LSEC Dataset v1**
- **Identificador técnico propuesto:** `signa_lsec_dataset_v1`
- **Separación estricta de versiones:**
  - Dataset: `signa_lsec_dataset_v1` *(actualmente **no existe como conjunto de muestras reales** ni está publicado o disponible públicamente)*.
  - Contrato de características: `signa_lsec_features_v2` (`132 float32`).
  - Modelo futuro (Fase 4–5): `signa_lsec_model_v1.x.y`.

---

## 4. Vocabulario Preliminar, Núcleo Inicial y Pares de Confusión

El alcance es estrictamente **reconocimiento de configuraciones estáticas aisladas de LSEC en espacio neutro**, no traducción integral de LSEC ni sustitución de intérpretes (`RN21`). No se inventan configuraciones manuales ni se usan referencias ASL o LSE como sustituto (`RN01`).

- **14 clases candidatas mantenidas:** vocales `A, E, I, O, U`; consonantes `B, C, D, L, V`; numerales `1, 3, 4, 5` (toda selección definitiva depende exclusivamente de **`ESP01`**).
- **Núcleo inicial orientativo de 10 clases propuesto para dictamen de `ESP01`:** **`A, E, I, O, U, B, C, L, 3, 5`**.
  - *Criterio geométrico preventivo:* prioriza las 5 vocales y 5 señas con menor riesgo de solapamiento inicial, dejando para revisión prioritaria con `ESP01` los **4 pares de confusión geométrica** identificados:
    1. **`U / V`:** diferencia sutil por separación entre dedos índice y medio.
    2. **`B / 4`:** diferencia por unión frente a separación de los 4 dedos extendidos y posición del pulgar.
    3. **`D / 1`:** similitud en dedo índice extendido y variación en la posición de los dedos restantes/pulgar.
    4. **`C / O`:** diferencia gradual en apertura entre punta del pulgar y dedos curvados.
  - Si `ESP01` confirma que cualquiera de los 4 pares es inequívocamente distinguible en LSEC, puede ampliar el núcleo a 12–14 clases o sustituir clases conflictivas.

---

## 5. Dimensionamiento del Dataset y Estrategia Anti-Fuga

### 5.1 Escenarios de dimensionamiento *(no garantizan precisión ni generalización previa)*

| Escenario | Clases validadas | Participantes adultos (`PAR01`) | Sesiones / participante | Repeticiones independientes / clase / sesión | Total muestras válidas | División orientativa por participante | Ejemplos negativos / `OOD` |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| **Mínimo exploratorio** | `10` | **`6`** | `2` | `6` | **`720`** | **Desarrollo:** `4` participantes (`480` muestras) · **Prueba independiente (`test`):** `2` participantes (`240` muestras) | Separados por participante: **`OOD-Val`** (desde los `4` de desarrollo, p. ej. `~120`) y **`OOD-Test`** (desde los `2` de prueba, p. ej. `~60`) |
| **Ampliado (si hay disponibilidad)** | `10 – 14` | **`12 – 15`** | `2 – 3` | `6 – 8` | **`1.440 – 5.040`** | **Desarrollo:** `8 – 10` participantes · **Prueba independiente (`test`):** `4 – 5` participantes | **`OOD-Val`** (`~200–300`) y **`OOD-Test`** (`~100–200`), estrictamente disjuntos por firmante |

### 5.2 Estrategia anti-fuga y limitaciones estadísticas explícitas
1. **Separación por participante antes de entrenar:** asignar cada `PART-XXXX` a `development` o `test_holdout` **antes** de cualquier exploración de modelos o ajuste de umbrales; mantener juntas todas las sesiones, repeticiones y posibles derivados de una misma persona.
2. **Conjunto `test_holdout` sellado:** prohibido usar los `2` participantes de prueba (`240` muestras + `OOD-Test`) para seleccionar algoritmos, hiperparámetros ni umbrales de rechazo ($\tau_{conf}$, $\tau_{margen}$, $\tau_{entropia}$). Se evalúa **una única vez** al final.
3. **Validación cruzada agrupada en desarrollo:**
   - En el **escenario mínimo exploratorio (`4` participantes en desarrollo)** con todas las clases balanceadas por participante, utilizar **`GroupKFold(n_splits=4)`** (equivalente a *Leave-One-Participant-Out* dentro de desarrollo) o **`StratifiedGroupKFold(n_splits=4)`** si hubiera ligeros desbalances de clase.
   - En el **escenario ampliado (`8–10` participantes en desarrollo)**, utilizar **`StratifiedGroupKFold(n_splits=5)`**.
4. **Limitaciones estadísticas del escenario mínimo (`6` participantes):** evaluar en solo `2` participantes no vistos produce intervalos de confianza amplios y alta varianza entre sujetos; el escenario mínimo demuestra honestamente la viabilidad metodológica y el flujo técnico reproducible, pero **no** permite afirmar generalización poblacional amplia (deberá declararse expresamente en el informe experimental de Fase 4 y Fase 8).

---

## 6. Índice del Paquete Documental Imprimible y Operativo (`documentacion/fase_3_dataset/`)

Reutilizando la base normativa de [11_seguridad_privacidad.md](11_seguridad_privacidad.md) y simplificándola para el alcance universitario sin duplicaciones innecesarias, se prepararon los **8 documentos independientes**:

| N.° | Entregable | Ruta | Estado |
| :---: | :--- | :--- | :---: |
| **1** | Ficha imprimible de validación lingüística (`ESP01`) | [01_ficha_validacion_linguistica_esp01.md](fase_3_dataset/01_ficha_validacion_linguistica_esp01.md) | Borrador imprimible — Pendiente `ESP01` |
| **2** | Hoja informativa para participantes adultos (`PAR01`) | [02_hoja_informativa_participantes.md](fase_3_dataset/02_hoja_informativa_participantes.md) | Borrador — Pendiente revisión institucional |
| **3** | Borrador de consentimiento informado de investigación | [03_borrador_consentimiento_informado.md](fase_3_dataset/03_borrador_consentimiento_informado.md) | Borrador — Pendiente revisión jurídica/institucional |
| **4** | Ficha de revisión y aprobación del tutor / responsable | [04_ficha_aprobacion_tutor.md](fase_3_dataset/04_ficha_aprobacion_tutor.md) | Borrador imprimible — Pendiente firma |
| **5** | Protocolo reproducible de captura de 10 pasos + política diestros/zurdos | [05_protocolo_captura_lsec.md](fase_3_dataset/05_protocolo_captura_lsec.md) | Diseño operativo — No ejecutar aún |
| **6** | Diseño técnico de la herramienta interna de captura + verificación de etiquetas | [06_diseno_tecnico_herramienta_captura.md](fase_3_dataset/06_diseno_tecnico_herramienta_captura.md) | Solo diseño — No implementada |
| **7** | Formato técnico del dataset (`CSV` + manifiesto `JSON` + `SHA-256`) | [07_formato_dataset_signa_lsec_v1.md](fase_3_dataset/07_formato_dataset_signa_lsec_v1.md) | Especificación preliminar — Sin datos reales |
| **8** | Matriz actualizada de autorizaciones (`G31-01` – `G31-07`) | [08_matriz_autorizaciones_compuerta_3_1.md](fase_3_dataset/08_matriz_autorizaciones_compuerta_3_1.md) | Compuerta 3.1 **BLOQUEADA** |

---

## 7. Resumen de la Compuerta Temprana 3.1 (`BLOQUEADA`)

El detalle completo por categoría de aplicabilidad reside en [08_matriz_autorizaciones_compuerta_3_1.md](fase_3_dataset/08_matriz_autorizaciones_compuerta_3_1.md):
- **`G31-01` a `G31-04`:** **Documentados con evidencia concluyente** sobre Zenodo y otras fuentes públicas, pero **no marcados automáticamente como cumplidos** por la selección del Plan B; requieren ratificación humana formal de cierre/descarte de datos externos y aprobación del protocolo `PART-XXXX`.
- **`G31-05` (`ESP01`), `G31-06` (revisión jurídica/institucional LOPDP) y `G31-07` (Responsable del Tratamiento):** permanecen **BLOQUEADOS** hasta contar con las actas, aprobaciones institucionales y designaciones reales correspondientes.
