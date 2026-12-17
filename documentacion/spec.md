# Especificación Resumida del MVP (`spec.md`) – Signa AI

**Proyecto:** Signa AI – Sistema inteligente de reconocimiento de la Lengua de Señas Ecuatoriana mediante visión artificial y aprendizaje automático para facilitar la comunicación inclusiva.  
**Eslogan:** *Conectando personas, eliminando barreras.*  
**Referencia de línea base:** Síntesis operativa de [01_planteamiento_problema.md](01_planteamiento_problema.md), [02_objetivos_alcance.md](02_objetivos_alcance.md), [03_requisitos_funcionales.md](03_requisitos_funcionales.md), [04_requisitos_no_funcionales.md](04_requisitos_no_funcionales.md), [05_actores_casos_uso.md](05_actores_casos_uso.md) y [06_reglas_negocio.md](06_reglas_negocio.md). *(No introduce requisitos funcionales nuevos).*

---

## 1. Problema y Propuesta de Valor

- **Problema:** En Ecuador, las personas sordas usuarias de la **Lengua de Señas Ecuatoriana (LSEC)** enfrentan barreras comunicativas en interacciones cotidianas básicas con personas oyentes que desconocen esta lengua. La mayoría de recursos abiertos de reconocimiento corresponde a otras lenguas de señas (ASL, LSC, LSE) no equivalentes a LSEC, y las soluciones basadas en envío continuo de video a la nube presentan riesgos de privacidad y dependencia de conectividad.
- **Propuesta de valor:** Desarrollar y evaluar una **Aplicación Web Progresiva (PWA)** de procesamiento preferentemente local que reconozca un vocabulario acotado y validado de **15 a 30 señas estáticas aisladas de LSEC** (25 candidatas preliminares pendientes de validación por `ESP01`), convirtiéndolas bajo confirmación manual en texto escrito y salida de voz opcional, complementada con consulta educativa, accesibilidad orientada a **WCAG 2.2 Nivel AA** y protección de datos alineada con la **LOPDP de Ecuador**.
- **Delimitación ética:** Signa AI es una herramienta académica de apoyo y aprendizaje inicial; **no sustituye a intérpretes profesionales de LSEC** (`RN21`).

---

## 2. Usuarios y Actores del Sistema

| Código | Rol | Necesidad principal |
|---|---|---|
| **`USU01`** | Usuario general (anónimo) | Acceder sin registro al reconocimiento estático local, armar mensajes, reproducir voz/pantalla grande y consultar la biblioteca pública de LSEC. |
| **`APR01`** | Aprendiz (registrado) | Practicar señas estáticas de LSEC con retroalimentación visual, consultar progreso personal y gestionar sus datos personales (ARCO+P). |
| **`PAR01`** | Participante voluntario adulto (≥ 18 años) | Aportar voluntariamente muestras de LSEC bajo consentimiento informado independiente y código seudonimizado (`PART-XXXX`), conservando control y revocatoria sobre sus datos. |
| **`ESP01`** | Especialista en LSEC (acreditado) | Supervisar captura de muestras, validar lingüística y técnicamente muestras/etiquetas y gestionar contenidos educativos de LSEC. |
| **`ADM01`** | Administrador | Gestionar usuarios/roles, congelar versiones de datasets, publicar/revertir modelos ONNX, consultar métricas experimentales reales, atender solicitudes ARCO+P y auditar acciones críticas. |

---

## 3. Objetivos del MVP

Consolidación de los objetivos refinados aprobados en [02_objetivos_alcance.md](02_objetivos_alcance.md):
- **General:** Desarrollar y evaluar una PWA de visión artificial y aprendizaje automático de ejecución preferentemente local para reconocer un vocabulario validado de señas estáticas aisladas de LSEC, convirtiéndolas en texto y voz sintetizada con enfoque de privacidad, accesibilidad e inclusión comunicativa.
- **Específicos (`OE1`–`OE6`):** (1) Especificar requisitos, reglas y controles LOPDP; (2) Diseñar arquitectura modular, segura, accesible y offline-ready; (3) Construir y versionar dataset híbrido LSEC validado por `ESP01`; (4) Entrenar, comparar y exportar modelos propios (RF, SVM, MLP) con división estricta por participante y rechazo OOD; (5) Implementar la PWA completa; (6) Evaluar empíricamente desempeño técnico, eficiencia, usabilidad (SUS) y accesibilidad (WCAG 2.2 AA).

---

## 4. Historias de Usuario Clave y Criterios de Aceptación Verificables

| ID HU | Historia de usuario | Requisitos / CU | Criterios de aceptación verificables | Estado actual |
|---|---|---|---|---|
| **HU-01** | Como `USU01`, quiero revisar un aviso de privacidad claro antes de usar la cámara para saber que mi video no se guarda ni se envía a servidores. | `RF01`, `CU01`, `RN02` | Modal visible antes de acceder a `/reconocimiento`; cerrarlo con `Escape` no registra aceptación ni abre el workspace; aceptar nunca invoca `getUserMedia`. | **Interfaz verificada** (registro legal en 1.3) |
| **HU-02** | Como `USU01`, quiero usar el reconocimiento básico sin registrarme para comunicarme sin fricción. | `RF02`, `CU01`–`CU08`, `RN03` | Rutas públicas accesibles sin login; rutas protegidas estrictamente bloqueadas (`ProtectedRouteGuard`). | **Navegación verificada** (motor en Fase 5) |
| **HU-03** | Como `USU01`, quiero encender, pausar y apagar la cámara voluntariamente y ver los 21 puntos de referencia de mis manos localmente. | `RF05`, `RF06`, `RF07`, `CU02`, `CU03` | 0 peticiones externas con video; detención inmediata de pistas `MediaStream`; paridad Python/TS ≤ $10^{-5}$ en esquema de características. | **Pendiente (Fase 2)** |
| **HU-04** | Como `USU01`, quiero ver la seña reconocida, una confianza orientativa y un aviso claro cuando un gesto sea desconocido o incierto. | `RF08`–`RF11`, `CU03`, `CU04`, `RN13`, `RN14` | Inferencia local ONNX ≤ 30 ms; gestos OOD muestran "Seña no reconocida / Resultado incierto"; estabilización temporal sin repeticiones. | **UI verificada** (inferencia en Fase 5) |
| **HU-05** | Como `USU01`, quiero confirmar manualmente cada seña para armar un mensaje, editarlo, copiarlo, mostrarlo en pantalla grande o escucharlo en voz alta. | `RF12`–`RF15`, `CU05`–`CU07`, `CU23`, `RN12` | Ninguna inserción automática; edición, copia, pantalla grande y limpieza operan localmente; TTS con respaldo visual si faltan voces `es-*`. | **Local activo** (confirmación/TTS en Fase 5) |
| **HU-06** | Como `USU01` o `APR01`, quiero consultar una biblioteca de señas LSEC validadas y, al autenticarme como `APR01`, practicar y ver mi progreso. | `RF16`–`RF21`, `CU09`–`CU13` | Solo señas `publicadas` por `ESP01` sin imágenes falsas/ASL; progreso aislado por RLS por usuario. | **Pendiente (1.3 y Fase 6)** |
| **HU-07** | Como `ESP01` junto a `PAR01`, quiero registrar consentimientos granulares y capturar/validar muestras seudonimizadas de LSEC. | `RF03`, `RF22`–`RF25`, `CU22`, `CU14`–`CU16` | Bloqueo estricto a menores de 18 años o sin consentimiento; prioridad de landmarks; validación obligatoria de `ESP01`. | **Bloqueado por Compuerta 3.1** |
| **HU-08** | Como `ADM01`, quiero versionar datasets sin fuga de participantes, publicar/revertir modelos ONNX con SHA-256, consultar métricas reales y auditar cambios. | `RF04`, `RF26`–`RF29`, `CU17`–`CU20`, `CU24` | 0 participantes compartidos entre `train`/`val`/`test`; unicidad de modelo activo; auditoría *append-only*; atención ARCO+P. | **Pendiente (1.2, 1.3, 3.4, 4.4, 6.3)** |
| **HU-09** | Como `USU01`, quiero que el reconocimiento básico y la biblioteca en caché funcionen sin conexión tras la primera carga. | `RF30`–`RF32`, `CU08` | Precaché ≤ 35 MB, inferencia funcional en modo avión e indicador claro de conectividad. | **Manifiesto base** (SW/offline en Fase 7) |

---

## 5. Alcance Funcional y Exclusiones

- **Incluido en MVP (V1.0):** Los 32 requisitos funcionales (`RF01`–`RF32`), 24 requisitos no funcionales (`RNF01`–`RNF24`), 24 casos de uso (`CU01`–`CU24`) y 22 reglas de negocio (`RN01`–`RN22`) de la línea base aprobada.
- **Fuera de alcance (V1.0):** Traducción completa de LSEC, conversaciones continuas, señas dinámicas complejas, gramática avanzada, expresiones faciales lingüísticas, movimientos corporales complejos, múltiples personas simultáneas, traducción entre lenguas de señas, avatares 3D, **identificación biométrica / reconocimiento facial** (descartado permanentemente) y **sustitución de intérpretes profesionales** (nunca aplicable).

---

## 6. Priorización MoSCoW

| Categoría MoSCoW | Capacidades asociadas | Referencias |
|---|---|---|
| **Must Have** *(Imprescindible – Ruta crítica)* | Identidad visual accesible, modal de privacidad sin auto-cámara, acceso sin registro, cámara voluntaria, detección local 21 landmarks, esquema de características `v1` (hipótesis 133 vars), dataset híbrido validado por `ESP01` sin fuga de participantes, entrenamiento comparativo (RF/SVM/MLP) con rechazo OOD, inferencia local ONNX WASM, estabilización temporal, constructor manual de mensajes, seguridad RLS/Supabase, Compuerta 3.1 y cumplimiento LOPDP. | `RF01`–`RF12`, `RF19`–`RF24`, `RF26`–`RF29`, `RNF01`–`RNF12`, `RNF21`–`RNF24` |
| **Should Have** *(Alta prioridad en V1.0)* | Conversión de texto a voz (`SpeechSynthesis`) con pantalla grande de respaldo, copia/compartición, biblioteca educativa validada de LSEC, instalación PWA y reconocimiento offline (Service Worker + Dexie.js), pruebas multi-navegador y evaluación piloto SUS/WCAG. | `RF13`, `RF14`, `RF16`, `RF25`, `RF30`, `RF31`, `RNF13`–`RNF18` |
| **Could Have** *(Deseable en V1.0 sin retrasar el núcleo)* | Modo de práctica guiada y seguimiento de progreso para `APR01`, historial voluntario (*opt-in*) de mensajes y sincronización diferida de progreso educativo. | `RF15`, `RF17`, `RF18`, `RF32` |
| **Won't Have (en V1.0)** | Señas dinámicas, traducción continua, expresiones faciales lingüísticas, multipersona, avatares 3D, reconocimiento facial/biométrico y sustitución de intérpretes. | Sección 4 de [02_objetivos_alcance.md](02_objetivos_alcance.md) |

---

## 7. Indicadores de Éxito del MVP (Metas Propuestas – Pendientes de Evidencia Empírica)

- **IA y generalización (Fase 4 / 8.3):** Accuracy, Precision macro, Recall macro y F1-score macro **≥ 85%** (ideal ≥ 90%) en participantes no vistos; F1 por clase ≥ 75%; FAR OOD **≤ 10%** (ideal ≤ 5%); FRR ≤ 12%.
- **Rendimiento local (Fases 2, 4, 5, 7):** Inferencia ONNX mediana **≤ 30 ms**; reconocimiento estabilizado **≤ 1.000 ms**; ≥ 15 FPS escritorio / ≥ 10 FPS móvil gama media; modelo ONNX **≤ 5 MB**; caché offline **≤ 35 MB**.
- **Seguridad y privacidad (Entregas 1.3 y 8.2):** 0 vulnerabilidades altas/críticas en RLS; 0 transmisiones de video/landmarks en uso cotidiano; 100% de muestras con origen, consentimiento/licencia y validación `ESP01`.
- **Usabilidad y accesibilidad (Entrega 8.4):** **SUS ≥ 75** en evaluación piloto (incluyendo personas sordas usuarias de LSEC y especialistas), completitud de tareas ≥ 85% y **0 violaciones críticas/serias WCAG 2.2 AA** en auditoría automatizada + manual.
