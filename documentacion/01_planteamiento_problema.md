# 01. Planteamiento del Problema

**Proyecto:** Signa AI – Sistema inteligente de reconocimiento de la Lengua de Señas Ecuatoriana mediante visión artificial y aprendizaje automático para facilitar la comunicación inclusiva.  
**Eslogan:** *Conectando personas, eliminando barreras.*  
**Fase:** Fase 0 – Análisis inicial e Ingeniería de Requisitos.  
**Estado:** Borrador para revisión y aprobación formal.

---

## 1. Contexto General

En el Ecuador, la **Lengua de Señas Ecuatoriana (LSEC)** constituye la lengua natural de la comunidad sorda del país. Existen esfuerzos institucionales verificables para su documentación y difusión, tales como el *Diccionario Oficial de la Lengua de Señas Ecuatoriana* publicado originalmente en 2012 por la Federación Nacional de Personas Sordas del Ecuador (FENASEC) y su versión digital interactiva, el *Diccionario de Lengua de Señas Ecuatoriano "Gabriel Román"*, desarrollado de forma conjunta entre el Consejo Nacional de Igualdad de Discapacidades (CONADIS), la FENASEC y la Universidad Tecnológica Indoamérica.

Sin embargo, en la interacción cotidiana dentro de entornos educativos, comerciales, institucionales y sociales, las personas sordas usuarias de LSEC enfrentan barreras comunicativas recurrentes al interactuar con personas oyentes que desconocen esta lengua. La ausencia de herramientas digitales accesibles, localizadas específicamente para la LSEC y operables en dispositivos cotidianos limita los intercambios comunicativos básicos cuando no se dispone de un intérprete humano profesional.

> **Nota sobre rigor informativo:** En esta etapa de análisis no se incorporan cifras censales ni porcentajes poblacionales sobre discapacidad auditiva en el Ecuador sin respaldo directo de un boletín estadístico verificado. La consulta y citación de cifras oficiales del INEC o del Registro Nacional de Discapacidades (CONADIS / Ministerio de Salud Pública) queda registrada como actividad pendiente de validación documental para el marco teórico académico.

---

## 2. Definición del Problema

El problema central que aborda Signa AI puede formularse en tres dimensiones interrelacionadas:

1. **Brecha comunicativa en interacciones básicas:** Cuando una persona sorda usuaria de LSEC necesita comunicarse con una persona oyente que no domina la lengua, la comunicación inmediata se dificulta, generando dependencia de terceros o recurriendo a escritura manual que puede no ser igualmente fluida o accesible en todos los contextos.
2. **Escasez de soluciones tecnológicas específicas para LSEC:** La mayoría de prototipos y conjuntos de datos abiertos disponibles a nivel internacional corresponden a otras lenguas de señas (como ASL en Estados Unidos, LSE en España o LSC en Colombia). Las lenguas de señas **no son universales**; asumir equivalencia léxica o gramatical entre ellas produce errores comunicativos y lingüísticos graves.
3. **Barreras técnicas, de privacidad y de conectividad:** Muchas soluciones experimentales de reconocimiento de señas requieren hardware especializado (guantes con sensores, cámaras de profundidad), dependen de servidores remotos con envío continuo de video (generando riesgos de privacidad y latencia) o dejan de funcionar sin conexión a Internet.

---

## 3. Oportunidad Tecnológica y Propuesta de Solución

Signa AI propone diseñar y evaluar, bajo un enfoque **académico, experimental, tecnológico e inclusivo**, una **Aplicación Web Progresiva (PWA)** capaz de reconocer un conjunto acotado y lingüísticamente validado de **señas estáticas aisladas de la LSEC** mediante la cámara convencional del dispositivo del usuario.

La propuesta combina:
- **Visión artificial local en el navegador:** Extracción de puntos de referencia de las manos (*hand landmarks*) sin requerir sensores externos ni transmitir video en tiempo real a servidores remotos.
- **Aprendizaje automático propio y reproducible:** Entrenamiento y comparación experimental de modelos supervisados sobre un **dataset híbrido** (datos públicos verificadamente compatibles con LSEC + muestras propias autorizadas y validadas por especialistas).
- **Comunicación multimodal e inclusiva:** Conversión de las señas reconocidas y confirmadas por el usuario en texto escrito, construcción manual de mensajes, síntesis de voz opcional y consulta/práctica educativa.
- **Operación local y offline:** Procesamiento preferentemente en el dispositivo para proteger la privacidad, reducir latencia y permitir el uso básico aun sin conectividad continua.

---

## 4. Delimitación y Alcance Ético-Lingüístico

Para mantener honestidad científica y respeto hacia la comunidad sorda ecuatoriana, se establecen desde el inicio las siguientes delimitaciones innegociables:

- **Especificidad lingüística (LSEC):** El sistema reconoce exclusivamente señas validadas de la Lengua de Señas Ecuatoriana. No se utilizarán datasets de ASL, LSC, LSE u otras lenguas de señas como sustitutos de LSEC.
- **Alcance estático inicial:** La primera versión se circunscribe a **señas estáticas aisladas** reconocibles principalmente por configuración manual. Se reconoce expresamente que la LSEC es una lengua visogestual completa que integra movimiento, orientación espacial, ubicación corporal y rasgos no manuales (expresiones faciales), elementos que quedan fuera de la primera versión.
- **No sustitución de intérpretes:** Signa AI es una herramienta tecnológica experimental de apoyo para interacciones acotadas y aprendizaje introductorio. **No pretende ni puede sustituir a intérpretes profesionales de LSEC.**
- **Validación empírica pendiente:** No se afirma en esta fase que el sistema mejore efectivamente la inclusión social ni que garantice una precisión comunicativa determinada; dichos extremos deberán evaluarse rigurosamente mediante la metodología de investigación definida en el documento [13_metodologia_investigacion.md](13_metodologia_investigacion.md).

---

## 5. Diagrama de Contexto del Sistema

El siguiente diagrama representa a **Signa AI** como caja negra y sus interacciones principales con los actores humanos, las capacidades locales del dispositivo y los servicios externos de soporte.

```mermaid
flowchart LR
    USU["USU01: Usuario General\n(Sin registro)"]
    APR["APR01: Aprendiz\n(Registrado)"]
    PAR["PAR01: Participante\nVoluntario (>=18)"]
    ESP["ESP01: Especialista LSEC\n(Acreditado)"]
    ADM["ADM01: Administrador"]

    SIGNA(("Signa AI\nPWA de Reconocimiento\nLSEC y Aprendizaje"))

    DEV["Dispositivo del Usuario\n(Camara, CPU/GPU, Navegador,\nIndexedDB, Web Speech API)"]
    CLOUD["Servicios en la Nube\n(Supabase Auth, PostgreSQL,\nStorage Privado)"]
    PUB["Fuentes Publicas LSEC\n(Repositorios verificados\ncon licencia abierta)"]

    USU -->|"Señas ante camara, seleccion de mensajes, consulta biblioteca"| SIGNA
    SIGNA -->|"Texto reconocido, confianza, voz TTS, guias visuales"| USU

    APR -->|"Practicas LSEC, credenciales, gestion datos personales"| SIGNA
    SIGNA -->|"Retroalimentacion visual, progreso de aprendizaje"| APR

    PAR -->|"Consentimiento informado, realizacion de señas (supervisado)"| SIGNA
    SIGNA -->|"Comprobante de consentimiento, gestion derechos ARCO+P"| PAR

    ESP -->|"Captura supervisada, validacion de muestras y contenidos LSEC"| SIGNA
    SIGNA -->|"Cola de validacion, catalogo educativo, reportes"| ESP

    ADM -->|"Gestion de roles, versiones de dataset/modelos, auditoria"| SIGNA
    SIGNA -->|"Metricas experimentales, bitacora administrativa"| ADM

    SIGNA <-->|"Procesamiento local de video,\ninferencia ONNX y cache offline"| DEV
    SIGNA <-->|"Autenticacion, metadatos, catalogo,\nmuestras autorizadas y modelos"| CLOUD
    PUB -.->|"Ingesta controlada en Fase 3\n(previa verificacion de licencia)"| SIGNA
```

---

## 6. Justificación del Proyecto

| Dimensión | Justificación |
|---|---|
| **Social e inclusiva** | Explora el uso de tecnología web abierta y accesible (WCAG 2.2 AA) para reducir fricciones en interacciones cotidianas básicas y fomentar el interés de personas oyentes por aprender vocabulario inicial de LSEC. |
| **Académica y científica** | Contribuye a un área de bajos recursos lingüísticos digitales (*low-resource sign language*), aplicando un protocolo experimental riguroso con división por participante, manejo de señas desconocidas y trazabilidad completa. |
| **Tecnológica** | Demuestra la viabilidad de combinar visión artificial en el navegador (MediaPipe), inferencia local multiplataforma (ONNX Runtime Web) y capacidades PWA offline sin sacrificar la privacidad del usuario. |
| **Jurídica y ética** | Integra desde el diseño (*Privacy by Design*) los principios de la Ley Orgánica de Protección de Datos Personales (LOPDP) de Ecuador, minimizando la recolección de datos sensibles y evitando el procesamiento de video en servidores remotos durante el uso cotidiano. |

---

## 7. Clasificación de Información en este Documento

- **Información verificada:** Existencia del Diccionario Oficial de LSEC (FENASEC, 2012) y del Diccionario Digital "Gabriel Román" (CONADIS/FENASEC/Universidad Tecnológica Indoamérica); independencia lingüística entre distintas lenguas de señas.
- **Propuestas técnicas:** Enfoque PWA con procesamiento local, modelo híbrido de dataset y alcance acotado a señas estáticas aisladas.
- **Aspectos pendientes de investigación:** Revisión y citación formal de cifras estadísticas oficiales del Ecuador (INEC/CONADIS) para sustentar el capítulo de contexto del documento académico final.
