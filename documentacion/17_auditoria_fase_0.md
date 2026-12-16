# 17. Informe de Auditoría Independiente – Fase 0

**Proyecto:** Signa AI – Sistema inteligente de reconocimiento de la Lengua de Señas Ecuatoriana mediante visión artificial y aprendizaje automático para facilitar la comunicación inclusiva.  
**Tipo de documento:** Auditoría técnica, metodológica, de requisitos, seguridad, accesibilidad y viabilidad económica de la Fase 0.  
**Estado de la Fase 0 tras auditoría y remediación:** **FASE 0 VALIDADA – LISTA PARA APROBACIÓN.**  
**Restricción verificada:** No se ha generado código fuente, ni inicializado React/Vite, ni instalado dependencias, ni configurado Supabase, ni descargado datasets, ni entrenado modelos.

---

## 1. Resumen Ejecutivo

Se ejecutó una auditoría independiente e integral sobre los **16 documentos de ingeniería de requisitos y planificación** generados en la carpeta `documentacion/` para la Fase 0 de Signa AI, contrastándolos contra criterios de ingeniería de requisitos, visión artificial, aprendizaje automático, seguridad/LOPDP (Ecuador), accesibilidad WCAG 2.2 AA, viabilidad económica y gestión incremental de proyectos.

La auditoría detectó **12 hallazgos reales y verificables** (**2 críticos**, **4 de prioridad alta**, **4 de prioridad media** y **2 de prioridad baja**), entre los que destacaron:
1. Una **falla técnica crítica de visión artificial (`H01`)** en la normalización intra-mano independiente que habría destruido la información espacial relativa entre las dos manos en señas bimanuales.
2. Una **brecha metodológica crítica (`H02`)** por no restringir formalmente el uso de datasets públicos sin identificador verificable de firmantes ni la separación de sesiones relacionadas.
3. Omisiones relevantes en el vocabulario preliminar de señas estáticas de LSEC (`H03`), URLs exactas y taxonomía de fuentes públicas (`H04`), verificación temprana de disponibilidad de datos LSEC antes de módulos secundarios (`H05`), separación explícita en 7 subsistemas + matriz de incompatibilidades de versiones/móviles (`H06`), coherencia muestral (`H07`), un enlace faltante en el diagrama Mermaid de casos de uso (`H08`), límites cuantitativos del plan gratuito de Supabase y no necesidad de GPU (`H09`), controles operativos de accesibilidad (`H10`) y refinamientos de calibración/trazabilidad (`H11`, `H12`).

**Todas las 12 deficiencias documentales y técnicas fueron corregidas directamente en los archivos afectados** sin alterar ninguna decisión previamente aprobada del proyecto. La línea base documental de la Fase 0 queda técnicamente consistente y lista para decisión y aprobación formal del responsable del proyecto antes de iniciar la **Entrega 1.1**.

---

## 2. Documentos Revisados (16 / 16)

1. `documentacion/01_planteamiento_problema.md`
2. `documentacion/02_objetivos_alcance.md`
3. `documentacion/03_requisitos_funcionales.md`
4. `documentacion/04_requisitos_no_funcionales.md`
5. `documentacion/05_actores_casos_uso.md`
6. `documentacion/06_reglas_negocio.md`
7. `documentacion/07_arquitectura_tecnologica.md`
8. `documentacion/08_modelo_datos.md`
9. `documentacion/09_estrategia_dataset.md`
10. `documentacion/10_estrategia_inteligencia_artificial.md`
11. `documentacion/11_seguridad_privacidad.md`
12. `documentacion/12_diseno_ux_ui_accesibilidad.md`
13. `documentacion/13_metodologia_investigacion.md`
14. `documentacion/14_plan_desarrollo.md`
15. `documentacion/15_matriz_trazabilidad.md`
16. `documentacion/16_riesgos_limitaciones.md`

---

## 3. Tabla Maestra de Hallazgos de Auditoría (`H01` – `H12`)

| ID | Gravedad | Descripción del hallazgo | Documentos afectados | Solución aplicada | Estado |
|---|---|---|---|---|---|
| **H01** | **Crítica** | Normalizar cada mano independientemente a su propia muñeca y escala destruye la posición espacial relativa (distancia y ubicación mutua) en señas estáticas de **dos manos**; faltaba también especificar el manejo determinista del efecto espejo en cámara frontal sobre `handedness` y la elección de coordenadas imagen vs. `worldLandmarks`. | `07_arquitectura_tecnologica.md`, `10_estrategia_inteligencia_artificial.md` | Se definió el **Esquema Canónico `v1` (133 variables base)**: 126 coords intra-mano + 2 banderas de presencia + **5 variables de vector espacial relativo inter-manual** ($\Delta x, \Delta y, \Delta z$, distancia normalizada y razón de escalas), procesamiento sin espejo antes de MediaPipe (espejo solo por CSS en vista previa) y conservación explícita de orientación de palma/dedos. | **Corregido** |
| **H02** | **Crítica** | No existía restricción explícita ante datasets públicos de LSEC que **no identifiquen a los firmantes** (riesgo grave de fuga *train/test*), ni formalización de la separación de **sesiones relacionadas** para evitar autocorrelación temporal. | `06_reglas_negocio.md`, `09_estrategia_dataset.md`, `10_estrategia_inteligencia_artificial.md`, `13_metodologia_investigacion.md` | Se actualizó `RN16` y los protocolos: si una fuente pública carece de ID verificable de firmantes (`firmante_verificado = false`), **se prohíbe dividirla entre `train` y `test`** (solo puede usarse como bloque auxiliar en `train` evaluando en participantes propios no vistos, o descartarse). Se exigió agrupar por participante y sesiones relacionadas. | **Corregido** |
| **H03** | **Alta** | `02_objetivos_alcance.md` no incluía un vocabulario preliminar estructurado de 15–30 señas estáticas candidatas de LSEC respaldado en fuentes verificables, ni listaba las letras dinámicas de LSEC excluidas. | `02_objetivos_alcance.md` | Se incorporó una tabla preliminar de **25 señas estáticas candidatas de LSEC** (5 vocales + 14 consonantes sin movimiento cinésico reportado + dígitos `0–5`) basadas en CONADIS/FENASEC y tesis ecuatorianas, excluyendo explícitamente `J, K, Ñ, Q, W, X, Y, Z` (dinámicas en LSEC) y reservando `6–9` hasta validación por `ESP01`. | **Corregido** |
| **H04** | **Alta** | `09_estrategia_dataset.md` carecía de URLs/DOI exactos verificables, de una tabla consolidada que diferenciara taxónomicamente datasets entrenables vs. diccionarios educativos vs. literatura privada, y de una declaración expresa de la limitación actual de datasets públicos estáticos de LSEC. | `09_estrategia_dataset.md` | Se incorporó tabla completa con URLs verificadas (`https://zenodo.org/records/21001360`, `https://www.consejodiscapacidades.gob.ec`, `https://www.fenasec.ec`), clasificación taxonómica, estado de verificación y declaración explícita de la limitación, manteniendo la estrategia híbrida con Plan B de contingencia. | **Corregido** |
| **H05** | **Alta** | El plan incremental no aseguraba una verificación suficientemente temprana de la disponibilidad real de datos LSEC antes de construir módulos secundarios, ni sintetizaba en una tabla de compuertas los criterios Go/No-Go de cada entrega priorizando el núcleo de reconocimiento. | `14_plan_desarrollo.md` | Se adelantó la **Compuerta Temprana `3.1`** (auditoría de fuentes LSEC + vocabulario `ESP01` + validación LOPDP) en coordinación inmediata tras Fase 0, se declaró explícitamente la prioridad de la ruta crítica del reconocimiento (`Fases 1 base → 2 → 3 → 4 → 5`) sobre Fase 6 y se agregó la matriz Go/No-Go de todas las entregas. | **Corregido** |
| **H06** | **Alta** | `07_arquitectura_tecnologica.md` no separaba de manera explícita los 7 subsistemas arquitectónicos (dejando "Gestión de datasets" embebida), ni documentaba incompatibilidades concretas de versiones (`skl2onnx`/`scikit-learn`, Vite/WASM, Safari iOS memory/SIMD/COOP-COEP) ni advertía explícitamente que el TTS offline no está garantizado en todos los dispositivos. | `07_arquitectura_tecnologica.md` | Se reestructuró la arquitectura y el diagrama Mermaid en **7 subsistemas desacoplados**, se añadió tabla de incompatibilidades de versiones y limitaciones móviles (fijando `ort.env.wasm.numThreads = 1`, `wasmPaths = '/wasm/'`, `target_opset`, `playsInline`) y se declaró la no garantía universal de TTS offline y la independencia de APIs de IA de pago. | **Corregido** |
| **H07** | **Media** | Inconsistencia numérica entre documentos sobre el mínimo de participantes voluntarios (`PAR01`): `09` indicaba mínimo 12 / recomendado 20–25, mientras `13` y `16` citaban 15–25. | `09_estrategia_dataset.md`, `13_metodologia_investigacion.md`, `16_riesgos_limitaciones.md` | Se armonizaron los tres documentos bajo el mismo estándar exacto: **mínimo viable 12 participantes adultos, meta recomendada 20–25 participantes adultos (≥ 18 años)**. | **Corregido** |
| **H08** | **Media** | Inconsistencia gráfica en el Diagrama de Casos de Uso Mermaid de `05_actores_casos_uso.md`: faltaba la relación `APR --> CU04` pese a que `CU04` define a `APR01` como actor principal. | `05_actores_casos_uso.md` | Se agregó la conexión `APR --> CU04` al diagrama Mermaid. | **Corregido** |
| **H09** | **Media** | `16_riesgos_limitaciones.md` carecía de los límites cuantitativos reales del plan gratuito de Supabase y no explicaba formalmente por qué **no se requiere GPU** para la V1.0. | `16_riesgos_limitaciones.md` | Se añadieron los límites verificados de Supabase Free Tier (500 MB BD, 1 GB Storage, 5 GB egress + 5 GB cached, 50.000 MAU, 2 proyectos activos, pausa tras 7 días, 0 backups automáticos), estrategia de `pg_dump` manual sin contratar planes pagos y justificación de entrenamiento en CPU sin GPU. | **Corregido** |
| **H10** | **Media** | `12_diseno_ux_ui_accesibilidad.md` requería mayor precisión operativa en gestión accesible de permisos, control manual de pausar/reanudar/descartar y corrección ágil de predicciones erróneas; `13_metodologia_investigacion.md` debía reforzar la inclusión prioritaria de personas sordas usuarias de LSEC en la evaluación de usabilidad. | `12_diseno_ux_ui_accesibilidad.md`, `13_metodologia_investigacion.md` | Se incorporó la subsección de controles accesibles de permisos, pausa/reanudación y botón **"Descartar / No es esta seña"** antes de insertar al mensaje, y se reforzó en `13` la inclusión prioritaria de personas sordas adultas usuarias de LSEC en la Entrega 8.4. | **Corregido** |
| **H11** | **Baja** | `08_modelo_datos.md` no incluía en `muestras_entrenamiento` los atributos `firmante_verificado` ni `esquema_caracteristicas_version`; `15_matriz_trazabilidad.md` requería alinear `PR07` y `PR26` con el esquema `v1` (133 vars) y la compuerta `3.1`. | `08_modelo_datos.md`, `15_matriz_trazabilidad.md` | Se añadieron ambos atributos en `muestras_entrenamiento` y se actualizaron las filas de `RF07` y `RF26` en la matriz de trazabilidad. | **Corregido** |
| **H12** | **Baja** | El mecanismo de calibración y rechazo en `10_estrategia_inteligencia_artificial.md` y `RN13` convenía reforzarlo con métricas formales de calibración (**ECE / Brier Score**) y **entropía predictiva** para impedir depender exclusivamente de la probabilidad máxima cruda. | `06_reglas_negocio.md`, `10_estrategia_inteligencia_artificial.md` | Se incorporó evaluación de calibración (ECE/Brier) y regla combinada de triple filtro ($\tau_{conf}$, $\tau_{margen}$ y $\tau_{entropia}$) junto a evaluación OOD. | **Corregido** |

---

## 4. Resultados por Área Auditada

### 4.1 Coherencia Documental y Alcance
- **Verificación de identificadores:** Los 5 actores (`USU01`, `APR01`, `PAR01`, `ESP01`, `ADM01`), 32 requisitos funcionales (`RF01`–`RF32`), 24 no funcionales (`RNF01`–`RNF24`), 24 casos de uso (`CU01`–`CU24`) y 22 reglas de negocio (`RN01`–`RN22`) presentan trazabilidad completa en `15_matriz_trazabilidad.md` sin requisitos duplicados ni contradictorios.
- **Verificación de alcance estricto:** Ningún documento promete traducción completa de LSEC, interpretación de conversaciones continuas ni sustitución de intérpretes profesionales; por el contrario, todas las delimitaciones y exclusiones quedan documentadas y reflejadas en `RN01`, `RN11` y `RN21`.

### 4.2 Seguridad, Privacidad y Cumplimiento LOPDP (Ecuador)
- Se verificaron los 13 controles exigidos: modal previo (`CU01`), no auto-activación de cámara (`RN02`), detención inmediata (`CU02`), acceso básico sin registro (`RN03`), cero almacenamiento cotidiano (`RN04`, `RNF05`), consentimientos independientes para investigación y captura (`RN05`, `CU22`), autenticación obligatoria y RLS en servidor para `ESP01`/`ADM01` (`RNF01`), bloqueo a auto-escalamiento (`RN10`), buckets privados con URLs firmadas ≤ 15 min (`RNF03`), mecanismos ARCO+P y borrado seguro (`CU20`, `RN20`) y prohibición permanente de identificación biométrica/facial.
- **Integridad jurídica:** No se inventaron datos del responsable del tratamiento ni se declaró cumplimiento jurídico definitivo; permanece explícita la validación legal e institucional previa a la Fase 3.

### 4.3 Estado de Verificación de Fuentes

| Fuente | Categoría | Estado en Fase 0 |
|---|---|---|
| **LOPDP Ecuador (R.O. Supl. 459, mayo 2021), Reglamento (R.O. Supl. 435, nov 2023) y normativa SPDP** | Normativa legal | Verificada documentalmente en fuentes oficiales; validación jurídica institucional específica del proyecto **pendiente antes de Fase 3**. |
| **AI-Ready Ecuadorian Sign Language Corpus** (`https://zenodo.org/records/21001360`, DOI `10.5281/zenodo.21001360`) | Dataset público LSEC (CC BY 4.0) | Metadatos, DOI, licencia y volumen (1.270 videos) verificados; compatibilidad de clases estáticas y trazabilidad de firmantes **pendientes de inspección en Entrega 3.1**. |
| **Diccionario Oficial LSEC (FENASEC) / Diccionario Digital "Gabriel Román" (CONADIS/FENASEC/UTI)** | Diccionario educativo / Referencia | Verificado como fuente de consulta lingüística; **no** autorizado automáticamente como dataset ML. |
| **Repositorios abiertos adicionales (Kaggle, Mendeley Data, Roboflow Universe)** | Búsqueda abierta | Verificado que no aparecen datasets abiertos inequívocamente etiquetados y licenciados para LSEC en dichas plataformas. |
| **Estudios universitarios ecuatorianos sobre dactilología/numerales LSEC (ESPE, UTPL, EPN, UNACH, UPS, ESPOCH, PUCE)** | Referencia académica | Verificados para fundamentar la exclusión de letras cinésicas (`J, K, Ñ, Q, W, X, Y, Z`) y el carácter estático preliminar de vocales y dígitos `0–5`; sus datos crudos no están verificados como abiertos. |
| **Límites de Supabase Free Tier y compatibilidad técnica (`@mediapipe/tasks-vision`, `skl2onnx`, `onnxruntime-web`, `SpeechSynthesis`)** | Documentación técnica | Verificados; comportamientos específicos en dispositivos reales se probarán en Fases 2, 4, 5 y 7. |

---

## 5. Evaluación Consolidada de Viabilidad

| Dimensión | Dictamen | Fundamento técnico y condiciones |
|---|---|---|
| **Viabilidad del dataset híbrido** | **Viable con riesgo alto mitigado (Plan A + Plan B)** | Existe un corpus abierto LSEC con CC BY 4.0 (Zenodo), pero al ser de video léxico/oracional su aporte estático es incierto. El Plan B (recolección propia supervisada de 12–25 adultos) hace viable el proyecto sin recurrir jamás a ASL/LSC/LSE, siempre que la **Compuerta `3.1`** valide tempranamente el enlace con `ESP01` y la aprobación LOPDP. |
| **Viabilidad del entrenamiento de IA** | **Alta (Sin requerir GPU)** | Entrenar RF, SVM y MLP sobre 3.000–15.000 vectores tabulares de 133 dimensiones con `StratifiedGroupKFold`, calibración y evaluación OOD es rápido (minutos en CPU estándar), reproducible y con alto rigor científico tras corregir `H01` y `H02`. |
| **Viabilidad de inferencia local en navegador** | **Alta (Con mitigaciones móviles aplicadas)** | MediaPipe HandLandmarker local + `onnxruntime-web` (`wasm`, `numThreads = 1`) permite inferencia local con latencia objetivo ≤ 30 ms, peso ≤ 5 MB, 0 envíos de video y \$0 en APIs de IA de pago. El TTS offline no se garantiza universalmente y queda cubierto por el modo visual "Pantalla grande". |
| **Viabilidad económica** | **Muy alta (Bajo costo académico)** | Stack 100% open source (\$0), CPU local sin GPU (\$0), alojamiento HTTPS gratuito (\$0) y Supabase Free Tier suficiente para desarrollo/piloto (con respaldos manuales `pg_dump` y control de la regla de pausa a 7 días). Solo exige gestión institucional para apoyo de `ESP01`/logística piloto. |

---

## 6. Archivos Modificados Durante la Auditoría

Se actualizaron **12 documentos existentes** y se creó **1 documento nuevo** (ningún archivo fue eliminado):
- Modificados: `02_objetivos_alcance.md`, `05_actores_casos_uso.md`, `06_reglas_negocio.md`, `07_arquitectura_tecnologica.md`, `08_modelo_datos.md`, `09_estrategia_dataset.md`, `10_estrategia_inteligencia_artificial.md`, `12_diseno_ux_ui_accesibilidad.md`, `13_metodologia_investigacion.md`, `14_plan_desarrollo.md`, `15_matriz_trazabilidad.md`, `16_riesgos_limitaciones.md`.
- Sin errores que requirieran cambios: `01_planteamiento_problema.md`, `03_requisitos_funcionales.md`, `04_requisitos_no_funcionales.md`, `11_seguridad_privacidad.md`.
- Creado: `17_auditoria_fase_0.md`.

---

## 7. Riesgos Pendientes y Decisiones que Requieren Aprobación Expresa

### Riesgos Residuales a Monitorear
1. Disponibilidad real de especialistas `ESP01` y participantes adultos (`PAR01`) dentro del calendario académico.
2. Posible necesidad de activar Plan B (dataset predominantemente propio) si el corpus de Zenodo no aporta suficientes clases estáticas o carece de trazabilidad de firmantes en Entrega 3.1.
3. Posibles pares de señas estáticas ambiguas entre alfabeto y numerales (p. ej. `O/0` o `V/2`) que deberán resolverse con `ESP01` al cerrar el vocabulario definitivo.
4. Pausa automática tras 7 días de inactividad y ausencia de backups automáticos en el plan gratuito de Supabase (requiere disciplina operativa de respaldos manuales).

### Decisiones Formales Requeridas Antes de Iniciar la Fase 1
1. **Aprobación de la línea base documental auditada (`01` a `17`)**, incluyendo los objetivos refinados (`02`), el actor `PAR01`, los casos `CU22`–`CU24` (`05`), el Esquema Canónico `v1` de 133 características (`07`/`10`) y el modelo lógico de 21 entidades (`08`).
2. **Aprobación de la estrategia de inferencia ONNX (`skl2onnx` + `onnxruntime-web` WASM en hilo único)** y del Plan B de contingencia del dataset híbrido (conservando formalmente la estrategia híbrida mientras no se apruebe lo contrario).
3. **Aprobación de la Compuerta Temprana `3.1`** (auditoría de fuentes LSEC + validación con `ESP01` del vocabulario preliminar de 25 señas + validación jurídica LOPDP) ejecutada en coordinación paralela temprana junto a las fundaciones mínimas de Fase 1, priorizando la ruta crítica del reconocimiento inteligente sobre la Fase 6.
4. **Definición institucional pendiente:** Designación del Responsable del Tratamiento de Datos (LOPDP), canal de atención ARCO+P y enlace formal con especialistas acreditados en LSEC (`ESP01`).
5. **Autorización expresa para iniciar la Entrega 1.1 – Estructura frontend e identidad visual.**

---

## 8. Recomendación Final del Auditor

Tras corregir los **2 hallazgos críticos**, **4 altos**, **4 medios** y **2 bajos** detectados, la documentación de la Fase 0 no presenta defectos bloqueantes de ingeniería, arquitectura, IA, privacidad ni accesibilidad.

**Recomendación:** **SE RECOMIENDA APROBAR LA FASE 0 Y AUTORIZAR EL INICIO DE LA ENTREGA 1.1**, bajo la condición operativa de activar simultáneamente las gestiones institucionales de la **Compuerta Temprana `3.1`** (validación jurídica LOPDP, enlace con `ESP01` y verificación de disponibilidad de datos LSEC) antes de invertir esfuerzo en módulos secundarios.

---

**FASE 0 VALIDADA – LISTA PARA APROBACIÓN.**
