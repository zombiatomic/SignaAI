# 27. Inspección Controlada de Metadatos del Corpus LSEC en Zenodo (`21627229`)

**Proyecto:** Signa AI – *Conectando personas, eliminando barreras.*  
**Título académico oficial:** *Desarrollo de una aplicación inteligente para el reconocimiento de señas estáticas de la Lengua de Señas Ecuatoriana (LSEC) mediante visión artificial y aprendizaje automático.*  
**Naturaleza:** Prototipo funcional académico universitario  
**Línea base:** Commit `46890e3` *(Fase 2 aprobada funcionalmente en `1cbcb4a` / `0a2eb6f`; contrato activo `signa_lsec_features_v2`, `132 float32`)*  
**Fecha de consulta e inspección:** `2026-12-18`  
**Alcance:** Inspección controlada exclusivamente del archivo `lsec_metadata_1.0.0.zip` (`83,6 KB`) en directorio temporal externo ya eliminado *(sin descargas de videos ni muestras, sin extracción a disco ni ejecución de scripts, sin cambios de código, contrato `v2` ni Supabase; Compuerta Temprana 3.1 **BLOQUEADA**)*.

> **Convención de rigor:** Cada dato indica explícitamente si corresponde a **`Confirmado`** (verificado directamente en API oficial de Zenodo y archivos de texto/JSON dentro de `lsec_metadata_1.0.0.zip`), **`Hipótesis`** o **`Evidencia pendiente`**.

---

## 1. Procedencia, Verificación Previa e Integridad del Archivo

| Campo | Valor verificado | Estado |
| :--- | :--- | :---: |
| **Repositorio y registro** | Zenodo · `https://zenodo.org/records/21627229` (API: `https://zenodo.org/api/records/21627229`) | `Confirmado` |
| **DOI versión / Concept DOI** | `10.5281/zenodo.21627229` (v1.0.1, publicada `2026-07-27`) · Concept DOI: `10.5281/zenodo.21001359` (v1.0.0: `10.5281/zenodo.21001360`) | `Confirmado` |
| **Título y creadores** | *AI-Ready Ecuadorian Sign Language Corpus* — Rubio Proaño, Andrès (UTI, ORCID `0000-0003-1270-9140`); Banet-Ponce, Jorge (PUCE, `0000-0003-1873-1939`); Calderón-Hinojosa, Xavier (EPN, `0000-0002-8498-4080`); Salamea Palacios, Christian (UPS, `0000-0002-5243-5714`) | `Confirmado` |
| **Condición de acceso y licencia** | `access_right: "open"`, `status: "published"`, `license: "cc-by-4.0"` | `Confirmado` |
| **Archivo inspeccionado** | `lsec_metadata_1.0.0.zip` *(único archivo descargado; ningún archivo de video ni otro ZIP del registro fue descargado)* | `Confirmado` |
| **Tamaño exacto** | `83.608` bytes (`83,6 KB`), coincidencia exacta con la API de Zenodo | `Confirmado` |
| **Checksum MD5** | `564bef6c17b21371e5a5f77b3657fe1a` (coincidencia exacta con `md5:564bef6c17b21371e5a5f77b3657fe1a` de Zenodo) | `Confirmado` |
| **Checksum SHA-256 calculado** | `568bb5f1ea8322fdc563b3cc37bb748e48f0725b8f2d803abee46acf3d4f17b6` | `Confirmado` |
| **Seguridad e higiene temporal** | Lectura en memoria vía `System.IO.Compression.ZipFile` sin extraer a disco; `0` rutas con `..` ni absolutas; `validate_release.py` **no ejecutado**; `0` imágenes, videos, muestras reales ni datos personales directos de participantes; carpeta temporal externa eliminada y verificada (`EXISTS_AFTER_DELETE=False`) | `Confirmado` |

### 1.1 Archivos internos encontrados en `lsec_metadata_1.0.0.zip` (`18` entradas: `16` archivos + `2` directorios)
- **Documentación y gobernanza (`11`):** `README.md` (3.697 B), `VERSION` (6 B — valor `1.0.0`), `CHANGELOG.md` (1.492 B), `LICENSE.md` (979 B), `ACCESS_AND_ETHICS.md` (1.768 B), `PROVENANCE.md` (2.087 B), `CONSENT_STATUS.md` (3.947 B), `DATA_DICTIONARY.md` (3.703 B), `FAIR_READINESS.md` (1.781 B), `ZENODO_UPLOAD_CHECKLIST.md` (2.519 B), `CITATION.cff` (1.412 B).
- **Metadatos y esquemas (`4`):** `metadata/schemaorg_dataset.jsonld` (2.253 B), `metadata/zenodo_record_template.json` (1.809 B), `schemas/lexical_level_manifest.schema.json` (770 B), `schemas/sentence_level_manifest.schema.json` (1.274 B).
- **Integridad y utilidad (`2`):** `checksums.sha256` (159.218 B; `1.545` rutas verificables del corpus) y `validate_release.py` (2.445 B — **no ejecutado**).
- **Hallazgo estructural clave (`Confirmado`):** Los archivos CSV de manifiestos (`lexical_level/manifests/lexical_level_manifest.csv` y `sentence_level/manifests/*`) **no están incluidos dentro de `lsec_metadata_1.0.0.zip`**; residen dentro de los archivos ZIP de video (`lsec_lexical_level_1.0.0.zip` de `12,9 GB` y `lsec_sentence_level_1.0.0.zip` de `2,8 GB`), y `checksums.sha256` usa únicamente nombres normalizados (`vb_000001.mp4`…`vb_001142.mp4` y `fa1_000001.mp4`…`fa1_000128.mp4`). Por ello, esta inspección confirma las **propiedades agregadas, esquemas, limitaciones y gobernanza**, pero no expone la lista fila por fila de las `617` glosas.

---

## 2. Inventario Agregado del Vocabulario (`Confirmado`)

| Dimensión | Evidencia verificada en `README.md`, `PROVENANCE.md`, `CHANGELOG.md` y `DATA_DICTIONARY.md` | Nivel de evidencia |
| :--- | :--- | :---: |
| **Volumen total del corpus** | `1.270` videos MP4 H.264 (`1920×1080`, ~`14,69 GiB`) + `256` archivos ELAN (`128` `.eaf` + `128` `.pfsx`). | `Confirmado` |
| **Subconjunto `lexical_level` (señas aisladas)** | **`1.142` videos** agrupados en **`617` etiquetas limpias distintas (`label_clean`)** (`98` de `vocabulario_base` etiquetados por nombre de archivo y `1.044` de `VOCABULARIO` etiquetados por carpeta padre). | `Confirmado` |
| **Subconjunto `sentence_level` (oraciones)** | **`128` videos** de oraciones continuas con anotaciones temporales ELAN (`93` textos distintos en español en EAF; `92` en hoja de cálculo por 1 desacuerdo; coincidencia de glosas índice vs. EAF: `49/128`). **No corresponde a señas estáticas aisladas.** | `Confirmado` |
| **Distribución de muestras por clase en `lexical_level`** | **Distribución de cola larga extrema (*long-tailed*):** **`308` de `617` clases (`49,9 %`) tienen exactamente `1` solo video**, el promedio global es **`1,85` videos por clase** y **la clase más grande de todo el corpus tiene como máximo `8` videos**. | `Confirmado` |
| **Presencia de vocales, consonantes, números y señas léxicas** | `CHANGELOG.md` documenta explícitamente la desambiguación de `N` y `Ñ` (`n` y `enie`), lo que confirma presencia de al menos parte del alfabeto dentro de las `617` etiquetas léxicas. El desglose exacto de vocales, demás consonantes, números y glosas léxicas específicas reside en `lexical_level_manifest.csv` (dentro del ZIP de `12,9 GB`). | `Confirmado` (`n`/`enie`) / `Evidencia pendiente` *(listado completo de `617` glosas)* |
| **Naturaleza estática vs. dinámica** | Los esquemas JSON y `DATA_DICTIONARY.md` **no incluyen ninguna columna que clasifique señas estáticas vs. dinámicas**. No se asume que ninguna seña aislada sea estática sin validación lingüística de `ESP01` (p. ej., `Ñ` suele involucrar movimiento en LSEC y `LSecFruits_subset.zip` / `pfrutas` es tratado con modelos temporales). | `Confirmado` *(ausencia de atributo estático)* / `Evidencia pendiente` |

---

## 3. Análisis Agregado de Participantes y Prevención de Fuga (`Confirmado`)

| Criterio | Evidencia verificada en `CONSENT_STATUS.md`, `PROVENANCE.md` y `DATA_DICTIONARY.md` | Impacto para Signa AI (`RN16`) |
| :--- | :--- | :--- |
| **Número total de participantes en todo el corpus** | **`2` participantes en total** (`Número de participantes representados en el dataset: 2`; `Número de consentimientos verificados: 2`). | **Crítico / Bloqueante para Plan A:** con solo `2` personas en todo el corpus es **imposible** construir una partición independiente por participante (`train` / `validation` / `test` con firmantes no vistos) ni alcanzar el mínimo viable académico (`6–8` adultos). |
| **Identificadores seudonimizados (`signer_id`)** | • En `sentence_level` (`128` oraciones): existen `signante1` (`99` videos) y `signante2` (`29` videos), fuertemente desbalanceados.<br>• En **`lexical_level` (`1.142` videos): `signer_id` está vacío/desconocido para el 100 % de los `1.142` videos** (*"`signer_id` is unavailable for all 1,142 lexical videos"*). | **Bloqueante por `RN16`:** al no existir `signer_id` en `lexical_level`, **no se pueden agrupar muestras por participante** ni garantizar cero fuga entre particiones. |
| **Participantes por clase** | En `lexical_level`: indeterminable por ausencia de `signer_id` y limitado en todo caso a un máximo teórico de `2` personas (y exactamente `1` en las `308` clases con un solo video). | Insuficiente para estimar generalización a usuarios nuevos. |
| **Partición oficial y aumentación** | Los directorios `splits/` están vacíos (no existe partición oficial). `PROVENANCE.md` confirma que los MP4 no fueron transcodificados ni aumentados sintéticamente. | Evita aumentación previa oculta, pero no compensa la ausencia de `signer_id` ni el máximo de `2` firmantes. |
| **Naturaleza jurídica de los datos** | `ACCESS_AND_ETHICS.md` declara expresamente que los videos muestran **personas identificables**; `signante1`/`signante2` son seudónimos y **no** convierten el video en dato anónimo. | Mantiene plenas obligaciones de protección de datos personales. |

---

## 4. Auditoría de Licencia, Consentimiento y Derechos (`Confirmado`)

| Aspecto | Hallazgo verificado en `LICENSE.md`, `ACCESS_AND_ETHICS.md` y `CONSENT_STATUS.md` |
| :--- | :--- |
| **Licencia de propiedad intelectual** | **Creative Commons Attribution 4.0 International (`CC-BY-4.0`)**, válida para compartir, adaptar, investigar, entrenar modelos de IA/ML y generar características derivadas (incluso uso comercial). |
| **Obligaciones de atribución y redistribución** | Citar título, creadores, versión y DOI específico (`10.5281/zenodo.21001360` / `21627229`), enlazar la licencia (`https://creativecommons.org/licenses/by/4.0/`) e indicar cambios realizados. |
| **Separación expresa IP vs. datos personales** | `LICENSE.md` advierte explícitamente que `CC-BY-4.0` cubre únicamente derechos de autor y **no otorga derechos de privacidad, imagen o personalidad** ni anula las condiciones del consentimiento. |
| **Estado del consentimiento informado** | `2 de 2` consentimientos firmados verificados el `2025-12-12` (formulario `2025-02-01`) por Andrés Rubio Proaño (UTI). Custodia coordinada por UTI; originales en PUCE; respaldos en UTI, UPS y EPN; contacto funcional de derechos/retiro: `arubio5@indoamerica.edu.ec`. Alcance declarado: grabación audiovisual, anotación lingüística, publicación académica, depósito y acceso público en Zenodo, reutilización bajo `CC-BY-4.0`, obras derivadas y uso en ML/IA. |
| **Estatus ético y limitación jurídica** | `ACCESS_AND_ETHICS.md` aclara que la recolección fue no intervencionista y **no reporta un código de aprobación de comité de ética**, añadiendo que dicha declaración no sustituye determinaciones institucionales o legales aplicables. **Signa AI no declara cumplimiento jurídico definitivo LOPDP (`G31-06`/`G31-07` continúan bloqueados).** |

---

## 5. Compatibilidad con Signa AI (`signa_lsec_features_v2`, `132 float32`) y Matriz de Candidatas

El contrato activo `signa_lsec_features_v2` (`132 float32`) permanece **intacto**. Al no incluir `lsec_metadata_1.0.0.zip` el archivo `lexical_level_manifest.csv`, únicamente se dispone de evidencia directa de `n` y `enie` (citadas en `CHANGELOG.md`) y de los límites agregados (`1`–`8` videos por clase, `≤ 2` firmantes, `signer_id` vacío):

| ID prov. | Glosa / Grupo en Zenodo | N.° muestras declarado | N.° participantes | Evidencia de naturaleza estática | N.° manos | Compatibilidad potencial `v2` (132) | Validación `ESP01` | Limitaciones verificadas | Estado de permisos |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- | :---: | :--- | :--- |
| `ZEN-01` | Etiqueta `n` *(confirmada en `CHANGELOG.md`)* | `1–8` videos (`Evidencia pendiente` exacta) | Desconocido (`signer_id` vacío; máx. `2` en corpus) | `Hipótesis` *(posible consonante estática; sin atributo en metadatos)* | `Evidencia pendiente` | Media–Alta si es estática en espacio neutro (1 mano) | **Pendiente `ESP01`** | Máx. `8` videos y `≤ 2` firmantes sin `signer_id`; no apta para `val`/`test` (`RN16`). | `CC-BY-4.0` + consentimiento declarado (`2/2`); revisión LOPDP local pendiente |
| `ZEN-02` | Etiqueta `enie` (`Ñ`) *(confirmada en `CHANGELOG.md`)* | `1–8` videos (`Evidencia pendiente` exacta) | Desconocido (`signer_id` vacío; máx. `2`) | `Hipótesis negativa` *(históricamente dinámica en LSEC; excluida en Doc 25)* | `Evidencia pendiente` | Baja si requiere movimiento | **Pendiente `ESP01`** | Probable carácter dinámico + mismas limitaciones de volumen/firmantes. | `CC-BY-4.0` + consentimiento declarado (`2/2`); revisión LOPDP local pendiente |
| `ZEN-03` | Resto de `615` etiquetas en `lexical_level` (`vocabulario_base` + `VOCABULARIO`) | `1–8` videos/clase (`308/617` tienen `1` video; media `1,85`) | Desconocido (`signer_id` vacío; máx. `2` en corpus) | `Evidencia pendiente` *(requeriría `lexical_level_manifest.csv` en ZIP de `12,9 GB`)* | `Evidencia pendiente` | Condicionada a filtrar solo señas estáticas sin rostro/torso | **Pendiente `ESP01`** | Requiere bajar `12,9 GB`; `signer_id` ausente en 100 % del subconjunto; máx. `2` personas. | `CC-BY-4.0` + consentimiento declarado (`2/2`); revisión LOPDP local pendiente |
| `ZEN-04` | `sentence_level` (`128` oraciones, `93` textos EAF) | `128` videos | `2` (`signante1`: `99`; `signante2`: `29`) | **No estáticas** (`Confirmado`: oraciones continuas) | `1–2` *(continuo)* | **No compatible** con reconocimiento estático aislado | **No aplica** | Fuera del alcance estático de Signa AI; solo `2` firmantes desbalanceados. | `CC-BY-4.0` + consentimiento declarado (`2/2`) |

> **Conclusión de vocabulario:** El corpus Zenodo **no permite reemplazar ni sustituir** la recolección de un dataset multi-participante para Signa AI. El vocabulario preliminar de **14 señas estáticas** ([25_vocabulario_lsec_y_auditoria_datasets.md](25_vocabulario_lsec_y_auditoria_datasets.md)) continúa provisional y abierto al dictamen final de `ESP01`.

---

## 6. Evaluación Estratégica Definitiva (Planes A, B y C)

| Estrategia | Viabilidad tras inspección de `lsec_metadata_1.0.0.zip` | Esfuerzo estimado | Justificación técnica objetiva |
| :--- | :---: | :--- | :--- |
| **Plan A – Reutilización exclusiva de Zenodo** | **NO VIABLE / DESCARTADA** | Alto e injustificado (`12,9 GB` de descarga + decodificación de video para obtener ≤ `8` videos/clase sin `signer_id`) | **Tres bloqueos objetivos confirmados:** (1) solo **`2` participantes totales** en todo el corpus; (2) **`signer_id` vacío en los `1.142` videos léxicos** (impide cumplir `RN16`); (3) **cola larga extrema** (`308/617` clases con `1` video, máximo `8` videos en la clase más grande). **No se recomienda descargar los `12,9 GB` ni `2,8 GB` de videos.** |
| **Plan B – Recopilación propia autorizada de landmarks (`MediaPipe 1.4.0` + `v2`)** | **ESTRATEGIA RECOMENDADA PRINCIPAL** | **Medio, controlado y proporcional al plazo universitario** (herramienta local de captura + `6–15` adultos `PAR01` × `2` sesiones × `10–14` señas validadas por `ESP01`) | Resuelve los tres bloqueos: garantiza **`6–15` participantes independientes** con `PART-XXXX` verificable (`RN16`), volumen suficiente de repeticiones independientes + muestras negativas OOD, cobertura 100 % exacta del vocabulario estático aprobado por `ESP01`, compatibilidad nativa con `signa_lsec_features_v2` y minimización LOPDP almacenando **solo landmarks (`RN08`) sin rostros ni videos crudos**. |
| **Plan C – Híbrido (núcleo Plan B + complemento externo puntual solo en `train`)** | **OPCIONAL / SECUNDARIA** | Medio–Alto (suma gestión y armonización de dominio externo al esfuerzo completo del Plan B) | Técnicamente permitido por `ADR-006` **solo si** una fuente externa (p. ej., respuesta positiva con licencia de LACCEI 2025 o un subconjunto puntual) aporta muestras limpias usadas **exclusivamente en `train`** (nunca en `val`/`test`). Para el prototipo académico, descargar `12,9 GB` de Zenodo por `1–8` videos de ≤ `2` personas sin `signer_id` **no justifica el esfuerzo adicional**. |

---

## 7. Estado Actualizado de la Compuerta Temprana 3.1 (`G31-01` – `G31-07`)

> **Estado global de la Compuerta 3.1:** **BLOQUEADA.** Esta inspección no abre la compuerta ni habilita capturas reales ni descargas de muestras.

| ID | Requisito original | Estado actualizado | Evidencia aportada en Prompt 10.2 | Acción pendiente para cierre |
| :---: | :--- | :---: | :--- | :--- |
| **`G31-01`** | Disponibilidad de datasets públicos LSEC | **Documentado (concluyente)** | Confirmado sobre metadatos oficiales de Zenodo `21627229`: único corpus LSEC abierto tiene solo `2` participantes, máx. `8` videos/clase (`308/617` con `1`) y `signer_id` vacío en `lexical_level`. | Aprobación humana formal de **Plan B** (o Plan C con núcleo Plan B) cerrando la búsqueda de fuente pública principal. |
| **`G31-02`** | Licencias, derechos sobre muestras y restricciones legales | **Documentado para Zenodo** | Verificados `LICENSE.md` (`CC-BY-4.0`), `ACCESS_AND_ETHICS.md` y `CONSENT_STATUS.md` (`2/2` consentimientos con uso ML/IA y contacto `arubio5@indoamerica.edu.ec`; sin código de comité de ética). | Si se aprueba Plan B exclusivo, registrar descarte de Zenodo y enfocar el control legal en `G31-06`/`G31-07`. |
| **`G31-03`** | Compatibilidad lingüística (LSEC estática) | **Documentado (insuficiente en Zenodo)** | Confirmado que `sentence_level` son oraciones continuas y `lexical_level` no clasifica señas estáticas/dinámicas ni justifica descargar `12,9 GB`. | Validación del vocabulario estático definitivo (`10–15` señas) con `ESP01` (`G31-05`). |
| **`G31-04`** | Identificación de participantes en fuentes públicas | **Documentado (bloqueante en Zenodo)** | Confirmado en `PROVENANCE.md` y `DATA_DICTIONARY.md` que `signer_id` está vacío en el `100 %` de los `1.142` videos léxicos (y solo hay `2` firmantes totales). | Confirmar formalmente descarte de Zenodo para `val`/`test` (`RN16`) y uso de `PART-XXXX` en Plan B. |
| **`G31-05`** | Validación del vocabulario preliminar por `ESP01` | **Bloqueado** | Sin cambios (ninguna clase aprobada lingüísticamente sin `ESP01`). | Dictamen/acta firmada por especialista acreditado en LSEC (`ESP01`). |
| **`G31-06`** | Validación jurídica LOPDP (Ecuador) | **Bloqueado** | Sin cambios (no se declara cumplimiento jurídico definitivo). | Revisión jurídica/institucional de aviso de privacidad y consentimiento informado propios. |
| **`G31-07`** | Definición del Responsable del Tratamiento | **Bloqueado** | Sin cambios (sin inventar datos institucionales). | Designación formal del Responsable del Tratamiento académico y canal ARCO+P. |
