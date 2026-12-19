# Ficha de Revisión y Aprobación del Tutor o Responsable Institucional

> **Estado:** **BORRADOR IMPRIMIBLE PENDIENTE DE REVISIÓN Y FIRMA.**  
> **Nota legal obligatoria:** La aprobación académica del tutor respalda la viabilidad metodológica y docente del prototipo, pero **no sustituye automáticamente** la validación lingüística de `ESP01` (`G31-05`), la revisión jurídica/ética LOPDP (`G31-06`) ni la designación formal del Responsable del Tratamiento (`G31-07`) que corresponda según la normativa interna de la universidad.

---

## 1. Identificación del Proyecto
- **Título oficial:** *Desarrollo de una aplicación inteligente para el reconocimiento de señas estáticas de la Lengua de Señas Ecuatoriana (LSEC) mediante visión artificial y aprendizaje automático.*
- **Nombre y naturaleza:** **Signa AI** — Prototipo funcional académico universitario (sin fines comerciales ni certificación de producción).
- **Estudiante(s) / Carrera / Universidad:** `[Por completar manualmente]`
- **Tutor/a o responsable institucional:** `[Por completar manualmente]`

---

## 2. Justificación de Adopción Técnica del Plan B (Recopilación Propia Autorizada)
La auditoría documental y técnica de fuentes existentes (documentos `25`, `26` y `27`, línea base `8ad2e99`) confirmó que ningún dataset público actual satisface los requisitos científicos del proyecto:
- **Sign Language MNIST (Kaggle):** representa **ASL** (`RN01`), no LSEC, y sus recortes `28×28` en escala de grises son incompatibles con MediaPipe `HandLandmarker`.
- **AI-Ready Ecuadorian Sign Language Corpus (Zenodo `21627229`):** inspección verificada de `lsec_metadata_1.0.0.zip` (`83.608` B, MD5 confirmado) demostró que `lexical_level` (`617` clases, `1.142` videos) tiene solo **`2` participantes totales**, **`signer_id` vacío en el `100 %` de los videos léxicos**, `308/617` clases con `1` solo video y un máximo de `8` videos en la clase más numerosa; impide partición independiente por firmante (`RN16`). No se descargarán sus archivos de video (`12,9 GB` / `2,8 GB`).
- **Otras fuentes (LACCEI 2025, EPN 2026, Roboflow comunitario, CONADIS/FENASEC):** privadas sin repositorio abierto, keypoints incompatibles/aumentados, solo 5 vocales o sin autenticidad LSEC ni trazabilidad de participantes.

Por ello se adopta el **Plan B** (`Signa AI LSEC Dataset v1` / `signa_lsec_dataset_v1`) como estrategia técnica principal, manteniendo el Plan C únicamente como ampliación futura condicionada.

---

## 3. Alcance Metodológico, Participantes y Privacidad
- **Vocabulario propuesto:** 14 señas estáticas candidatas (`A, E, I, O, U, B, C, D, L, V, 1, 3, 4, 5`) con núcleo inicial sugerido de **10 clases**, **estrictamente condicionado a validación firmada por `ESP01` (`G31-05`)**.
- **Participantes previstos:** escenario mínimo exploratorio de **6 adultos ($\ge 18$ años)** × 2 sesiones × 6 repeticiones independientes × 10 clases = **`720` muestras válidas** (`4` participantes / `480` muestras para desarrollo; `2` participantes / `240` muestras para prueba independiente hold-out), más ejemplos negativos OOD separados por participante; escenario ampliado opcional de `12–15` adultos si hay disponibilidad.
- **Metodología de captura y separación anti-fuga:** captura local determinista con cámara + MediaPipe `HandLandmarker 1.4.0` + contrato activo `signa_lsec_features_v2` (`132 float32`); regreso obligatorio a posición neutra entre repeticiones (prohibido contar fotogramas consecutivos); partición estricta por participante (`GroupKFold` / `StratifiedGroupKFold`) sin tocar el bloque de prueba para ajustar hiperparámetros o umbrales.
- **Privacidad (LOPDP – Ecuador):** almacenamiento exclusivo de **vectores numéricos de `132 float32`** con código seudonimizado `PART-XXXX` (sin fotos, rostros ni videos crudos por defecto), advirtiendo que son datos seudonimizados (no automáticamente anónimos), con consentimiento granular, revocable y registro de identidad custodiado por separado.

---

## 4. Definición Institucional y Autorizaciones Aplicables *(marcar/completar)*
- **Responsable del Tratamiento designado (`G31-07`):** ________________________________________________
- **Canal oficial ARCO+P:** ________________________________________________
- **Autorizaciones institucionales adicionales requeridas por la universidad:**
  - [ ] Aval de dirección de carrera / coordinación académica
  - [ ] Revisión de Comité de Ética o comité de investigación (si aplica)
  - [ ] Revisión jurídica de textos de privacidad y consentimiento (`G31-06`)
  - [ ] Validación lingüística del vocabulario por `ESP01` (`G31-05`)
  - [ ] Otra: ________________________________________________

---

## 5. Observaciones y Resolución Académica

- **Resolución:** [ ] Aprobado en el ámbito académico &nbsp;&nbsp; [ ] Aprobado con observaciones &nbsp;&nbsp; [ ] Requiere ajustes
- **Observaciones:**
  > ________________________________________________________________________________  
  > ________________________________________________________________________________
- **Fecha:** ____ / ____ / 20____ &nbsp;&nbsp;&nbsp;&nbsp; **Firma del tutor / responsable institucional:** _____________________________
