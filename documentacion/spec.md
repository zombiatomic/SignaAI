# Especificación Resumida del MVP (`spec.md`) – Signa AI

**Proyecto:** Signa AI – Sistema inteligente de reconocimiento de la Lengua de Señas Ecuatoriana mediante visión artificial y aprendizaje automático para facilitar la comunicación inclusiva.  
**Título académico oficial:** *Desarrollo de una aplicación inteligente para el reconocimiento de señas estáticas de la Lengua de Señas Ecuatoriana (LSEC) mediante visión artificial y aprendizaje automático.*  
**Eslogan:** *Conectando personas, eliminando barreras.*  
**Enfoque vigente (Prompt 07.8):** **Prototipo funcional académico universitario** (detalle completo del reajuste en [22_reajuste_alcance_prototipo_academico.md](22_reajuste_alcance_prototipo_academico.md)).  
**Referencia de línea base:** Síntesis operativa de [01_planteamiento_problema.md](01_planteamiento_problema.md), [02_objetivos_alcance.md](02_objetivos_alcance.md), [03_requisitos_funcionales.md](03_requisitos_funcionales.md), [04_requisitos_no_funcionales.md](04_requisitos_no_funcionales.md), [05_actores_casos_uso.md](05_actores_casos_uso.md) y [06_reglas_negocio.md](06_reglas_negocio.md). *(Conserva los requisitos históricos y registra explícitamente la reclasificación MoSCoW y elementos pospuestos).*

---

## 1. Problema y Propuesta de Valor

- **Problema:** En Ecuador, las personas sordas usuarias de la **Lengua de Señas Ecuatoriana (LSEC)** enfrentan barreras comunicativas en interacciones cotidianas básicas con personas oyentes que desconocen esta lengua. La mayoría de recursos abiertos de reconocimiento corresponde a otras lenguas de señas (ASL, LSC, LSE) no equivalentes a LSEC, y las soluciones basadas en envío continuo de video a la nube presentan riesgos de privacidad y dependencia de conectividad.
- **Propuesta de valor (reajustada a prototipo funcional académico):** Desarrollar y evaluar un **prototipo funcional académico web** de procesamiento preferentemente local que reconozca un subconjunto validado de **aproximadamente 10 a 15 señas estáticas aisladas de LSEC** (seleccionado posteriormente del catálogo preliminar histórico de 25 candidatas sujeto a validación por `ESP01` y disponibilidad legítima de datos), convirtiéndolas bajo confirmación manual en texto editable y salida de voz, complementado con biblioteca básica, accesibilidad orientada a **WCAG 2.2 Nivel AA** y controles éticos y de privacidad alineados con la **LOPDP de Ecuador**.
- **Delimitación ética y académica:** Signa AI es un prototipo universitario experimental; **no es un producto comercial certificado para producción** ni **sustituye a intérpretes profesionales de LSEC** (`RN21`).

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

## 6. Priorización MoSCoW (Reajustada a Prototipo Funcional Académico – Prompt 07.8)

> **Conservación:** Las funcionalidades ya implementadas en las Entregas 1.1 y 1.2 (modo claro/oscuro, 21 tablas Supabase, 57 políticas RLS, 4 buckets privados, pruebas Vitest/Playwright) **no se eliminan** al reclasificar prioridades.

| Categoría MoSCoW | Capacidades asociadas | Referencias |
|---|---|---|
| **Must Have** *(Obligatorios para la demostración académica)* | Interfaz responsive, aviso de privacidad y consentimientos aplicables, activación voluntaria de cámara, detección local de manos (21 landmarks), extracción/normalización de características, dataset legítimo y validado bajo Compuerta 3.1 (vocabulario ~10–15 señas), entrenamiento reproducible y evaluación experimental con separación por participante, reconocimiento real de señas estáticas, rechazo de predicciones de baja confianza/OOD, confirmación manual y conversión a texto editable, síntesis de voz con respaldo visual, pruebas funcionales y documentación académica verificable. | `RF01`, `RF02`, `RF03`, `RF05`–`RF13`, `RF22`–`RF24`, `RF26`, `RNF05`–`RNF08`, `RNF15`, `RNF19`, `RNF21`–`RNF24` |
| **Should Have** *(Recomendables)* | Biblioteca básica de señas validadas, indicaciones visuales de posicionamiento y retroalimentación de detección, modo claro y oscuro *(ya implementado)*, accesibilidad base orientada a WCAG 2.2 AA y demostración adaptable a distintos tamaños de pantalla (`360–1440 px`). | `RF14`, `RF16`, `RNF10`–`RNF12`, `RNF15` |
| **Could Have** *(Opcionales / Pospuestos salvo tiempo o exigencia docente)* | Autenticación sencilla (`RF19`–`RF21`, Entrega 1.3 ampliada), historial personal de mensajes *opt-in* (`RF15`), favoritos, ejercicios básicos de aprendizaje y progreso (`RF17`, `RF18`, `RF32`), instalación PWA básica (`RF30`, `RF31`) y almacenamiento local de preferencias adicionales. | `RF15`, `RF17`–`RF21`, `RF25`, `RF27`–`RF32` *(backend ya preparado en Entrega 1.2)* |
| **Won't Have** *(Fuera del alcance académico actual)* | Publicación comercial en tiendas, monetización, escalabilidad masiva, infraestructura de alta disponibilidad, administración institucional avanzada, LMS completo, analítica comercial, offline avanzado salvo necesidad demostrativa, traducción continua de conversaciones, reconocimiento integral de toda la LSEC, señas dinámicas complejas, gramática avanzada, expresiones faciales lingüísticas, multipersona, avatares 3D, reconocimiento facial/biométrico y sustitución de intérpretes. | [02_objetivos_alcance.md](02_objetivos_alcance.md) y [22_reajuste_alcance_prototipo_academico.md](22_reajuste_alcance_prototipo_academico.md) |

---

## 7. Criterios e Indicadores de Éxito del Prototipo (Pendientes de Evidencia Empírica)

> **Integridad científica:** No se garantizan porcentajes de precisión antes de entrenar y evaluar sobre datos reales; las metas cuantitativas definitivas deberán justificarse y aprobarse antes de la evaluación experimental de Fase 4/8.

- **Visión artificial y cámara (Fase 2):** activación voluntaria sin auto-inicio, detención limpia de pistas, 0 envíos de video, detección real de landmarks con medición documentada de FPS y latencia.
- **IA y evaluación experimental (Fase 4 / 8):** entrenamiento reproducible (semilla fija), evaluación en partición independiente separada por participante, reporte honesto de matriz de confusión, accuracy, precision macro, recall macro, F1-score macro/por clase, rechazo OOD y latencia real de inferencia. *(Las metas preliminares de Fase 0 —p. ej. F1 ≥ 85%, FAR ≤ 10%, latencia ≤ 30 ms— se mantienen como referencia orientativa sujeta a revisión según el dataset final).*
- **Comunicación inclusiva y demostración (Fases 5 y 8):** confirmación manual hacia texto editable, síntesis de voz con respaldo "Pantalla grande", estabilidad durante la defensa académica, pruebas funcionales verdes y repositorio reproducible con `npm ci`.
