# 14. Plan de Desarrollo Incremental

**Proyecto:** Signa AI  
**Metodología:** Desarrollo incremental organizado por fases y entregas independientes.  
**Regla de gobernanza:** **Ninguna entrega ni fase puede iniciar sin revisión y aprobación formal de la entrega o fase anterior.**

---

## 1. Análisis de Dependencias, Priorización del Núcleo y Ajustes de Auditoría

Se analizaron las Fases 0 a 8 y sus entregas propuestas. Se **mantiene la estructura aprobada de Fases 0 a 8**, incorporando **tres controles estratégicos de secuencia** derivados de la auditoría de Fase 0 para reducir riesgos de retrabajo y **priorizar el reconocimiento inteligente como funcionalidad central del proyecto**:

1. **Compuerta Temprana Obligatoria de Disponibilidad de Datos LSEC (`3.1` adelantada en coordinación):** **Sí es estrictamente necesario verificar tempranamente la disponibilidad real de datos LSEC, el enlace con `ESP01` y el vocabulario definitivo de 15–30 señas** antes de invertir esfuerzo en módulos secundarios (plataforma educativa, paneles avanzados de progreso o administración extensa). Por ello, la auditoría de fuentes públicas (`3.1`) y la validación del vocabulario + revisión jurídica LOPDP deben ejecutarse **inmediatamente tras aprobar Fase 0 (en paralelo a las entregas fundacionales `1.1–1.2`)**, actuando como compuerta obligatoria antes de abrir la captura (`3.2`).
2. **Priorización de la Ruta Crítica del Reconocimiento Inteligente (`Fases 1 base → 2 → 3 → 4 → 5`):** El esfuerzo de ingeniería prioriza llegar lo antes posible a un **reconocimiento estático local funcional, estable y evaluado** (Fases 2, 3, 4 y 5). La Plataforma Educativa (`Fase 6`) se desarrolla como módulo secundario una vez validado el núcleo de reconocimiento (`5.2`).
3. **Dependencia técnica `Entrega 2.3` → `Entrega 3.2` y `3.4`:** El módulo de captura (`3.2`) reutiliza exactamente el extractor (`2.2`) y el esquema canónico `v1` de 133 características (`2.3`), por lo que la Fase 2 debe estar aprobada antes de capturar la primera muestra propia.

### Diagrama de Dependencias entre Fases (Con Compuerta Temprana LSEC)

```mermaid
flowchart LR
    F0["Fase 0\nIngenieria de Requisitos\n(AUDITADA)"] --> G31["Compuerta Temprana (3.1)\nAuditoria Fuentes LSEC +\nVocabulario ESP01 + LOPDP"]
    F0 --> F1["Fase 1\nFundaciones Minimas\n(1.1, 1.2, 1.3)"]
    F1 --> F2["Fase 2\nMotor Vision Artificial\n(2.1, 2.2, 2.3)"]
    G31 --> F2
    G31 --> F3["Fase 3\nDataset Hibrido\n(3.2, 3.3, 3.4)"]
    F2 --> F3
    F3 --> F4["Fase 4\nEntrenamiento IA\n(4.1, 4.2, 4.3, 4.4)"]
    F4 --> F5["Fase 5 - NUCLEO CENTRAL\nReconocimiento Inteligente\n(5.1, 5.2, 5.3, 5.4)"]
    F5 --> F7["Fase 7\nFuncionamiento Offline\n(7.1, 7.2, 7.3, 7.4)"]
    F5 --> F6["Fase 6 - SECUNDARIA\nPlataforma Educativa\n(6.1, 6.2, 6.3)"]
    F6 --> F8["Fase 8\nValidacion y Despliegue\n(8.1 a 8.5)"]
    F7 --> F8
```

---

## 2. Desglose Detallado por Fase y Entrega

### Fase 0 – Ingeniería de Requisitos *(En ejecución / Entrega actual)*
- **Alcance:** Análisis, requisitos funcionales/no funcionales, actores, casos de uso, reglas de negocio, arquitectura, modelo de datos, estrategias de dataset/IA/seguridad/UX/investigación, plan incremental, matriz de trazabilidad y riesgos.
- **Criterios de aceptación:** Los 16 documentos en `documentacion/` completos, coherentes entre sí, sin código fuente ni datos ficticios, y aprobados formalmente por la dirección del proyecto.
- **Evidencias verificables:** Carpeta `documentacion/` con archivos `01` a `16` y acta/aprobación formal de Fase 0.

---

### Fase 1 – Fundaciones del Sistema

#### Entrega 1.1: Estructura frontend e identidad visual
- **Dependencias:** Aprobación formal de Fase 0.
- **Alcance:** Inicialización controlada de React + TypeScript + Vite + Tailwind + React Router + Lucide; sistema de diseño accesible (paleta WCAG 2.2 AA, tipografía, componentes base accesibles); maquetación inicial de navegación, página de inicio y layout responsivo.
- **Criterios de aceptación:** Compilación TypeScript estricta sin errores; navegación completa por teclado; contraste WCAG 2.2 AA en componentes base; diseño responsivo 360 px – 1920 px.
- **Pruebas:** Pruebas de renderizado/componentes, auditoría Lighthouse Accessibility y axe-core inicial.
- **Riesgos:** Inconsistencias tempranas de contraste o foco si no se centralizan tokens de diseño.
- **Evidencias:** Capturas desktop/móvil, reporte de linter/build y reporte axe-core/Lighthouse.

#### Entrega 1.2: Base de datos y backend
- **Dependencias:** Entrega 1.1 (o en paralelo coordinado tras Fase 0).
- **Alcance:** Configuración de entornos separados (dev/prod) en Supabase; creación de las 21 tablas del modelo lógico (`08_modelo_datos.md`); configuración de buckets (`recursos-educativos`, `modelos-ia`, `muestras-privadas`); migraciones versionadas.
- **Criterios de aceptación:** Todas las tablas creadas con PK, FK, restricciones de integridad y RLS habilitado por defecto; buckets privados inaccesibles públicamente; cero secretos en repositorio.
- **Pruebas:** Validación de migraciones limpias, pruebas de restricciones (ej. rechazo de participante menor de edad, unicidad de modelo activo).
- **Riesgos:** Configuración accidental de bucket público o exposición de `service_role`.
- **Evidencias:** Scripts de migración versionados, diagrama real generado del esquema y checklist de verificación de buckets/entornos.

#### Entrega 1.3: Privacidad, autenticación y control de acceso
- **Dependencias:** Entregas 1.1 y 1.2.
- **Alcance:** Modal inicial de aviso de privacidad (`CU01`), acceso abierto sin registro (`RF02`), registro `APR01` (`CU09`), inicio/cierre de sesión (`CU10`, `CU21`), políticas RLS por rol (`USU01`, `APR01`, `ESP01`, `ADM01`), paneles base protegidos, módulo inicial de derechos ARCO+P (`CU20`) y auditoría administrativa.
- **Criterios de aceptación:** Aceptar aviso no activa cámara; registro asigna estrictamente `APR01`; intento de escalamiento de privilegios bloqueado por RLS en servidor; auditoría *append-only* verificada.
- **Pruebas:** Pruebas de seguridad por rol contra la API de Supabase, pruebas E2E de flujos de auth y privacidad.
- **Riesgos:** Políticas RLS excesivamente permisivas o recursivas.
- **Evidencias:** Matriz de pruebas RLS aprobadas (0 fallos), evidencia de flujos auth y modal accesible por teclado.

---

### Fase 2 – Motor de Visión Artificial

#### Entrega 2.1: Integración de cámara
- **Dependencias:** Entrega 1.3 (modal de privacidad obligatorio previo).
- **Alcance:** `CameraController` con `getUserMedia({ video: true, audio: false })`, indicador persistente de cámara activa, selector frontal/trasera, detención automática al cambiar de ruta y manejo de todos los errores de hardware/permisos (`CU02`).
- **Criterios de aceptación:** Cámara nunca se activa automáticamente tras `CU01`; al apagar/salir se detienen todas las pistas; mensajes claros ante permiso denegado o cámara inexistente.
- **Pruebas:** Pruebas funcionales con cámara real, permisos denegados y cambio de cámara en móvil.
- **Riesgos:** Variaciones en restricciones de cámara en Safari iOS.
- **Evidencias:** Registro de pruebas multi-navegador y verificación de liberación de `MediaStream`.

#### Entrega 2.2: Detección de manos
- **Dependencias:** Entrega 2.1.
- **Alcance:** Integración local de `@mediapipe/tasks-vision` (`HandLandmarker`) sirviendo archivos WASM y `hand_landmarker.task` desde activos locales; soporte de 1 o 2 manos; dibujo opcional en canvas; detección de baja iluminación y mano parcialmente visible; control adaptativo de FPS.
- **Criterios de aceptación:** 0 peticiones a CDN externos en tiempo de ejecución; ≥ 15 FPS en escritorio y ≥ 10 FPS en móvil gama media; aviso ante ausencia de manos o baja luz.
- **Pruebas:** Pruebas de rendimiento (FPS/CPU) en escritorio y móvil; verificación de tráfico de red (0 envíos de video).
- **Riesgos:** Sobrecarga de CPU en móviles antiguos o conflictos de cabeceras COOP/COEP si se activa WASM multihilo.
- **Evidencias:** Capturas con/sin landmarks, tabla de FPS en dispositivos de prueba y captura de panel Network sin salidas externas.

#### Entrega 2.3: Extracción y normalización de características
- **Dependencias:** Entrega 2.2.
- **Alcance:** Implementación en TypeScript y en Python del esquema canónico `v1` de normalización (traslación a muñeca, escala, ordenamiento Izquierda/Derecha, banderas de presencia, validación anti-`NaN`) y suite compartida de pruebas de paridad.
- **Criterios de aceptación:** Paridad numérica exacta (diferencia ≤ $10^{-5}$) entre Python y TypeScript sobre un conjunto de vectores de referencia; invarianza verificada a traslación y escala.
- **Pruebas:** Pruebas unitarias automatizadas en Vitest/Jest y Pytest con fixtures compartidos JSON.
- **Riesgos:** Desfase sutil en orden de coordenadas o inversión espejo de cámara frontal (`handedness`).
- **Evidencias:** Reporte de 100% pruebas unitarias y de paridad aprobadas.

---

### Fase 3 – Dataset Híbrido

#### Entrega 3.1: Identificación de fuentes públicas compatibles y validación del vocabulario LSEC
- **Dependencias:** Aprobación jurídica/ética preliminar y apoyo de `ESP01`; puede coordinarse en paralelo con Fase 2.
- **Alcance:** Inspección directa de *AI-Ready Ecuadorian Sign Language Corpus* (Zenodo CC BY 4.0) y búsqueda complementaria verificable; validación con `ESP01` del vocabulario definitivo de **15 a 30 señas estáticas de LSEC**; decisión formal Plan A vs. Plan B.
- **Criterios de aceptación:** Acta formal del vocabulario LSEC (15–30 clases) firmada/aprobada con justificación lingüística y técnica estática por cada seña; dictamen de compatibilidad y licencia de fuentes públicas.
- **Pruebas:** Auditoría documental de licencias y revisión de muestra de clases por `ESP01`.
- **Riesgos:** Insuficiencia de señas estáticas utilizables en fuentes públicas (mitigado por Plan B).
- **Evidencias:** Catálogo inicial aprobado de 15–30 señas y reporte de auditoría de fuentes públicas.

#### Entrega 3.2: Módulo de captura de muestras
- **Dependencias:** Entregas 1.3, 2.3 y 3.1 + validación jurídica del Consentimiento Informado.
- **Alcance:** Flujos `CU22` (registro de `PAR01` adulto ≥ 18 años + consentimientos granulares + código `PART-XXXX`) y `CU14` (sesiones de captura supervisadas por `ESP01`, almacenamiento de landmarks JSON y, solo si consentido, imagen privada con validación MIME/tamaño).
- **Criterios de aceptación:** Bloqueo estricto si falta consentimiento o edad < 18; captura funcional con filtros de calidad (21 puntos, sin bordes, anti-duplicado inmediato); cero PII en `muestras_entrenamiento`.
- **Pruebas:** Pruebas funcionales y de seguridad (intento de captura por `APR01` denegado; intento de subir imagen sin consentimiento específico bloqueado).
- **Riesgos:** Baja diversidad de iluminación/dispositivos durante sesiones de captura.
- **Evidencias:** Bitácora de sesiones piloto supervisadas y conteo de muestras recolectadas por participante/clase.

#### Entrega 3.3: Etiquetado y validación
- **Dependencias:** Entrega 3.2.
- **Alcance:** Cola de validación para `ESP01` (`CU15`), visualización de esqueleto de landmarks + URL firmada temporal si hay imagen privada, aprobación/reetiquetado/rechazo con motivo y auditoría de concordancia inter-evaluador (si ≥ 2 especialistas).
- **Criterios de aceptación:** 100% de las muestras destinadas a entrenamiento revisadas por `ESP01`; URLs firmadas con expiración ≤ 15 min; motivos registrados en cada rechazo.
- **Pruebas:** Pruebas de flujo de validación, expiración de URLs y cálculo de Kappa de Cohen en submuestra.
- **Riesgos:** Cuello de botella por disponibilidad de especialistas `ESP01`.
- **Evidencias:** Reporte de validación del dataset (aprobadas, rechazadas, tasa de concordancia).

#### Entrega 3.4: Preparación y versionamiento del dataset
- **Dependencias:** Entrega 3.3.
- **Alcance:** Integración de fuentes públicas verificadas (si aplica) y propias aprobadas; deduplicación, análisis de outliers y balanceo; particionamiento estricto por participante (`train`/`val`/`test`); recolección/integración del conjunto OOD de señas desconocidas; congelamiento de versión `v1.0.0` con SHA-256 (`CU24`).
- **Criterios de aceptación:** 0 participantes compartidos entre particiones; 0 muestras sin aprobación o sin consentimiento/licencia; dataset `v1.0.0` congelado y reproducible.
- **Pruebas:** Script automatizado de auditoría de fuga (*leakage check*), integridad y distribución por clase/participante.
- **Riesgos:** Desbalance severo o pocos participantes en `test`.
- **Evidencias:** Ficha técnica del dataset `v1.0.0` (*Datasheet for Datasets*) y checksum SHA-256.

---

### Fase 4 – Entrenamiento de Inteligencia Artificial

#### Entrega 4.1: Entrenamiento de modelos iniciales
- **Dependencias:** Entrega 3.4.
- **Alcance:** Pipeline reproducible en Python con semilla fija entrenando líneas base de Random Forest, SVM y MLP usando `StratifiedGroupKFold` sobre el bloque de desarrollo (sin tocar `test`).
- **Criterios de aceptación:** Scripts versionados reproducibles; 0 uso del conjunto `test` hold-out; registro de métricas de validación cruzada para los 3 algoritmos.
- **Pruebas:** Re-ejecución de verificación de reproducibilidad.
- **Riesgos:** Sobreajuste a participantes de entrenamiento o pares de señas confusos.
- **Evidencias:** Reporte comparativo de validación cruzada y código de pipeline versionado.

#### Entrega 4.2: Comparación experimental y calibración OOD
- **Dependencias:** Entrega 4.1.
- **Alcance:** Ajuste de hiperparámetros por algoritmo, estudio de ablación de características geométricas, calibración de probabilidades y optimización de umbrales de rechazo ($\tau_{conf}$, $\tau_{margen}$) sobre conjunto de calibración + OOD-Val.
- **Criterios de aceptación:** Tabla comparativa completa de los modelos candidatos (más Keras MLP solo si demuestra necesidad justificada); umbrales de rechazo definidos antes de abrir `test`.
- **Pruebas:** Curvas de calibración y análisis de compromiso FAR vs. FRR en validación.
- **Riesgos:** Alta tasa de aceptación de señas desconocidas (FAR) si las probabilidades no están calibradas.
- **Evidencias:** Informe de experimentos y justificación del modelo finalista seleccionado.

#### Entrega 4.3: Evaluación con participantes no vistos
- **Dependencias:** Entrega 4.2.
- **Alcance:** Evaluación única final sobre el conjunto `test` hold-out (participantes nunca vistos) y sobre `OOD-Test` (gestos desconocidos), generando matriz de confusión, métricas por clase y análisis de errores con `ESP01`.
- **Criterios de aceptación:** Todas las métricas definidas en `10_estrategia_inteligencia_artificial.md` calculadas y registradas honestamente en `metricas_experimentales` (sin ocultar debilidades).
- **Pruebas:** Verificación de ausencia de fuga de participantes y revisión lingüística de errores frecuentes.
- **Riesgos:** Caída de desempeño respecto a validación cruzada (si ocurre, se documenta y, si requiere nueva iteración, se amplía dataset creando `v1.1.0` sin optimizar sobre el `test` viejo).
- **Evidencias:** Reporte completo de evaluación final y matrices de confusión exportadas.

#### Entrega 4.4: Selección y exportación del modelo
- **Dependencias:** Entrega 4.3.
- **Alcance:** Exportación del `Pipeline` ganador a ONNX (`skl2onnx` con `zipmap: False`), pruebas de paridad numérica Python vs. ONNX Runtime Web, medición de peso y latencia, cálculo de SHA-256 y registro en `versiones_modelo` (`CU17`).
- **Criterios de aceptación:** Concordancia 100% en clase predicha y error probabilístico ≤ $10^{-4}$; peso ≤ 5 MB; latencia mediana ≤ 30 ms en WASM.
- **Pruebas:** Suite de paridad automatizada y benchmark en navegador.
- **Riesgos:** Operadores no soportados en proveedor GPU (mitigado usando proveedor `wasm`).
- **Evidencias:** Artefacto `.onnx`, manifiesto JSON, hash SHA-256 y reporte de paridad/benchmark.

---

### Fase 5 – Reconocimiento Inteligente

#### Entrega 5.1: Integración del modelo en navegador
- **Dependencias:** Entregas 2.3 y 4.4.
- **Alcance:** `OnnxModelRunner` con descarga verificada por SHA-256 del modelo activo desde Supabase Storage/caché local, carga en ONNX Runtime Web (`wasm`) y lectura dinámica de `manifiesto_clases.json`.
- **Criterios de aceptación:** Rechazo automático si el SHA-256 no coincide o la versión del esquema de características es incompatible; inferencia local con 0 envíos de red.
- **Pruebas:** Pruebas de integridad corrupta (hash inválido), pruebas de inferencia con vectores conocidos.
- **Riesgos:** Carga inicial lenta si el modelo excede el peso objetivo.
- **Evidencias:** Reporte de pruebas de carga/integridad y tiempos de inicialización.

#### Entrega 5.2: Reconocimiento en tiempo real
- **Dependencias:** Entrega 5.1.
- **Alcance:** Integración completa de los 12 pasos del motor (`CU03`, `CU04`): estabilizador temporal, rechazo de señas desconocidas/inciertas, indicador de confianza orientativo, anuncios `aria-live` y controles de pausa.
- **Criterios de aceptación:** Tiempo total estabilizado ≤ 1.000 ms; gestos fuera de vocabulario muestran "Seña no reconocida / Resultado incierto"; 0 persistencia cotidiana.
- **Pruebas:** Pruebas en vivo con señas válidas, transiciones rápidas y gestos desconocidos.
- **Riesgos:** Sensibilidad excesiva o lentitud en ventana de estabilización (ajustable en configuración de calibración).
- **Evidencias:** Video/registro de pruebas funcionales y auditoría de red/almacenamiento limpio.

#### Entrega 5.3: Construcción de mensajes
- **Dependencias:** Entrega 5.2.
- **Alcance:** Constructor de mensajes con confirmación manual obligatoria (`CU05`), edición, deshacer, limpiar, pantalla grande visual, copia/compartición (`CU07`) e historial voluntario *opt-in* (`CU23`).
- **Criterios de aceptación:** Ninguna seña se agrega sin confirmación del usuario; historial vacío por defecto; 100% operable por teclado.
- **Pruebas:** Pruebas E2E de composición, edición, copia, compartir y guardado/borrado voluntario.
- **Riesgos:** Diferencias de soporte de `navigator.share` entre escritorio y móvil (mitigado con fallback de copia).
- **Evidencias:** Reporte de pruebas E2E y verificación de accesibilidad.

#### Entrega 5.4: Conversión de texto a voz
- **Dependencias:** Entrega 5.3.
- **Alcance:** Adaptador `SpeechService` sobre Web Speech API (`CU06`), carga robusta `onvoiceschanged`, filtrado `es-*` priorizando voces locales offline, control de velocidad, mitigación de corte en textos largos y respaldo visual completo.
- **Criterios de aceptación:** Reproducción fluida en navegadores con voz española; indicador visual activo durante reproducción; degradación sin errores cuando no haya voces disponibles.
- **Pruebas:** Pruebas en Chrome (Windows/Android), Edge, Firefox y Safari (online y offline).
- **Riesgos:** Inconsistencia de voces nativas entre sistemas operativos.
- **Evidencias:** Matriz de pruebas TTS por navegador/SO.

---

### Fase 6 – Plataforma Educativa

#### Entrega 6.1: Biblioteca de señas
- **Dependencias:** Entregas 1.2, 1.3 y 3.1 (catálogo aprobado).
- **Alcance:** Módulo de gestión de catálogo/contenidos por `ESP01` (`CU16`) y vista pública de Biblioteca de señas (`CU11`) con búsqueda, filtros por categoría y fichas accesibles con `alt` obligatorio.
- **Criterios de aceptación:** Solo se muestran señas publicadas y validadas por `ESP01`; búsqueda/filtrado inmediato; 100% de imágenes con `alt` descriptivo.
- **Pruebas:** Pruebas funcionales, de permisos RLS y de accesibilidad.
- **Riesgos:** Retraso en producción de material gráfico limpio de referencia LSEC.
- **Evidencias:** Capturas de biblioteca y auditoría de accesibilidad.

#### Entrega 6.2: Ejercicios de práctica
- **Dependencias:** Entregas 5.2 y 6.1.
- **Alcance:** Modo de práctica guiada para `APR01` (`CU12`) reutilizando el motor de reconocimiento en vivo con pistas visuales y retroalimentación constructiva inmediata sin depender del sonido.
- **Criterios de aceptación:** Acceso exclusivo para `APR01` autenticado; retroalimentación 100% visual; 0 almacenamiento de video/landmarks del aprendiz.
- **Pruebas:** Pruebas E2E de sesión completa de práctica y control de acceso para `USU01`.
- **Riesgos:** Frustración si el umbral de práctica es demasiado estricto para principiantes (se documenta tolerancia pedagógica clara).
- **Evidencias:** Reporte de pruebas E2E y verificación de privacidad.

#### Entrega 6.3: Seguimiento del aprendizaje y paneles de métricas
- **Dependencias:** Entregas 6.2 y 4.4.
- **Alcance:** Registro de resultados y panel de progreso de `APR01` (`CU13`), más paneles administrativos de gestión de modelos (`CU17`), métricas experimentales (`CU18`) y gestión de usuarios/auditoría (`CU19`, `CU24`).
- **Criterios de aceptación:** Aislamiento estricto del progreso por usuario vía RLS; métricas experimentales muestran únicamente datos reales registrados; acciones admin auditadas.
- **Pruebas:** Pruebas de aislamiento RLS y pruebas funcionales de rollback de modelo y comparación de métricas.
- **Riesgos:** Complejidad visual de matrices de confusión en pantallas pequeñas (usar tabla desplazable accesible).
- **Evidencias:** Capturas de paneles y pruebas RLS aprobadas.

---

### Fase 7 – Funcionamiento Offline

#### Entrega 7.1: Configuración PWA
- **Dependencias:** Entrega 5.4 (y 6.3 para cobertura completa).
- **Alcance:** Configuración de `vite-plugin-pwa`, Web App Manifest completo, íconos accesibles, estrategia de Service Worker y precaché de assets de aplicación y MediaPipe locales.
- **Criterios de aceptación:** Cumple criterios de instalabilidad PWA en navegadores compatibles; actualización controlada sin interrumpir sesiones activas de cámara.
- **Pruebas:** Auditoría PWA en Lighthouse y pruebas de instalación en escritorio y Android.
- **Riesgos:** Caché obsoleta tras despliegue de nuevas versiones (mitigado con versionamiento de caché y aviso de actualización).
- **Evidencias:** Reporte Lighthouse PWA y captura de instalación.

#### Entrega 7.2: Almacenamiento local de recursos
- **Dependencias:** Entrega 7.1.
- **Alcance:** Implementación de Dexie.js (IndexedDB) para almacenar el manifiesto y artefacto ONNX activo (verificado SHA-256), catálogo básico de biblioteca, preferencias, historial voluntario y cola de sincronización diferida de progreso para `APR01`.
- **Criterios de aceptación:** Peso total offline optimizado (meta ≤ 35 MB); estado "Listo sin conexión" visible; botón de limpieza de caché funcional.
- **Pruebas:** Inspección de IndexedDB y Cache Storage; pruebas de sincronización al reconectar.
- **Riesgos:** Políticas de expulsión de almacenamiento en Safari iOS tras inactividad prolongada (se maneja verificando disponibilidad de caché al arrancar).
- **Evidencias:** Medición de cuota local y pruebas de sincronización idempotente.

#### Entrega 7.3: Inferencia offline
- **Dependencias:** Entrega 7.2.
- **Alcance:** Validación integral de `CU08` (reconocimiento estático, constructor de mensajes, biblioteca en caché y TTS local con red completamente desactivada) + degradación elegante de funciones cloud.
- **Criterios de aceptación:** Arranque y reconocimiento 100% funcionales en modo avión tras primera carga; funciones que requieren red bloqueadas limpiamente con aviso claro.
- **Pruebas:** Pruebas reales en modo avión en escritorio y teléfono móvil.
- **Riesgos:** Recursos externos inadvertidos (ej. fuentes Google Fonts) que bloqueen carga offline — **prevención:** alojar fuentes e íconos localmente.
- **Evidencias:** Evidencia de ejecución en modo avión con panel Network en 0 peticiones externas.

#### Entrega 7.4: Pruebas de compatibilidad
- **Dependencias:** Entrega 7.3.
- **Alcance:** Matriz exhaustiva de compatibilidad entre navegadores (Chrome Windows/Android, Edge Windows, Firefox Desktop, Safari macOS/iOS) cubriendo cámara, MediaPipe, ONNX WASM, TTS y PWA offline.
- **Criterios de aceptación:** Comportamiento verificado y documentado en todos los navegadores objetivo, incluyendo mitigaciones de respaldo para limitaciones conocidas.
- **Pruebas:** Ejecución sistemática de checklist multi-navegador y multi-dispositivo.
- **Riesgos:** Incompatibilidades específicas de iOS WebKit con PWA/TTS.
- **Evidencias:** Informe oficial de matriz de compatibilidad firmada.

---

### Fase 8 – Validación y Despliegue

#### Entrega 8.1: Pruebas funcionales integrales
- **Dependencias:** Fases 6 y 7 completas.
- **Alcance:** Ejecución completa del plan de pruebas funcionales y E2E cubriendo `CU01`–`CU24`, `RF01`–`RF32` y `RN01`–`RN22`.
- **Criterios de aceptación:** 100% de casos críticos aprobados; 0 defectos severos o bloqueantes abiertos.
- **Evidencias:** Reporte de ejecución de pruebas trazado contra `15_matriz_trazabilidad.md`.

#### Entrega 8.2: Pruebas de seguridad y privacidad
- **Dependencias:** Entrega 8.1.
- **Alcance:** Auditoría de políticas RLS por rol, verificación de buckets privados y URLs firmadas, escaneo de secretos, validación de cabeceras HTTPS/CSP, comprobación de cero persistencia en reconocimiento cotidiano y verificación de flujos ARCO+P.
- **Criterios de aceptación:** 0 vulnerabilidades críticas/altas; 0 filtraciones de datos de cámara; cumplimiento verificado de checklist LOPDP aprobado jurídicamente.
- **Evidencias:** Informe de auditoría de seguridad y privacidad.

#### Entrega 8.3: Evaluación experimental de desempeño en producción piloto
- **Dependencias:** Entregas 8.1 y 8.2.
- **Alcance:** Consolidación de resultados de modelos con participantes no vistos, pruebas de campo en dispositivos reales (latencia, FPS, batería/memoria, rechazo OOD en entorno real).
- **Criterios de aceptación:** Resultados reportados con total transparencia estadística junto a limitaciones observadas.
- **Evidencias:** Informe experimental consolidado.

#### Entrega 8.4: Evaluación de usabilidad y accesibilidad
- **Dependencias:** Entrega 8.2.
- **Alcance:** Sesiones piloto controladas con usuarios reales y especialistas (`13_metodologia_investigacion.md`), aplicación de tareas y SUS accesible, más auditoría final WCAG 2.2 Nivel AA (automática + manual con teclado y lector de pantalla).
- **Criterios de aceptación:** 0 violaciones críticas/serias WCAG 2.2 AA; resultados de SUS, completitud de tareas y retroalimentación cualitativa documentados íntegramente.
- **Evidencias:** Informe de usabilidad (SUS + tareas) e informe de conformidad WCAG 2.2 AA.

#### Entrega 8.5: Documentación final y despliegue
- **Dependencias:** Entregas 8.1 a 8.4 aprobadas.
- **Alcance:** Despliegue en entorno de producción académico (HTTPS, entornos separados, respaldos), manual de usuario accesible, manual técnico/operativo, memoria académica final y cierre formal del proyecto.
- **Criterios de aceptación:** Aplicación desplegada operativa, documentación sincronizada con la versión entregada y acta de aceptación final.
- **Evidencias:** URL de producción verificada, paquete de documentación técnica/académica y acta de cierre.

---

## 3. Matriz Consolidada de Criterios de Aprobación de Paso por Entrega

Ninguna entrega se considera cerrada hasta verificar su compuerta de aprobación y recibir visto bueno formal:

| Entrega | Criterio mínimo obligatorio de aprobación (Go / No-Go) |
|---|---|
| **Fase 0** | 16 documentos + `17_auditoria_fase_0.md` sin hallazgos críticos abiertos y aprobación formal del responsable del proyecto. |
| **1.1** | Build TypeScript estricto con 0 errores, tokens WCAG 2.2 AA verificados (axe-core 0 errores críticos) y layout responsivo 360–1920 px. |
| **1.2** | 21 tablas migradas con RLS activo en todas, 3 buckets configurados (`muestras-privadas` 100% privado), 0 secretos en Git y entornos dev/prod separados. |
| **1.3** | Modal de privacidad sin auto-cámara, registro forzado a `APR01`, matriz RLS negativa con 0 accesos indebidos y auditoría *append-only*. |
| **2.1** | Control manual de cámara con parada inmediata de `MediaStream`, soporte frontal/trasera y manejo accesible de errores/permisos. |
| **2.2** | `HandLandmarker` ejecutando 100% desde WASM/`.task` local (0 CDN, 0 envío de video) con ≥ 15 FPS escritorio / ≥ 10 FPS móvil gama media. |
| **2.3** | Paridad numérica Python vs. TypeScript ≤ $10^{-5}$ sobre el Esquema `v1` (133 variables: intra-mano + presencia + relación espacial inter-manual). |
| **3.1** | Dictamen técnico de fuentes públicas LSEC (Zenodo y otras) + acta firmada con `ESP01` del vocabulario definitivo (15–30 señas estáticas) + validación jurídica LOPDP del consentimiento. |
| **3.2** | Bloqueo estricto sin consentimiento o edad < 18, cero PII en muestras y recolección completada del mínimo viable (≥ 12 participantes adultos). |
| **3.3** | 100% de muestras candidatas dictaminadas por `ESP01` (con Kappa ≥ 0,80 si intervienen ≥ 2 especialistas) y URLs firmadas ≤ 15 min. |
| **3.4** | Versión `v1.0.0` congelada con SHA-256, 0 fuga de participantes/sesiones, restricción aplicada a fuentes sin ID de firmante y conjunto OOD preparado. |
| **4.1** | Entrenamiento reproducible (semilla fija) de RF, SVM y MLP en `StratifiedGroupKFold` sin tocar `test` hold-out. |
| **4.2** | Calibración de probabilidades (ECE/Brier) y selección de umbrales ($\tau_{conf}$, $\tau_{margen}$, $\tau_{entropia}$) sobre validación + OOD-Val. |
| **4.3** | Evaluación única en `test` hold-out (participantes no vistos) y `OOD-Test` con todas las métricas registradas honestamente en `metricas_experimentales`. |
| **4.4** | Exportación ONNX (`zipmap: False`, `target_opset` fijado), paridad ≤ $10^{-4}$ Python vs. ORT-Web, peso ≤ 5 MB y latencia mediana ≤ 30 ms en WASM. |
| **5.1** | Carga verificada por SHA-256 en `onnxruntime-web` (`numThreads = 1`) con rechazo automático ante hash inválido o esquema incompatible. |
| **5.2** | Reconocimiento en tiempo real estabilizado (≤ 1.000 ms), rechazo explícito de gestos OOD, 0 persistencia cotidiana y control manual pausar/descartar. |
| **5.3** | Constructor de mensajes con confirmación manual obligatoria, corrección/deshacer, pantalla grande visual, copia/compartir e historial *opt-in*. |
| **5.4** | TTS `SpeechSynthesis` con manejo multi-navegador, indicador visual activo y degradación limpia cuando no existan voces locales `es-*`. |
| **6.1** | Biblioteca pública solo con señas `publicadas` por `ESP01`, búsqueda/filtros y 100% de recursos visuales con `alt` accesible. |
| **6.2** | Práctica guiada exclusiva `APR01`, retroalimentación 100% visual sin depender de sonido y 0 guardado de video/landmarks. |
| **6.3** | Paneles de progreso (aislado RLS), gestión de modelos con rollback auditado y panel de métricas experimentales reales. |
| **7.1** | PWA instalable (Lighthouse PWA aprobado) con precaché de shell, MediaPipe WASM/`.task` y fuentes locales. |
| **7.2** | Almacenamiento local IndexedDB/Dexie ≤ 35 MB, estado "Listo sin conexión" y sincronización diferida idempotente de progreso. |
| **7.3** | Reconocimiento estático, mensajes y biblioteca 100% funcionales en modo avión tras carga inicial. |
| **7.4** | Matriz de compatibilidad ejecutada y firmada en Chrome, Edge, Firefox y Safari (escritorio y móvil). |
| **8.1–8.5** | 0 defectos bloqueantes funcionales, 0 vulnerabilidades altas de seguridad/LOPDP, informe experimental real, auditoría WCAG 2.2 AA (0 errores críticos/serios), evaluación SUS con usuarios (incluyendo personas sordas/especialistas) y despliegue HTTPS documentado. |
