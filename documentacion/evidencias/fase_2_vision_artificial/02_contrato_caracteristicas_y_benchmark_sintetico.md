# Evidencia Técnica 02 – Contrato `signa_lsec_features_v1`, Benchmark Sintético y Regresión (Entrega 2.3)

**Proyecto:** Signa AI  
**Fecha:** 2026-12-18  
**Línea base:** `0fad2ed` (+ `221c564`)  
**Nota de privacidad:** Evidencia 100 % técnica y sintética; contiene **0 datos personales, 0 imágenes y 0 señas reales de LSEC**.

---

## 1. Contrato Versionado Verificado

- **Archivo:** `src/features/recognition/vision/featureContract.v1.json`
- **Versión:** `signa_lsec_features_v1` · **Dimensión:** `133` · **Tipo:** `float32` (`Float32Array`)
- **Composición:** `Left` (`0..62`, 63) + `Right` (`63..125`, 63) + `PresenceMask` (`126..127`, 2) + `InterManual` (`128..132`, 5) = **`133`**.
- **Casos de referencia para paridad futura Python/TS:** `tests/fixtures/feature_extraction_reference_v1.json` (`SYN-01` a `SYN-06`, tolerancia `1e-5`, origen `SYNTHETIC_GEOMETRIC_ONLY`).

---

## 2. Micro-Benchmark Sintético de Extracción (`extractHandFeatures`)

- **Metodología:** `1.000` iteraciones de calentamiento + `10.000` iteraciones medidas individualmente con `performance.now()` sobre `src/features/recognition/vision/featureExtractor.ts`.
- **Entorno:** Node.js `v26.13.0`, Windows `win32 x64`.
- **Alcance:** mide exclusivamente el costo CPU de la extracción y normalización en TypeScript sobre datos geométricos sintéticos (independiente de la latencia de MediaPipe y del hardware de cámara física).

| Escenario sintético | Iteraciones | Total (`ms`) | Promedio (`µs`) | Mediana (`µs`) | p95 (`µs`) | p99 (`µs`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `1_hand_synthetic` (`SYN-01`) | `10.000` | `16.05 ms` | **`1.605 µs`** (`0.0016 ms`) | `1.200 µs` | `1.900 µs` | `3.800 µs` |
| `2_hands_synthetic` (`SYN-02`) | `10.000` | `18.78 ms` | **`1.878 µs`** (`0.0019 ms`) | `1.600 µs` | `2.400 µs` | `4.500 µs` |

---

## 3. Resultados Reales de Regresión Completa

| Verificación | Comando | Resultado | Detalle |
| :--- | :--- | :-: | :--- |
| TypeScript estricto | `npm run typecheck` | **Aprobado (0 errores)** | Incluye `featureContract.v1.json`, `features.ts`, `featureExtractor.ts`, hook y UI |
| ESLint + `jsx-a11y` | `npm run lint` | **Aprobado (0 errores, 0 warnings)** | — |
| Formato Prettier | `npm run format:check` | **Aprobado (100 %)** | — |
| Pruebas unitarias y estáticas (Vitest `4.1.12`) | `npm run test` | **9 archivos, 61/61 aprobadas (`5.97 s`)** | 53 pruebas anteriores conservadas + **8 bloques en `FeatureExtractor.test.ts`** cubriendo las 18 condiciones solicitadas y los 6 fixtures sintéticos |
| Compilación producción | `npm run build` | **Aprobado (`3.10 s`)** | `index.html 1.44 kB`, CSS `45.21 kB`, JS `407.29 kB`, chunk diferido `vision_bundle 145.73 kB` |
| Playwright E2E con `.env.local` | `npm run test:e2e` | **7/7 aprobadas (`29.7 s`)** | Incluye verificación de «Reconocimiento de señas pendiente» e indicador discreto de extracción sin coordenadas |
| Playwright E2E sin Supabase | `npm run test:e2e` (sin vars en proceso) | **7/7 aprobadas (`18.0 s`)** | `.env.local` intacto en disco; 0 peticiones externas no autorizadas |
| Auditoría de dependencias | `npm audit` / `--omit=dev` | **0 vulnerabilidades** | 0 dependencias nuevas instaladas en esta entrega |
