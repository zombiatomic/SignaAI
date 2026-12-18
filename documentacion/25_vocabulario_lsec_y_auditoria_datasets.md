# 25. Cierre Funcional de Fase 2, Vocabulario LSEC Candidato, Auditoría de Datasets y Compuerta Temprana 3.1

**Proyecto:** Signa AI – *Conectando personas, eliminando barreras.*  
**Título académico oficial:** *Desarrollo de una aplicación inteligente para el reconocimiento de señas estáticas de la Lengua de Señas Ecuatoriana (LSEC) mediante visión artificial y aprendizaje automático.*  
**Naturaleza:** Prototipo funcional académico universitario  
**Línea base técnica:** Commit `1cbcb4a`  
**Alcance:** Cierre documental de la Fase 2 y preparación documental de la Fase 3 *(sin descargas de datasets, sin capturas reales, sin entrenamiento y sin cambios de código ni de Supabase)*.

---

## 1. Cierre Funcional Definitivo de la Fase 2 (Visión Artificial Local)

Con base en la verificación técnica automatizada y la comprobación física final ejecutada por el propietario, quedan **funcionalmente aprobadas dentro del alcance académico** las entregas:
- **Entrega 1.3 reducida:** privacidad y permisos mínimos (`dc26b28`).
- **Entrega 2.1:** controlador de cámara local (`dc26b28`).
- **Entrega 2.2:** detección local de manos mediante MediaPipe `HandLandmarker` (`cfb486d`, `0fad2ed`, `221c564`).
- **Entrega 2.3 + PROMPT 09.1 + PROMPT 09.2:** extracción y normalización determinista, estabilidad visual y contrato activo **`signa_lsec_features_v2`** de **`132 float32`** (`53b6afa`, `221aca9`, `8c6b6cc`, `1cbcb4a`).

### Validación física definitiva registrada (PROMPT 09.2 + Complemento al PROMPT 10)
- **Resultado:** **6/6 comprobaciones físicas aprobadas** (contrato activo `signa_lsec_features_v2` con dimensión `132 float32` visible, extracción válida con una mano, dimensión estable con dos manos con **parpadeo de dimensión solucionado** y **estabilidad visual aprobada**, transición limpia al retirar manos, pausa/reanudación correctas y limpieza total al detener la cámara).
- **Observaciones cuantitativas de la comprobación física:** `369` vectores válidos y `15` vectores rechazados sobre un total de `384` vectores contabilizados (**tasa de extracción válida observada: `96,09 %`**; **tasa de rechazo observada: `3,91 %`**; **motivo frecuente de rechazo: `DUPLICATE_HANDEDNESS`**).
  - *Nota de rigor científico:* Estas cifras corresponden exclusivamente a **observaciones de una comprobación física** y **no constituyen un benchmark estadístico ni precisión de reconocimiento de señas**. Asimismo, **no se asume** que los `15` rechazos correspondan exclusivamente a `DUPLICATE_HANDEDNESS`. No se modificaron los umbrales de lateralidad, el extractor, el contrato `v2` ni el estabilizador visual.
- **Línea base técnica certificada (`1cbcb4a`):** `65/65` pruebas unitarias/estáticas Vitest, `7/7` pruebas Playwright con Supabase, `7/7` pruebas Playwright sin Supabase, `0` vulnerabilidades en `npm audit` y `npm audit --omit=dev`, contrato activo `signa_lsec_features_v2` (`132 float32`).
- **Pendientes explícitos heredados a Fases 3 y 4:** adecuación lingüística del contrato `v2` con el vocabulario LSEC aprobado por `ESP01` y verificación de paridad numérica con el futuro extractor espejo en Python ($\le 10^{-5}$).

---

## 2. Metodología de Búsqueda y Fuentes Consultadas (Solo Metadatos y Documentación)

Se realizó una búsqueda documental estructurada en línea (**sin descargar archivos de muestras**) sobre:
- **Zenodo:** registros de corpus abiertos de LSEC (`https://doi.org/10.5281/zenodo.21001360` y `https://doi.org/10.5281/zenodo.21627229`).
- **Literatura científica indexada:** *IEEE Access* (`https://doi.org/10.1109/ACCESS.2026.3739101`), *LACCEI 2025* (`https://doi.org/10.18687/LACCEI2025.1.1.629`) y publicaciones asociadas en Springer.
- **Repositorios e iniciativas universitarias ecuatorianas:** EPN (`epn.edu.ec`), UPS (`ups.edu.ec`), ESPE (`espe.edu.ec`), PUCE (`puce.edu.ec`, *SeñaPUCE*), UCACUE (`ucacue.edu.ec`), UTPL y CEDIA.
- **Instituciones oficiales de LSEC en Ecuador:** CONADIS (`https://www.consejodiscapacidades.gob.ec`) y FENASEC (`https://www.fenasec.ec`, Diccionario Oficial LSEC 2012 y Diccionario Digital "Gabriel Román").
- **Repositorios abiertos generales:** verificación de presencia/ausencia de datasets LSEC auténticos en Mendeley Data, Kaggle y GitHub.

---

## 3. Matriz Comparativa de Datasets y Recursos Investigados

> **Convención de rigor:** Se diferencian estrictamente datos confirmados en metadatos/documentación pública de campos que permanecen `Pendiente de inspección posterior` (sin descargar muestras).

| Fuente | Autores / Institución / Año | URL / DOI | Lengua | Clases / Muestras / Participantes declarados | Formato y tipo | Estáticas / Dinámicas | ID de participantes | Licencia y derechos de uso | Compatibilidad MediaPipe y contrato `v2` (132) | Limitaciones principales | Clasificación |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **AI-Ready Ecuadorian Sign Language Corpus (v1.0.0 / v1.0.1)** | Andrés Rubio Proaño, Jorge Banet-Ponce, Xavier Calderón-Hinojosa, Christian Salamea Palacios · UTI, PUCE, EPN, UPS (apoyo CEDIA) · 2026 | `https://zenodo.org/records/21001360` (`10.5281/zenodo.21001360`) · v1.0.1: `https://doi.org/10.5281/zenodo.21627229` | **LSEC** | Niveles léxico y oracional; v1.0.0 declara `1.270` videos (`1.142` léxicos, `128` oracionales); subconjuntos documentados como `FrasesFrutas.zip` / `LSecFruits_subset.zip` (p. ej. 16 clases de frutas en pipelines derivados). N.° total de clases y firmantes por archivo: **pendiente de inspección**. | Archivos `.zip` con videos RGB, anotaciones ELAN y metadatos (varios GB). | Predominio **dinámico** (léxico/oracional); presencia real de señas **estáticas aisladas pendiente de verificar**. | **Pendiente de inspección** en metadatos internos (evaluaciones derivadas reportan grupos de firmantes, p. ej. 5 en sub-pipelines). | **CC BY 4.0** en metadatos Zenodo. Derechos de imagen de firmantes, `LICENSE` interno, consentimiento LOPDP y autorización ML: **pendientes de verificación**. | MediaPipe aplicable sobre fotogramas RGB; **baja probabilidad** de cubrir 10–15 señas estáticas aisladas sin movimiento. | Diseñado para video léxico/oracional continuo; peso de varios GB; sin garantía de cobertura dactilológica estática ni auditoría de derechos de imagen. | **Pendiente de verificación** *(candidata condicional)* |
| **Diccionario Digital LSEC "Gabriel Román" / Diccionario Oficial LSEC (2012)** | FENASEC, CONADIS y UTI · 2012 / plataforma web vigente | `https://www.consejodiscapacidades.gob.ec` · `https://www.fenasec.ec` | **LSEC** | ~`5.000` términos; `1–2` referencias por término; pocos modelos institucionales. | Plataforma web con gráficos y videos explicativos. | Contiene ambos tipos, pero como **referencia pedagógica** (1 muestra por término). | No aplica como dataset ML. | Derechos institucionales; libre consulta educativa. **No autorizado** para *scraping* ni entrenamiento ML automático. | **No aplica** para entrenamiento (solo referencia lingüística para `ESP01`). | Prohibido tratar diccionarios educativos como dataset de entrenamiento. | **No compatible** *(solo referencia lingüística)* |
| **Estudio *One-Reference Ecuadorian Sign Language Retrieval With MediaPipe Landmarks*** | Publicado en *IEEE Access* (repositorio UCACUE) · 2026 | `https://doi.org/10.1109/ACCESS.2026.3739101` | **LSEC** | Galería de referencia basada en FENASEC + benchmark de grabaciones reales independientes (cifras internas del artículo). | Artículo científico (evalúa embeddings MediaPipe). | Estudio léxico general sobre secuencias. | Destaca separación estricta entre grabaciones independientes vs. aumentación de misma fuente. | Artículo publicado; **no existe dataset abierto redistribuible** con licencia ML verificada. | Aporta **evidencia metodológica clave** contra la fuga de datos por aumentación de una misma fuente. | No provee dataset abierto descargable. | **Descartada** *(como dataset; referencia metodológica clave)* |
| **Estudio *Machine Learning Techniques for Sign Language Recognition* (LACCEI 2025)** | Memorias LACCEI · 2025 | `https://doi.org/10.18687/LACCEI2025.1.1.629` | **LSEC** | Vocales de LSEC (estudio focalizado). | Artículo científico (MediaPipe + YOLOv8 / RF). | **Estáticas** (vocales). | No disponible públicamente. | Sin repositorio abierto con licencia de reutilización ML verificable. | Respalda viabilidad de MediaPipe sobre vocales estáticas LSEC. | Dataset no publicado abiertamente. | **Descartada** *(como dataset; referencia académica)* |
| **Tesis y proyectos universitarios ecuatorianos (ESPE, EPN, UPS, PUCE/*SeñaPUCE*, UTPL)** | Universidades ecuatorianas · varios años | Repositorios institucionales (`espe.edu.ec`, `epn.edu.ec`, `ups.edu.ec`, `puce.edu.ec`) | **LSEC** | Variable (alfabeto dactilológico, números, corpus lingüísticos). | Tesis/artículos; datasets internos privados. | Incluye señas estáticas (alfabeto/números en ESPE/UTPL) y dinámicas (EPN/UPS). | No verificable abiertamente. | Derechos reservados / sin licencia abierta de redistribución ni cesión verificable. | Confirma uso de MediaPipe/TFLite en prototipos estáticos locales. | No reutilizable sin convenio o cesión institucional expresa. | **Descartada** *(sin acceso abierto verificable)* |
| **Datasets abiertos en Kaggle / Mendeley Data / Roboflow (ASL, WLASL, LSC, LSE)** | Terceros internacionales | Portales públicos internacionales | **Otras lenguas** (NO LSEC) | Múltiples clases no ecuatorianas. | Imágenes / videos / landmarks. | Estáticas y dinámicas de otras lenguas. | Variable. | Licencias varias. | **Incompatibilidad lingüística absoluta (`RN01`).** | Prohibido sustituir LSEC por ASL, LSC o LSE. | **No compatible / Descartada** |

---

## 4. Auditoría Documental de Licencias y Derechos

1. **AI-Ready Ecuadorian Sign Language Corpus (Zenodo `10.5281/zenodo.21001360` / `21627229`):**
   - **Licencia declarada en metadatos:** `Creative Commons Attribution 4.0 International (CC BY 4.0)` (exige atribución a autores/instituciones si se llegara a utilizar).
   - **Archivo `LICENSE` interno y condiciones por archivo:** **pendiente de verificación** (no se han descargado archivos `.zip` en cumplimiento estricto de la Compuerta 3.1).
   - **Derechos sobre imagen/video y consentimiento de participantes bajo LOPDP:** una licencia `CC BY 4.0` en metadatos de Zenodo **no acredita automáticamente** la trazabilidad de consentimientos de imagen de terceros ni la compatibilidad con el alcance legal local sin revisar la documentación interna del corpus y obtener aprobación del responsable del proyecto.
   - **Veredicto documental:** **`Pendiente de verificación`** (no autorizada para descarga ni entrenamiento todavía).
2. **Diccionario Digital LSEC "Gabriel Román" / CONADIS / FENASEC:**
   - Acceso web gratuito para consulta educativa, pero sujeto a titularidad institucional sin licencia abierta de dataset ML ni autorización para *scraping*. **Veredicto:** **`No compatible`** como dataset de entrenamiento; válida únicamente como referencia lingüística de consulta para `ESP01`.
3. **Artículos y tesis ecuatorianas (IEEE Access, LACCEI, ESPE, EPN, UPS, PUCE, UTPL):**
   - Sin repositorio público abierto ni licencia de reutilización de datos verificable. **Veredicto:** **`Descartada`** como fuente de datos directos.

---

## 5. Selección Preliminar del Vocabulario LSEC Candidato (14 Señas Estáticas Propuestas)

Conservando el catálogo histórico de 25 señas ([02_objetivos_alcance.md](02_objetivos_alcance.md)) como referencia, se propone un **subconjunto prioritario de 14 señas estáticas candidatas de LSEC** (con posibilidad de acotarse a **10–12** tras el dictamen de `ESP01` si alguna presenta variación regional, movimiento o confusión).

- **Criterios de selección aplicados:** autenticidad LSEC documentada en CONADIS/FENASEC y literatura ecuatoriana, carácter estático sin trayectoria obligatoria, cero dependencia de expresiones faciales o contacto corporal fuera del encuadre de manos, alta separabilidad geométrica y exclusión preventiva de:
  - Letras cinésicas/dinámicas en LSEC: `J, K, Ñ, Q, W, X, Y, Z` y dígrafos dinámicos.
  - Numerales con riesgo de solapamiento directo con letras del mismo subconjunto: `0` (confusión potencial con `O`) y `2` (confusión potencial con `V`), además de `6–9` reservados hasta dictamen de `ESP01`.
  - Consonantes con mayor riesgo de oclusión en dedos cerrados (`M, N, S, T`, además de `F, G, H, P, R`), que quedan como **reserva** si `ESP01` propone sustituir alguna candidata o incluir señas léxicas estáticas bimanuales verificadas de LSEC.

> **Advertencia de integridad lingüística:** No se inventan configuraciones de dedos ni se asume equivalencia con ASL/LSE. **Todas las clases permanecen como candidatas hasta su validación expresa por un especialista acreditado en LSEC (`ESP01`).**

### 5.1 Matriz de Validación Lingüística (14 Candidatas Estáticas)

| ID prov. | Glosa / Significado | Fuente LSEC verificada | Referencia visual autorizada | Configuración manual | N.° manos | Orientación / Ubicación | Movimiento | Comp. no manuales | Variaciones conocidas | Compatibilidad contrato `v2` (132) | Riesgo de confusión | Estado `ESP01` |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- | :---: | :---: | :--- | :---: | :--- | :---: |
| `LSEC-01` | Vocal **A** | CONADIS / FENASEC; LACCEI 2025 | Diccionario "Gabriel Román" (consulta) | A verificar con `ESP01` (puño/pulgar LSEC) | 1 | Frontal neutra, espacio neutro | No | No | Verificar con `ESP01` | Alta (`63` + máscara) | Bajo-Medio (evitar `S`/`T` en núcleo inicial) | **Pendiente `ESP01`** |
| `LSEC-02` | Vocal **E** | CONADIS / FENASEC; LACCEI 2025 | Diccionario "Gabriel Román" (consulta) | A verificar con `ESP01` | 1 | Frontal neutra, espacio neutro | No | No | Verificar con `ESP01` | Alta | Bajo-Medio (revisar frente a `O`/`A`) | **Pendiente `ESP01`** |
| `LSEC-03` | Vocal **I** | CONADIS / FENASEC; LACCEI 2025 | Diccionario "Gabriel Román" (consulta) | A verificar con `ESP01` | 1 | Frontal neutra, espacio neutro | No | No | Verificar con `ESP01` | Alta | Bajo (meñique distintivo) | **Pendiente `ESP01`** |
| `LSEC-04` | Vocal **O** | CONADIS / FENASEC; LACCEI 2025 | Diccionario "Gabriel Román" (consulta) | A verificar con `ESP01` | 1 | Frontal/lateral leve, espacio neutro | No | No | Verificar con `ESP01` | Alta | Bajo (`0` excluido preventivamente; revisar vs. `C`) | **Pendiente `ESP01`** |
| `LSEC-05` | Vocal **U** | CONADIS / FENASEC; LACCEI 2025 | Diccionario "Gabriel Román" (consulta) | A verificar con `ESP01` | 1 | Frontal neutra, espacio neutro | No | No | Verificar con `ESP01` | Alta | Medio (revisar cercanía dedos vs. `V`) | **Pendiente `ESP01`** |
| `LSEC-06` | Consonante **B** | CONADIS / FENASEC; tesis ESPE/UTPL | Diccionario "Gabriel Román" (consulta) | A verificar con `ESP01` | 1 | Palma frontal, espacio neutro | No reportado | No | Verificar con `ESP01` | Alta | Medio (revisar separación dedos vs. `4`) | **Pendiente `ESP01`** |
| `LSEC-07` | Consonante **C** | CONADIS / FENASEC; tesis ESPE/UTPL | Diccionario "Gabriel Román" (consulta) | A verificar con `ESP01` | 1 | Lateral/semifrontal, espacio neutro | No reportado | No | Verificar con `ESP01` | Alta | Bajo-Medio (revisar apertura vs. `O`) | **Pendiente `ESP01`** |
| `LSEC-08` | Consonante **D** | CONADIS / FENASEC; tesis ESPE/UTPL | Diccionario "Gabriel Román" (consulta) | A verificar con `ESP01` | 1 | Frontal, espacio neutro | No reportado | No | Verificar con `ESP01` | Alta | Medio (revisar frente a `1`) | **Pendiente `ESP01`** |
| `LSEC-09` | Consonante **L** | CONADIS / FENASEC; tesis ESPE/UTPL | Diccionario "Gabriel Román" (consulta) | A verificar con `ESP01` | 1 | Frontal, espacio neutro | No reportado | No | Verificar con `ESP01` | Alta | Muy bajo (geometría en L distintiva) | **Pendiente `ESP01`** |
| `LSEC-10` | Consonante **V** | CONADIS / FENASEC; tesis ESPE/UTPL | Diccionario "Gabriel Román" (consulta) | A verificar con `ESP01` | 1 | Frontal, espacio neutro | No reportado | No | Verificar con `ESP01` | Alta | Bajo (`2` excluido preventivamente; revisar vs. `U`) | **Pendiente `ESP01`** |
| `LSEC-11` | Numeral **1** | CONADIS / FENASEC; tesis EPN/UTPL | Diccionario "Gabriel Román" (consulta) | A verificar con `ESP01` | 1 | Frontal, espacio neutro | No | No | Verificar con `ESP01` | Alta | Medio (verificar distinción frente a `D` con `ESP01`) | **Pendiente `ESP01`** |
| `LSEC-12` | Numeral **3** | CONADIS / FENASEC; tesis EPN/UTPL | Diccionario "Gabriel Román" (consulta) | A verificar con `ESP01` | 1 | Frontal, espacio neutro | No | No | Verificar variantes pulgar/meñique en LSEC | Alta | Bajo | **Pendiente `ESP01`** |
| `LSEC-13` | Numeral **4** | CONADIS / FENASEC; tesis EPN/UTPL | Diccionario "Gabriel Román" (consulta) | A verificar con `ESP01` | 1 | Frontal, espacio neutro | No | No | Verificar con `ESP01` | Alta | Medio (verificar distinción frente a `B` con `ESP01`) | **Pendiente `ESP01`** |
| `LSEC-14` | Numeral **5** | CONADIS / FENASEC; tesis EPN/UTPL | Diccionario "Gabriel Román" (consulta) | A verificar con `ESP01` | 1 | Frontal, espacio neutro | No | No | Verificar con `ESP01` | Alta | Muy bajo (5 dedos extendidos separados) | **Pendiente `ESP01`** |

*(Nota: si `ESP01` identifica que algún par como `D`/`1`, `B`/`4` o `U`/`V` presenta ambigüedad en LSEC o sugiere sustituir 1–2 clases por señas léxicas estáticas bimanuales sin contacto facial, se priorizará el ajuste del vocabulario antes que ampliar la arquitectura).*

---

## 6. Compatibilidad Documental con el Contrato `signa_lsec_features_v2` (`132 float32`)

- **Cobertura estructural:** Las 14 candidatas operan en espacio neutro sin requerir rostro ni torso y conservan su geometría 3D intramanual (`63` coords con `z` relativa respecto a la muñeca, preservando orientación de palma y flexión de dedos) y su máscara `[has_left, has_right]`.
- **Observación técnica sobre señas de 1 mano vs. 2 manos:** Todas las candidatas dactilológicas/numerales son de **1 mano**; sus vectores activan la ranura correspondiente (`Left` o `Right`) y mantienen `[128..131]` en `0.0`. Si `ESP01` aprobara además señas léxicas estáticas bimanuales de LSEC en espacio neutro, el bloque `[128..131]` (`delta_wrist_x`, `delta_wrist_y`, `wrist_distance_xy_norm`, `scale_ratio_right_over_left`) ya está preparado para capturarlas.
- **Riesgo de mano dominante (izquierda vs. derecha) bajo ranuras fijas:** El contrato `v2` asigna ranuras fijas (`Left` `0..62`, `Right` `63..125`). Si un modelo se entrena únicamente con firmantes diestros (ranura `Right` activa) y un usuario zurdo ejecuta una seña de 1 mano con la izquierda, la ranura `Left` carecería de ejemplos. **Mitigación sin alterar `v2`:** documentar explícitamente la mano utilizada en captura e incluir participantes/tomas representativas o definir la política de mano dominante en la validación con `ESP01` antes de entrenar.
- **Riesgos de indistinguibilidad detectados:** pares con diferencias sutiles de separación o curvatura de dedos (`U` vs `V`, `B` vs `4`, `D` vs `1`, `C` vs `O`) y oclusiones parciales de dedos flexionados; si alguna resulta inseparable, se sustituye en el vocabulario antes de introducir modelos complejos.

---

## 7. Comparación de Estrategias de Obtención de Datos (Planes A, B y C)

| Criterio | Plan A – Dataset existente (Zenodo) | Plan B – Captura propia autorizada | Plan C – Estrategia híbrida (`ADR-006`) |
| :--- | :--- | :--- | :--- |
| **Cobertura de 10–15 señas estáticas LSEC** | **Baja / incierta** (corpus léxico/oracional de video continuo; no es alfabeto/numerales estáticos). | **100 % controlada** sobre el vocabulario exacto validado por `ESP01`. | Alta si el núcleo es captura propia + eventual complemento público verificado. |
| **Licencia y trazabilidad legal LOPDP** | `CC BY 4.0` en metadatos; `LICENSE` interno y cesiones de imagen pendientes. | Consentimientos informados propios, granulares, revocables y seudonimizados (`PAR01` ≥ 18 años), previa aprobación `G31-06`/`G31-07`. | Hereda las exigencias legales de ambos (mayor carga jurídica si integra video público con rostros). |
| **Identificación de participantes y anti-fuga (`RN16`)** | Pendiente de comprobar por archivo; riesgo de fuga si faltan IDs. | **100 % garantizada** (`PART-XXXX` y sesiones independientes). | Garantizada solo si cualquier fuente pública sin ID queda restringida a `train` (`RN16`). |
| **Compatibilidad con `signa_lsec_features_v2`** | Requiere descargar varios GB, segmentar ELAN y filtrar fotogramas estáticos con riesgo de sesgo de dominio. | **Nativa** (captura directa de landmarks con MediaPipe `1.4.0` y contrato `v2` de `132 float32`). | Requiere armonizar dominios, resoluciones y etiquetas entre dos orígenes distintos. |
| **Viabilidad en tiempo académico universitario** | Baja para cubrir el objetivo estático de Signa AI. | **Alta** (esfuerzo acotado, sin depender de terceros para las clases estáticas). | Media (justificada solo si Zenodo aporta clases estáticas limpias sin retrasar el calendario). |

### Estrategia recomendada para el prototipo universitario
Conservar formalmente el marco de `ADR-006` (**Plan C / marco híbrido con contingencia Plan B predominante**), pero **adoptar operativamente el Plan B (captura propia autorizada de landmarks con MediaPipe `1.4.0`) como fuente principal del prototipo académico de 10–14 señas estáticas**, dejando el corpus de Zenodo únicamente como fuente complementaria opcional si una inspección posterior expresamente autorizada confirma clases estáticas compatibles y derechos resueltos.

---

## 8. Dimensionamiento Preliminar del Dataset y Prevención de Fuga de Datos

### 8.1 Distinción metodológica obligatoria
- **Fotograma:** una lectura instantánea de video (p. ej. 17 por segundo). **Prohibido** tomar 60 fotogramas consecutivos de la misma postura inmóvil y contarlos como 60 muestras independientes (infla falsamente el volumen y provoca fuga temporal severa).
- **Repetición independiente (muestra):** una ejecución completa partiendo desde posición neutra de reposo, formando la seña, estabilizando y capturando 1 vector (o promedio/selección de 1 fotograma limpio) antes de relajar y reposicionar la mano.
- **Sesión:** bloque de captura en una condición distinta de iluminación, fondo, distancia o ángulo.
- **Participante:** individuo adulto único (`PART-XXXX`) con morfología manual propia.

### 8.2 Escenarios orientativos *(no garantizan precisión antes de evaluar empíricamente)*

| Escenario | Clases | Participantes adultos (`PAR01`) | Sesiones / participante | Repeticiones independientes / clase / sesión | Muestras independientes válidas (aprox.) | Muestras negativas / OOD | Limitación científica explícita |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Mínimo viable académico** | `10 – 12` | `6 – 8` (`4–5` dev + `2–3` test no vistos) | `2` | `6 – 8` | **`720 – 1.536`** | `150 – 250` (≥ 4 participantes) | Intervalos de confianza más amplios al evaluar sobre 2–3 firmantes no vistos; demuestra el flujo experimental honesto con menor poder estadístico. |
| **Ampliado recomendado** | `12 – 14` | `12 – 15` (`8–10` dev + `4–5` test no vistos) | `2 – 3` | `8 – 10` | **`2.300 – 6.300`** | `300 – 500` (≥ 6 participantes) | Mayor esfuerzo de coordinación y sesiones supervisadas por `ESP01`; mejor estabilidad en `StratifiedGroupKFold` ($k = 5$). |

### 8.3 Prevención de fuga de datos (*Data Leakage*)
Respaldada por la evidencia empírica reciente en LSEC (*IEEE Access* `10.1109/ACCESS.2026.3739101`, que demostró caídas drásticas entre aumentación sobre una misma grabación y grabaciones independientes reales):
1. **Partición estricta por participante (`GroupShuffleSplit` / `StratifiedGroupKFold`):** todas las repeticiones y sesiones de un mismo `PART-XXXX` pertenecen exclusivamente a **un solo bloque** (`train/val` o `test` hold-out).
2. **Prohibida la división aleatoria de fotogramas o repeticiones:** nunca mezclar tomas del mismo participante entre entrenamiento y prueba.
3. **Bloque `test` hold-out sellado:** se reserva desde el inicio y se evalúa **una única vez** al final con participantes completamente no vistos; no se afirmará generalización a personas nuevas sin esta prueba independiente.
4. **Regla para fuentes públicas sin ID verificable (`RN16`):** prohibido dividirlas entre `train` y `test`; solo podrían usarse como bloque auxiliar dentro de `train` o descartarse.

---

## 9. Diseño Preliminar del Pipeline de Datos y Equivalencia Python ↔ TypeScript

1. **Fuente autorizada** (captura propia bajo Compuerta 3.1 aprobada y/o subconjunto público autorizado) →
2. **Verificación de integridad** (checksum SHA-256 y metadatos de procedencia/consentimiento) →
3. **Etiquetado lingüístico validado por `ESP01`** (`codigo_clase` del catálogo aprobado) →
4. **Detección de manos con MediaPipe Hand Landmarker** (`float16`, misma versión oficial del modelo) →
5. **Control de calidad técnico** (21 landmarks finitos, escala de palma $\ge 10^{-4}$, lateralidad fiable $\ge 0.5$, deduplicación de tomas casi idénticas) →
6. **Extracción determinista de `132` características `float32`** siguiendo exactamente [featureContract.v2.json](../src/features/recognition/vision/featureContract.v2.json) →
7. **Generación de metadatos** (`participante_seudonimo`, `sesion_id`, `mano_usada`, `schemaVersion = "signa_lsec_features_v2"`, `origen`) →
8. **Partición estricta por participante** (`train`, `validation`, `test` + `OOD-Val`/`OOD-Test`, 0 fuga) →
9. **Versionado inmutable del dataset** (`SemVer` + manifiesto + SHA-256) →
10. **Entrenamiento y evaluación experimental en Fase 4** (RF, SVM, MLP con `StandardScaler` dentro de `Pipeline` exportado a ONNX).

- **Garantía de paridad Python ↔ TypeScript:** el futuro módulo Python leerá directamente [featureContract.v2.json](../src/features/recognition/vision/featureContract.v2.json) y deberá aprobar con tolerancia $\le 10^{-5}$ el 100 % de los 7 casos sintéticos de [feature_extraction_reference_v2.json](../tests/fixtures/feature_extraction_reference_v2.json) antes de procesar datos reales o entrenar modelos.

---

## 10. Obligaciones de Privacidad y Protección de Datos (LOPDP – Ecuador)

En el contexto universitario ecuatoriano bajo la **Ley Orgánica de Protección de Datos Personales (LOPDP, 2021)** y su Reglamento General (2023):
- **Responsable del tratamiento:** debe definirse formalmente (universidad / facultad / tutor o representante legal designado en `G31-07`, **no** puede inventarse).
- **Finalidad académica específica:** recopilación exclusivamente orientada al entrenamiento y evaluación experimental del prototipo académico Signa AI, sin uso comercial.
- **Base legitimadora:** consentimiento libre, específico, informado e inequívoco del participante adulto ($\ge 18$ años), documentado por escrito o registro verificable independiente del uso cotidiano de la app.
- **Minimización y conservación:** priorizar el almacenamiento exclusivo de landmarks/vectores (`RN08`); evitar guardar rostros o videos crudos; definir plazo concreto de conservación académica y borrado seguro al concluir la defensa o ante revocación.
- **Advertencia sobre anonimato:** **no se asume automáticamente que los landmarks o vectores de 132 características sean completamente anónimos**, ya que combinados con metadatos de sesión o patrones antropométricos pueden constituir datos seudonimizados (siguen sujetos a la LOPDP y requieren seudonimización `PART-XXXX` separada de identidades y controles de acceso estrictos).
- **Derechos de los titulares (ARCO+P) y revocación:** informar canal institucional de acceso, rectificación, eliminación, oposición y revocación del consentimiento (incluyendo el aviso transparente de `RN20` sobre modelos ya entrenados y congelados).
- **Decisiones que requieren intervención humana/institucional:** aprobación del texto legal definitivo (`G31-06`), designación del Responsable del Tratamiento (`G31-07`) y aval ético/docente antes de reclutar a cualquier participante. *(Los borradores existentes no constituyen certificación legal).*

---

## 11. Matriz Actualizada de la Compuerta Temprana 3.1 (`G31-01` – `G31-07`)

> **Estado global de la Compuerta 3.1:** **BLOQUEADA.** Ningún control que dependa de especialistas, revisión jurídica o aprobación humana ha sido aprobado automáticamente. La descarga de datasets y la captura real continúan estrictamente deshabilitadas (`private_signa.is_gate31_capture_enabled() = false`).

| ID | Requisito original | Estado anterior | Evidencia obtenida en Prompt 10 | Evidencia faltante | Responsable de aprobación | Acción necesaria | Estado actualizado |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **`G31-01`** | Disponibilidad de datasets públicos LSEC | Pendiente | Auditoría en Zenodo (`10.5281/zenodo.21001360` y `21627229`), IEEE Access (`10.1109/ACCESS.2026.3739101`), LACCEI (`10.18687/LACCEI2025.1.1.629`), CONADIS/FENASEC y repositorios ecuatorianos; confirma ausencia de dataset estático abierto listo y presencia de corpus léxico/oracional en Zenodo. | Inspección interna del contenido de Zenodo (si se decide evaluarlo) o aprobación formal de Plan B predominante. | Propietario del proyecto / Tutor académico | Decidir formalmente Plan B predominante (recomendado) o autorizar auditoría controlada de metadatos internos de Zenodo. | **Parcialmente documentado** |
| **`G31-02`** | Licencias de uso, derechos sobre muestras y restricciones legales | Verificación parcial | `CC BY 4.0` confirmada en metadatos de Zenodo; confirmado que CONADIS/FENASEC son solo referencia educativa y artículos/tesis no son redistribuibles. | Revisión de `LICENSE` interno, cesiones de imagen de firmantes y compatibilidad LOPDP (solo si se utilizara Zenodo). | Propietario / Asesoría jurídica institucional | Si se opta por Plan B exclusivo de captura propia, documentar descarte de Zenodo; si se usa Zenodo, auditar `LICENSE` y derechos antes de descargar muestras. | **Parcialmente documentado** |
| **`G31-03`** | Compatibilidad lingüística (LSEC estática) | Pendiente | Documentado que Zenodo es un corpus léxico/oracional de video continuo (`FrasesFrutas.zip`, ELAN) con baja cobertura esperada de dactilología estática; preparadas 14 candidatas estáticas LSEC. | Comprobación directa de existencia de clases estáticas en Zenodo (si aplica) y confirmación del subconjunto final. | Propietario / `ESP01` | Confirmar Plan B o verificar proporción estática real de Zenodo. | **Parcialmente documentado** |
| **`G31-04`** | Identificación de participantes en fuentes públicas | Pendiente | Documentada evidencia de *IEEE Access* (2026) sobre el riesgo de fuga sin separación de firmantes y confirmada la regla `RN16`. | Inspección de metadatos de firmantes por archivo en Zenodo (si se decidiera usarlo). | Propietario / Investigador | Aplicar `RN16` si se usa fuente pública; en Plan B se garantiza con `PART-XXXX`. | **Pendiente** |
| **`G31-05`** | Validación del vocabulario preliminar por `ESP01` | Bloqueado | Matriz lingüística preliminar de 14 señas estáticas candidatas lista para dictamen (conservando referencia histórica de 25). | Sesión de revisión y acta/dictamen firmado por especialista acreditado en LSEC (`ESP01`). | Especialista en LSEC (`ESP01`) | Gestionar revisión con `ESP01` para aprobar 10–15 señas estáticas inequívocas de LSEC. | **Bloqueado** |
| **`G31-06`** | Validación jurídica LOPDP (Ecuador) | Bloqueado | Matriz de obligaciones LOPDP y borradores de privacidad/consentimiento preparados; riesgo de seudonimización en landmarks documentado. | Revisión jurídica o institucional formal de los textos definitivos de aviso y consentimiento informado. | Asesoría jurídica / Institución universitaria | Someter borradores de aviso y consentimiento a revisión jurídica/institucional. | **Bloqueado** |
| **`G31-07`** | Definición del Responsable del Tratamiento | Bloqueado | Requisito identificado en `ADR-007` y Sección 10 de este documento sin inventar datos legales. | Designación formal del Responsable del Tratamiento y canal oficial ARCO+P. | Institución universitaria / Propietario | Confirmar formalmente quién actúa como Responsable del Tratamiento académico y canal de contacto. | **Bloqueado** |
