# 02. Objetivos y Alcance del Proyecto

**Proyecto:** Signa AI – Sistema inteligente de reconocimiento de la Lengua de Señas Ecuatoriana mediante visión artificial y aprendizaje automático para facilitar la comunicación inclusiva.  
**Eslogan:** *Conectando personas, eliminando barreras.*  
**Fase:** Fase 0 – Análisis inicial e Ingeniería de Requisitos.

---

## 1. Decisiones Aprobadas Inmutables (Línea Base)

Las siguientes decisiones estratégicas constituyen el marco rector aprobado y no pueden modificarse sin autorización expresa:

| Dimensión | Decisión aprobada |
|---|---|
| **Nombre del sistema** | Signa AI |
| **País de aplicación** | Ecuador |
| **Lengua objetivo** | Lengua de Señas Ecuatoriana (LSEC) |
| **Alcance inicial de IA** | Reconocimiento de señas estáticas aisladas |
| **Tipo de aplicación** | Aplicación Web Progresiva (PWA) |
| **Dataset** | Híbrido (datos públicos compatibles con LSEC + muestras propias autorizadas) |
| **Inteligencia artificial** | Entrenamiento y evaluación de modelos propios |
| **Procesamiento** | Preferentemente local en el dispositivo del usuario |
| **Metodología** | Desarrollo incremental por fases y entregas aprobadas |
| **Finalidad** | Académica, experimental, tecnológica y de inclusión social |

---

## 2. Revisión y Propuesta de Mejora de los Objetivos

Se revisaron los objetivos preliminares desde la perspectiva de ingeniería de requisitos, rigor académico y verificabilidad. Las mejoras propuestas **conservan íntegramente el propósito central**, pero afinan la precisión terminológica, incorporan el componente de privacidad/cumplimiento LOPDP y hacen explícita la validación lingüística y la evaluación con señas desconocidas.

### 2.1 Objetivo General

- **Versión preliminar:**
  > Desarrollar un sistema inteligente de reconocimiento de la Lengua de Señas Ecuatoriana mediante técnicas de visión artificial y aprendizaje automático que facilite la comunicación inclusiva mediante la conversión de señas estáticas seleccionadas en texto y voz.

- **Versión mejorada propuesta (pendiente de aprobación):**
  > Desarrollar y evaluar una aplicación web progresiva basada en visión artificial y aprendizaje automático de ejecución preferentemente local para reconocer un vocabulario validado de señas estáticas aisladas de la Lengua de Señas Ecuatoriana (LSEC), convirtiéndolas en texto y voz sintetizada con enfoque de privacidad, accesibilidad e inclusión comunicativa.

- **Justificación de la mejora:** Precisa el tipo de artefacto (PWA de ejecución local), delimita explícitamente que se trata de un vocabulario validado de señas estáticas aisladas (evitando prometer traducción completa de LSEC) e incorpora la evaluación empírica, la privacidad y la accesibilidad como pilares verificables.

### 2.2 Objetivos Específicos

| N.° | Objetivo preliminar | Objetivo mejorado propuesto | Justificación de la mejora |
|---|---|---|---|
| **OE1** | Identificar los requerimientos funcionales y no funcionales del sistema. | **Especificar y validar los requerimientos funcionales, no funcionales, reglas de negocio y controles de privacidad (LOPDP) del sistema.** | Incorpora explícitamente el marco regulatorio ecuatoriano y las reglas de dominio desde la Fase 0. |
| **OE2** | Diseñar una arquitectura tecnológica segura, modular y accesible. | **Diseñar una arquitectura tecnológica modular, segura, accesible (WCAG 2.2 AA) y preparada para inferencia local y operación offline.** | Hace verificables los atributos de calidad clave (estándar WCAG 2.2 AA, inferencia local y modo offline). |
| **OE3** | Construir un dataset híbrido de señas estáticas de LSEC debidamente etiquetadas y validadas. | **Construir y versionar un dataset híbrido de señas estáticas de LSEC —integrando fuentes públicas verificadas y muestras propias autorizadas— con validación lingüística por especialistas y seudonimización de participantes.** | Añade trazabilidad, versionamiento, control ético/legal y diferenciación explícita del origen de los datos. |
| **OE4** | Entrenar y comparar modelos de aprendizaje automático para reconocer las señas seleccionadas. | **Entrenar, comparar y exportar modelos propios de aprendizaje automático bajo particionamiento estricto por participante, incorporando mecanismos de rechazo de señas desconocidas e inferencia eficiente en el navegador.** | Asegura validez científica (evita fuga de datos por firmante), robustez frente a gestos fuera de vocabulario y viabilidad en producción web. |
| **OE5** | Implementar una aplicación web progresiva que integre el modelo de reconocimiento. | **Implementar la aplicación web progresiva integrando reconocimiento en tiempo real, construcción manual de mensajes, síntesis de voz, módulo educativo, administración de modelos y operación offline.** | Enumera de forma trazable los subsistemas comprometidos en el alcance inicial. |
| **OE6** | Evaluar la precisión, eficiencia, usabilidad y accesibilidad del sistema. | **Evaluar experimentalmente el desempeño predictivo (incluyendo participantes no vistos y señas desconocidas), la eficiencia computacional en dispositivos reales, la usabilidad (SUS) y la accesibilidad (WCAG 2.2 AA) del sistema.** | Separa claramente la evaluación técnica del modelo de la evaluación con usuarios y concreta métricas estándar. |

---

## 3. Alcance Funcional Inicial (Versión 1.0)

### 3.1 Módulos y Capacidades Incluidas

1. **Privacidad y acceso abierto:**
   - Modal inicial de aviso de privacidad antes de cualquier solicitud de cámara (sin activar cámara automáticamente).
   - Uso del reconocimiento básico, construcción de mensajes, conversión a voz y biblioteca educativa **sin registro obligatorio**.
2. **Motor de visión artificial y reconocimiento estático local:**
   - Activación y desactivación voluntaria de la cámara con selección de cámara frontal/trasera.
   - Detección de una o dos manos según las señas aprobadas, con extracción de 21 puntos de referencia (*landmarks*) por mano y superposición visual opcional en canvas.
   - Reconocimiento local en navegador de señas estáticas aisladas del vocabulario validado.
   - Visualización textual de la seña reconocida junto con un indicador visual de confianza (orientativo, no absoluto).
   - Detección y rechazo controlado de señas desconocidas, gestos fuera de vocabulario o predicciones inciertas.
   - Estabilización temporal para evitar parpadeo y repeticiones involuntarias.
3. **Construcción de mensajes y salida multimodal:**
   - Inserción bajo confirmación manual del usuario de las señas reconocidas para componer mensajes, con edición, borrado y limpieza.
   - Conversión de texto a voz (TTS) mediante Web Speech API (`SpeechSynthesis`), con manejo de voces en español y degradación elegante.
   - Copia al portapapeles y compartición voluntaria del mensaje.
   - Historial voluntario (*opt-in*) de mensajes guardados con opción de eliminación.
4. **Plataforma educativa de LSEC:**
   - Biblioteca educativa de señas validadas (categorías, descripción de postura manual y material visual de referencia).
   - Modo de práctica guiada y seguimiento de progreso para usuarios registrados como aprendices (`APR01`).
5. **Gestión de dataset, modelos y administración:**
   - Registro de consentimiento informado y seudonimización para participantes voluntarios adultos (`PAR01`).
   - Captura supervisada de muestras de entrenamiento (priorizando landmarks) y validación lingüística de muestras/etiquetas por especialistas (`ESP01`).
   - Gestión de contenidos educativos por especialistas (`ESP01`).
   - Gestión de versiones del dataset, versiones de modelos ONNX, consulta de métricas experimentales, administración de usuarios/roles y auditoría por administradores (`ADM01`).
   - Gestión de datos personales y derechos ARCO+P.
6. **Capacidades PWA y operación offline:**
   - Instalación como PWA y precaché de la aplicación, runtime de visión artificial, modelo ONNX activo y catálogo básico en IndexedDB/Dexie.js.
   - Reconocimiento estático, construcción de mensajes y consulta básica sin conexión cuando los recursos estén disponibles localmente.

### 3.2 Estrategia para la Selección del Vocabulario Inicial (15 a 30 Señas Estáticas)

No se fijan todavía de manera definitiva las señas exactas en la Fase 0 porque su selección depende de tres compuertas obligatorias a ejecutarse en la Fase 3:

1. **Compatibilidad lingüística verificada con LSEC:** Cada seña candidata deberá contrastarse contra el *Diccionario Oficial de la LSEC (FENASEC)* / *Diccionario "Gabriel Román" (CONADIS)* y recibir aprobación expresa de al menos un especialista acreditado en LSEC (`ESP01`).
2. **Viabilidad técnica de reconocimiento estático basado en manos:** Una seña solo es elegible para la Versión 1.0 si:
   - Su identidad distintiva radica en una **configuración manual estática** (una o dos manos) sin requerir trayectoria de movimiento obligatoria para diferenciarse de otra seña del conjunto.
   - No depende obligatoriamente de la expresión facial, contacto con partes específicas del rostro/cuerpo fuera del encuadre de manos o contexto sintáctico para ser inequívoca.
   - Presenta separabilidad geométrica razonable respecto al resto del vocabulario seleccionado (evitando pares casi idénticos en 2D/3D si generan confusión estructural).
3. **Disponibilidad de datos suficientes:** Factibilidad de recolectar el mínimo de muestras válidas por participante definido en [09_estrategia_dataset.md](09_estrategia_dataset.md).

**Propuesta de vocabulario preliminar candidato (25 señas estáticas de LSEC – Sujeto a validación obligatoria por `ESP01`):**

Con base en el marco normativo del *Diccionario Oficial de la LSEC* (FENASEC) / *Diccionario Digital "Gabriel Román"* (CONADIS) y en tesis ecuatorianas verificadas (ESPE, UTPL, ESPOCH, EPN, UNACH, UPS, PUCE) que diferencian las configuraciones estáticas de las cinésicas en el alfabeto dactilológico y los numerales básicos de LSEC, se propone la siguiente lista preliminar de **25 señas candidatas**. **No se inventan configuraciones de dedos ni equivalencias con ASL/LSC/LSE.**

| N.° | Etiqueta propuesta | Categoría | Fuente de referencia verificada | Manos necesarias | Necesidad de movimiento | Necesidad de expresión facial | Viabilidad por landmarks | Estado de validación lingüística |
|---|---|---|---|---|---|---|---|---|
| 1–5 | **Vocales: A, E, I, O, U** (5 clases) | Alfabeto dactilológico LSEC | CONADIS / FENASEC; estudios LSEC (LACCEI/REDI, UTPL, ESPE) | 1 mano | No (estáticas) | No | Alta | Pendiente validación `ESP01` |
| 6–19 | **Consonantes estáticas candidatas: B, C, D, F, G, H, L, M, N, P, R, S, T, V** (14 clases) | Alfabeto dactilológico LSEC | CONADIS / FENASEC; tesis ecuatorianas LSEC (UTPL, ESPE, ESPOCH, PUCE) | 1 mano | No reportado (verificar variantes) | No | Media-Alta (revisar pares con oclusión en Fase 4) | Pendiente validación `ESP01` |
| 20–25 | **Numerales básicos: 0, 1, 2, 3, 4, 5** (6 clases) | Numerales LSEC | CONADIS / FENASEC; tesis ecuatorianas LSEC (EPN, UNACH, UPS, UTPL) | 1 mano | No (estáticos) | No | Alta (verificar no confusión con letras similares como O/0 o V/2) | Pendiente validación `ESP01` |

**Exclusiones técnicas y lingüísticas justificadas del vocabulario preliminar:**
- **Letras excluidas por requerir movimiento cinésico en LSEC:** **J, K, Ñ, Q, W, X, Y, Z** (reportadas en investigaciones ecuatorianas sobre dactilología LSEC como señas que incorporan trayectoria o giro obligatorio) y dígrafos dinámicos (`CH`, `LL`, `RR` si aplican).
- **Numerales 6, 7, 8 y 9:** Se reservan temporalmente fuera del listado preliminar hasta que `ESP01` confirme si su articulación en LSEC implica movimiento de muñeca o alta ambigüedad 2D/3D con letras del alfabeto.
- **Señas léxicas cotidianas (ej. saludos o cortesía):** Solo se considerarán como sustituto o complemento dentro del rango de 15–30 clases si `ESP01` verifica expresamente en la Entrega 3.1 que en LSEC no requieren desplazamiento, contacto corporal fuera de encuadre ni rasgo no manual obligatorio.

> **Criterio de prudencia:** Si durante la validación lingüística con `ESP01` o el análisis inicial de separabilidad (Fase 3–4) algún par entre alfabeto y numerales (p. ej., `O` vs `0` o `V` vs `2`) resulta idéntico o indistinguible en LSEC estática sin contexto, se excluirá o separará por modo/subconjunto, manteniéndose siempre dentro del rango aprobado de **15 a 30 clases estáticas inequívocas**.

---

## 4. Funcionalidades Fuera del Alcance Inicial (Versión 1.0)

Las siguientes capacidades quedan **expresamente excluidas** de la primera versión y se documentan únicamente como posibles líneas de trabajo futuro:

| Funcionalidad excluida | Motivo de exclusión en V1.0 | Posible línea de trabajo futuro |
|---|---|---|
| Traducción completa de LSEC | Requiere vocabulario extenso, modelado gramatical visogestual y corpus masivo aún inexistente de forma abierta. | Corpus comunitario ampliado y modelos secuenciales. |
| Interpretación de conversaciones continuas | Implica segmentación temporal de señas continuas (*coarticulación*) y análisis discursivo. | Reconocimiento continuo (CSLR) con Transformers/CTC. |
| Reconocimiento de señas dinámicas complejas | Requiere secuencias temporales de fotogramas y modelos espacio-temporales (LSTM/GRU/ST-GCN). | Versión 2.0 con clasificación de secuencias de landmarks. |
| Interpretación gramatical avanzada (LSEC ↔ Español) | La gramática de LSEC difiere sintácticamente del español oral/escrito. | Módulo de procesamiento de lenguaje natural especializado. |
| Reconocimiento de expresiones faciales lingüísticas | Exige detección de rasgos no manuales (cejas, boca, inclinación de cabeza) y mayor sensibilidad de privacidad. | Integración futura de *Face Landmarker* con protocolo ético reforzado. |
| Movimientos corporales complejos | Requiere encuadre de torso completo y *Pose Landmarker* en escenarios menos controlados. | Integración de *Holistic / Pose Landmarker*. |
| Reconocimiento simultáneo de múltiples personas | Eleva complejidad de seguimiento, oclusión y carga computacional en navegador móvil. | Segmentación multipersona en hardware de mayor capacidad. |
| Traducción entre distintas lenguas de señas | Excede el objetivo nacional centrado en Ecuador y exige corpora multilingües paralelos. | Cooperación académica regional. |
| Identificación biométrica / reconocimiento facial | Contrario al principio de minimización y finalidad del proyecto; genera alto riesgo legal bajo LOPDP. | **Descartado permanentemente** por principios éticos y de privacidad. |
| Generación de avatares intérpretes 3D | Corresponde a síntesis de señas (Español → LSEC), sentido inverso al objetivo actual. | Proyecto complementario de síntesis LSEC. |
| Sustitución de intérpretes humanos profesionales | Inviable técnica, ética y lingüísticamente. | **Nunca aplicable**; la tecnología es siempre complementaria. |

---

## 5. Criterios de Éxito del Proyecto (Macro-nivel)

El proyecto se considerará exitoso al finalizar la Fase 8 si cumple verificablemente:
1. Funcionamiento estable de la PWA con inferencia local (en línea y sin conexión) para el vocabulario validado de 15–30 señas estáticas de LSEC.
2. Evaluación experimental rigurosa sin fuga de participantes, alcanzando o analizando con rigor científico las metas definidas en [10_estrategia_inteligencia_artificial.md](10_estrategia_inteligencia_artificial.md).
3. Cumplimiento documental y técnico de los controles de privacidad (LOPDP), seguridad (RLS, cero persistencia cotidiana) y accesibilidad (WCAG 2.2 AA).
4. Validación positiva de usabilidad (meta SUS ≥ 75) y utilidad percibida en pruebas piloto controladas con usuarios y especialistas.
