# Especificación del Formato del Dataset (`Signa AI LSEC Dataset v1`)

> **Identificador técnico propuesto:** `signa_lsec_dataset_v1` *(versión SemVer futura `1.0.0` al congelar muestras reales; actualmente **NO existe como conjunto de muestras reales** ni está publicado).*  
> **Separación de versiones:**
> - **Dataset:** `signa_lsec_dataset_v1` (contenido de muestras y particiones).
> - **Contrato de características:** `signa_lsec_features_v2` (`132 float32`, inmutable durante v1).
> - **Modelo futuro:** `signa_lsec_model_v1.x.y` (artefacto ONNX en Fase 4–5).

---

## 1. Estructura de Archivos del Paquete de Entrenamiento (Separado de Identidades)
```text
signa_lsec_dataset_v1/
├── samples_features.csv          # Características numéricas + metadatos seudonimizados
├── dataset_manifest.json         # Manifiesto versionado (esquema, conteos, splits, SHA-256)
└── checksums.sha256              # Verificación de integridad de archivos
```
> **Separación física obligatoria (LOPDP):** Los nombres reales, documentos de identidad y consentimientos firmados **jamás** entran en esta carpeta ni en Git; se custodian en registro confidencial físico/cifrado aparte vinculado únicamente mediante `PART-XXXX`.

---

## 2. Esquema del Archivo CSV (`samples_features.csv`)
Codificación **UTF-8 sin BOM**, delimitador coma (`,`), saltos de línea `\n` (RFC 4180), encabezado obligatorio en fila 1 (`141` columnas totales = `9` metadatos + `132` características):

| Columna | Tipo | Descripción y regla de validación |
| :--- | :--- | :--- |
| `sample_id` | `string` | Identificador único estable (p. ej. `SIGNA_V1_000001`). |
| `participant_id` | `string` | Código seudonimizado (`^PART-[0-9]{4}$`). Prohibido PII. |
| `session_id` | `string` | Identificador de sesión (`^S[0-9]{2}$`, p. ej. `S01`, `S02`). |
| `repetition_id` | `integer` | Número entero positivo de repetición independiente (`1..N`). |
| `class_id` | `string` | Código oficial aprobado por `ESP01` (p. ej. `LSEC_A`, `LSEC_5` o `OOD_REST`). |
| `hand_used` | `enum` | `left`, `right` o `both` (coherente con `[has_left, has_right]` en `f126..f127`). |
| `feature_schema_version` | `string` | Valor fijo obligatorio: `signa_lsec_features_v2`. |
| `detector_version` | `string` | Versión exacta del detector (p. ej. `mediapipe_tasks_vision_1.4.0_hand_landmarker_float16`). |
| `quality_status` | `enum` | `verified_live`, `verified_esp01`, `pending_linguistic_review` o `rejected`. |
| `f000` a `f131` | `float32` | Vector determinista exacto de `132` valores finitos (`!NaN && !Infinity`). |

### Mapeo exacto de `f000` a `f131` (derivado de `featureContract.v2.json`)
- **`f000` – `f062` (`63`):** Mano izquierda (`Left`), 21 landmarks en orden `(x, y, z)` normalizados por muñeca `0` y escala rígida de palma `s_L` (`0.0` si ausente).
- **`f063` – `f125` (`63`):** Mano derecha (`Right`), 21 landmarks en orden `(x, y, z)` normalizados por muñeca `0` y escala rígida de palma `s_R` (`0.0` si ausente).
- **`f126` – `f127` (`2`):** Máscara explícita de presencia `[has_left, has_right]` $\in \{0, 1\}^2$.
- **`f128` – `f131` (`4`):** Relación intermanual (`0.0` si 0 o 1 mano): `f128 = delta_wrist_x`, `f129 = delta_wrist_y`, `f130 = wrist_distance_xy_norm`, `f131 = scale_ratio_right_over_left`.

---

## 3. Reglas Técnicas de Integridad, Compatibilidad Python y Eliminación
- **Representación numérica y compatibilidad Python:** serializar cada valor `f000`–`f131` con precisión suficiente para reconstruir exactamente el `float32` (p. ej. `Number(Math.fround(v)).toFixed(7)` o formato científico corto), cargable directamente en Python con `pandas.read_csv(..., dtype={f"f{i:03d}": "float32" ...})` y validable contra `feature_extraction_reference_v2.json` ($\le 10^{-5}$).
- **Validación de valores finitos y coherencia:** rechazar al exportar/cargar cualquier fila con `NaN`, `Infinity`, campos vacíos, `feature_schema_version !== "signa_lsec_features_v2"`, o incoherencia entre `hand_used` y `f126`/`f127`.
- **Detección de duplicados:** calcular un hash por fila sobre `(f000..f131)` y verificar distancia euclidiana mínima entre repeticiones consecutivas de la misma sesión (`||v_a - v_b||_2 < 1e-4` activa alerta de fotograma repetido/duplicado).
- **Manifiesto JSON (`dataset_manifest.json`) y hashes:** registra `dataset_id`, `dataset_version` (SemVer), `feature_schema_version`, `detector_version`, `created_at`, `class_catalog`, conteos agregados por clase/participante/mano, asignación explícita de participantes por partición (`development_participants`, `test_holdout_participants`, `ood_val_participants`, `ood_test_participants`) y `sha256` exacto de `samples_features.csv`.
- **Eliminación ante revocación (`RN20`):** filtrar todas las filas donde `participant_id == PART-XXXX`, eliminar la copia anterior del CSV, emitir una nueva versión SemVer (p. ej. `v1.1.0`), regenerar `dataset_manifest.json` y `checksums.sha256`, y registrar el evento de depuración sin conservar copias ocultas de las muestras revocadas.
