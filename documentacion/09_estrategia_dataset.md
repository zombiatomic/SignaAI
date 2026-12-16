# 09. Estrategia de Construcción del Dataset Híbrido

**Proyecto:** Signa AI  
**Fase:** Fase 0 – Análisis inicial e Ingeniería de Requisitos  
**Restricción de etapa:** En esta fase no se descargan datasets ni se capturan imágenes, videos o landmarks de participantes. Toda cifra propuesta para la recolección propia es una **meta de planificación**, no un dato ya recolectado.

---

## 1. Principio Rector del Dataset Híbrido

Signa AI utilizará un **dataset híbrido de señas estáticas aisladas de la Lengua de Señas Ecuatoriana (LSEC)** que combine:
1. **Subconjuntos verificados de fuentes públicas auténticamente LSEC** (si y solo si superan verificación de licencia, calidad y carácter estático en la Entrega 3.1).
2. **Muestras propias autorizadas**, capturadas bajo protocolo ético y LOPDP y validadas por especialistas en LSEC (`ESP01`).

> **Regla innegociable (`RN01`):** Queda estrictamente prohibido incorporar datasets de ASL, LSC (Colombia), LSE (España), LIBRAS u otras lenguas de señas como si correspondieran a LSEC.

---

## 2. Investigación Preliminar de Fuentes Públicas y Recursos de LSEC

A partir de una auditoría documental en repositorios abiertos (Zenodo, Mendeley Data, Kaggle, Roboflow Universe) y portales oficiales ecuatorianos, se diferencian estrictamente **datasets entrenables**, **diccionarios educativos** y **recursos audiovisuales/académicos**.

### 2.1 Tabla Consolidada de Fuentes Identificadas (Clasificación Taxonómica)

| Nombre | URL original | Tipo de recurso | Institución responsable | Lengua | Formato | N.° clases | N.° muestras | Disponibilidad | Licencia | Compatibilidad con Signa AI | Estado de verificación |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **AI-Ready Ecuadorian Sign Language Corpus** (v1.0.0 / v1.0.1) | `https://zenodo.org/records/21001360` (DOI: `10.5281/zenodo.21001360`) | **Dataset público potencialmente entrenable** | Colaboración UTI, PUCE, EPN, UPS con apoyo de CEDIA | LSEC | Archivos `.zip` con videos y anotaciones ELAN | Pendiente inspección directa (niveles léxico y oracional) | 1.270 videos (1.142 léxicos, 128 oracionales) | Acceso abierto en Zenodo (sin descargar en Fase 0) | **CC BY 4.0** | **Parcial / Condicional:** 100% LSEC y abierto, pero orientado a video léxico/oracional (predominio probable de señas dinámicas; requiere verificar si contiene clases estáticas y trazabilidad de firmantes). | Metadatos y DOI verificados; contenido interno **pendiente en Entrega 3.1**. |
| **Diccionario Digital de LSEC "Gabriel Román"** / **Diccionario Oficial LSEC (2012)** | `https://www.consejodiscapacidades.gob.ec` y `https://www.fenasec.ec` | **Diccionario educativo y recurso audiovisual de referencia** *(NO es dataset ML autorizado)* | CONADIS, FENASEC y Universidad Tecnológica Indoamérica | LSEC | Plataforma web con gráficos y videos explicativos | ~5.000 términos | 1–2 referencias por término | Libre acceso web para consulta educativa | Derechos institucionales (no licencia de dataset ML) | **Solo referencia lingüística** para `ESP01`. Prohibido usarlo automáticamente como dataset de entrenamiento o hacer *scraping*. | Verificado como referencia institucional. |
| **Trabajos académicos ecuatorianos (EPN, UPS, ESPE, UTPL, LACCEI/REDI, Revista Odigos)** | Repositorios universitarios institucionales (sin enlace único de descarga abierta verificada) | **Literatura académica / Datasets privados de tesis** | Universidades ecuatorianas varias | LSEC | Reportados en artículos/tesis (RGB o landmarks MediaPipe) | Variable (ej. 5 vocales o 26–29 letras) | Variable (reportados en artículos) | **No verificada como descarga abierta reutilizable** | No verificada / restringida | **No utilizable** en el estado actual sin cesión formal y licencia verificable. | Verificado que no hay acceso abierto comprobado en Kaggle, Mendeley Data ni Roboflow Universe. |

> **Declaración expresa de limitación de fuentes públicas (Auditoría Fase 0):** A la fecha de cierre de la Fase 0, **no existe un dataset público abierto, verificado y listo para descarga directa que cubra de forma garantizada entre 15 y 30 señas estáticas de LSEC con diversidad de participantes y dispositivos**. El único corpus abierto de LSEC con licencia verificada identificado (*AI-Ready Ecuadorian Sign Language Corpus*, Zenodo, CC BY 4.0) es un corpus de video léxico/oracional cuya utilidad real para señas estáticas debe comprobarse en la **Compuerta Temprana de la Entrega 3.1**. En ningún caso se usarán datasets de ASL, LSC, LSE u otras lenguas de señas.

### 2.2 Estrategia de Contingencia (Plan Alternativo de Recolección Propia sin Modificar la Estrategia Híbrida Aprobada)
La estrategia aprobada continúa siendo **híbrida** mientras no exista autorización expresa para cambiarla:
- **Plan A (Híbrido completo):** En la Entrega 3.1 se inspecciona *AI-Ready Ecuadorian Sign Language Corpus* (y cualquier nuevo repositorio abierto LSEC verificado). Si contiene señas estáticas compatibles, con licencia válida e identificación clara de firmantes, se extraen landmarks con MediaPipe, se validan por `ESP01` y se integran.
- **Plan B (Contingencia – Recolección propia predominante dentro del marco híbrido):** Si la auditoría de la Entrega 3.1 confirma que las fuentes públicas no aportan clases estáticas utilizables o carecen de identificación de firmantes suficiente, **el dataset propio autorizado pasará a cubrir entre el 80% y el 100% de las muestras del vocabulario estático**, manteniendo documentada la limitación de fuentes públicas y solicitando autorización formal si se requiriera pasar formalmente a estrategia 100% propia.

### 2.3 Restricción Obligatoria si una Fuente Pública No Identifica Participantes
Si un dataset público compatible **no incluye identificadores verificables de firmante/participante** (`firmante_verificado = false`), existe un riesgo crítico de contaminación experimental (*data leakage*) si sus muestras se reparten aleatoriamente entre entrenamiento y prueba. Por tanto, se impone la siguiente restricción obligatoria (`RN16`):
1. **Prohibido dividir aleatoriamente** una fuente sin identificador de firmante entre `train`, `validation` y `test`.
2. Solo podrá emplearse, previa validación por `ESP01`, como **bloque auxiliar íntegro dentro de `train`** (nunca en `validation` ni en `test`, los cuales permanecerán conformados 100% por participantes propios no vistos) o bien descartarse del entrenamiento si introduce sesgo de dominio.

---

## 3. Protocolo de Recolección de Datos Propios

### 3.1 Condiciones Éticas y Legales Previas
- **Participantes:** Personas adultas voluntarias (**≥ 18 años**), priorizando diversidad de género, tamaño de mano, tono de piel y lateralidad (personas sordas usuarias de LSEC, intérpretes/especialistas y voluntarios entrenados bajo supervisión directa de `ESP01`).
- **Consentimiento informado (`CU22`):** Independiente del uso normal de la PWA, granular (casillas no premarcadas para investigación, captura de landmarks y —opcionalmente— imagen privada de referencia) y revocable.
- **Seudonimización (`RN07`):** Cada participante recibe un código `PART-XXXX` sin relación con sus datos personales identificativos.

### 3.2 Variables de Diversidad Controlada en la Captura
Para evitar modelos sobreajustados a un único entorno de laboratorio, el protocolo exige variabilidad sistemática por clase y participante:
1. **Iluminación:** Al menos 2–3 condiciones (luz natural frontal, iluminación interior estándar, iluminación lateral moderada).
2. **Distancia respecto a la cámara:** 3 rangos aproximados (cerca ~40 cm, media ~65 cm, media-lejos ~90 cm), asegurando mano completamente visible.
3. **Orientación y ángulo:** Postura frontal estándar + variaciones naturales leves de inclinación/ángulo de cámara (±10°–15°), sin desvirtuar la seña LSEC.
4. **Mano utilizada:** Registro explícito de mano derecha, izquierda o ambas (según seña y lateralidad del participante).
5. **Dispositivos:** Captura distribuida entre cámaras web de laptop/escritorio y cámaras frontales de teléfonos móviles (Android/iOS).
6. **Sesiones:** Idealmente más de una toma/microsesión por clase con reposicionamiento de la mano entre capturas (evitar 50 fotogramas idénticos tomados en 1 segundo, lo cual crea duplicados casi exactos y falsa sensación de volumen).

### 3.3 Política de Almacenamiento: Landmarks vs. Imágenes/Videos
- **Prioridad obligatoria (`RN08`):** Almacenar exclusivamente **vectores de 21 landmarks 3D por mano** (coordenadas en imagen + coordenadas de mundo + lateralidad + metadatos de sesión). Esto minimiza peso, protege privacidad al no guardar rostro ni fondo y reduce riesgos bajo LOPDP.
- **Justificación estricta para almacenamiento opcional de imágenes de referencia:** Solo se permitirá guardar una fracción acotada de imágenes estáticas recortadas o de referencia en un **bucket privado de Supabase Storage** (nunca público) cuando concurran **ambas** condiciones:
  1. Necesidad técnica/lingüística justificada: permitir que un especialista `ESP01` verifique visualmente en `CU15` casos ambiguos donde el esqueleto 2D/3D de landmarks por sí solo podría no bastar para confirmar contacto o posición exacta de dedos.
  2. Consentimiento específico e independiente (`almacenamiento_imagen_privada`) firmado por el participante adulto.
  - Dichas imágenes tendrán plazo de retención limitado a la fase de validación/auditoría del proyecto y se eliminarán de forma segura al finalizar o ante revocación. **No se grabarán videos continuos crudos** en esta primera versión salvo que se apruebe una enmienda ética formal.

### 3.4 Control de Calidad y Validación por Especialistas (`ESP01`)
Toda muestra capturada ingresa como `pendiente_validacion` y debe superar:
1. **Control técnico automático:** Presencia completa de 21 landmarks sin `NaN`, confianza de detección de MediaPipe ≥ umbral mínimo, mano dentro del área útil (no cortada en bordes) y control de similitud contra la muestra inmediata anterior (para evitar duplicados idénticos).
2. **Validación lingüística (`CU15`):** Un especialista `ESP01` verifica correspondencia exacta con la configuración de LSEC y aprueba, reetiqueta o rechaza con motivo documentado.
3. **Control de concordancia inter-evaluador:** Si participan ≥ 2 especialistas, se audita una submuestra aleatoria (ej. 10%–15%) a doble ciego para calcular el índice **Kappa de Cohen** (meta ≥ 0,80).

---

## 4. Integración, Limpieza, Balanceo y Versionamiento del Dataset

### 4.1 Diagrama del Proceso de Captura, Integración y Validación

```mermaid
flowchart TD
    A["Fuentes Publicas LSEC\n(ej. Zenodo CC BY 4.0)\nVerificadas en Entrega 3.1"] --> B["Extraccion de landmarks\ncon la misma version de MediaPipe"]
    C["Participante Adulto PAR01\nConsentimiento + Seudonimo (CU22)"] --> D["Sesion de Captura Supervisada\npor ESP01 (CU14)"]
    D --> E["Filtro Tecnico Automatico\n(21 puntos completos, sin NaN, sin bordes)"]
    B --> F["Homologacion de Etiquetas\nal catalogo_senas LSEC"]
    E --> F
    F --> G["Cola de Validacion Linguistica\npor Especialista ESP01 (CU15)"]
    G --> H{"Aprobada en LSEC?"}
    H -->|"Rechazada"| I["Descartada con motivo\nauditable (no entra a ML)"]
    H -->|"Aprobada"| J["Deduplicacion y Analisis\nde Outliers / Equilibrio de Clases"]
    J --> K["Particion Estricta por Participante\n(Train / Val / Test - 0 fuga)"]
    K --> L["Congelamiento de Version SemVer\n+ Checksum SHA-256 (CU24)"]
```

### 4.2 Mecanismos de Integración y Control de Calidad
1. **Homologación de etiquetas:** Toda fuente pública y propia se mapea a los identificadores canónicos `codigo_clase` definidos en `catalogo_senas`.
2. **Normalización de formatos:** Todas las fuentes (incluyendo fotogramas estáticos extraídos de fuentes públicas) se procesan con la **misma versión exacta** de MediaPipe Hand Landmarker y el mismo esquema de normalización JSON.
3. **Detección de duplicados y casi-duplicados:** Hash criptográfico para duplicados exactos + distancia euclidiana mínima entre vectores normalizados consecutivos de un mismo participante dentro de una misma sesión (evitando explosión artificial de fotogramas redundantes).
4. **Detección de datos anómalos (outliers):** Análisis de distribución de longitudes de falanges normalizadas y distancias intra-clase para remitir posibles errores de detección a `requiere_revision`.
5. **Equilibrio de clases:** Se procurará una distribución balanceada en captura (±15% entre clases). Si persiste desbalance leve, se aplicará ponderación de clases (`class_weight='balanced'`) o aumentación geométrica controlada **exclusivamente dentro del conjunto de entrenamiento** (nunca antes de dividir).
6. **Trazabilidad de procedencia y versionamiento:** Cada muestra conserva `origen` (`propia` o `publica`), `fuente_publica_ref` o `participante_id` seudonimizado, y cada versión congelada (`v1.0.0`, `v1.1.0`, etc.) genera su lista inmutable en `dataset_muestras` con checksum SHA-256.
7. **Prevención absoluta de contaminación (*data leakage*) y control de sesiones relacionadas:** La partición `train` / `validation` / `test` se realiza **estrictamente agrupada por participante/firmante** (`RN16`), asegurando además que todas las sesiones relacionadas de un mismo participante pertenezcan al mismo bloque y evitando ráfagas de fotogramas consecutivos casi idénticos dentro de una misma sesión. Ninguna muestra aumentada ni capturada de un participante de `test` puede existir en `train` o `validation`. Para fuentes públicas sin ID de firmante aplica la restricción de la Sección 2.3.

---

## 5. Propuesta Inicial de Tamaño de Muestra (Planificación Académica)

> **Advertencia explícita:** Las cantidades siguientes son **metas propuestas de recolección** para evaluación y aprobación académica; **ninguna muestra ha sido recolectada aún**.

| Parámetro | Meta mínima viable (piloto) | Meta recomendada (objetivo) | Justificación técnica y académica |
|---|---|---|---|
| **Vocabulario (clases válidas)** | 15 señas estáticas LSEC | 20 – 25 señas estáticas LSEC (máx. 30) | Equilibra utilidad comunicativa/educativa con viabilidad de recolección rigurosa en un proyecto académico. |
| **Participantes voluntarios (`PAR01`)** | 12 participantes adultos | 20 – 25 participantes adultos | Permite reservar al menos 3–5 participantes completamente no vistos para prueba final (`test`) y ejecutar validación cruzada por grupos (`GroupKFold` de 5 pliegues). |
| **Muestras independientes por clase y por participante** | 15 muestras variadas (con reposicionamiento entre tomas) | 20 – 25 muestras variadas (distintas luces/distancias/ángulos leves) | Evita sobreajuste por fotogramas repetidos y captura variabilidad postural real. |
| **Volumen total estimado (clases válidas)** | ~2.700 – 4.500 muestras válidas | ~8.000 – 15.000 muestras válidas | Suficiente para entrenar clasificadores tabulares sobre vectores de ~128 características (RF, SVM, MLP) con alta estabilidad estadística y bajo riesgo de sobreajuste. |
| **Conjunto de señas desconocidas / gestos negativos (OOD)** | ≥ 300 muestras de al menos 6 participantes (posturas relajadas, gestos aleatorios, señas LSEC fuera de vocabulario) | ≥ 600 – 1.000 muestras variadas | Indispensable para calibrar y evaluar la tasa de aceptación incorrecta (FAR) de señas desconocidas sin contaminar las clases válidas. |

### Viabilidad Académica de la Propuesta
Un protocolo de **20 participantes × 20 clases × 20 muestras** (8.000 muestras) requiere aproximadamente **15 a 20 minutos efectivos por participante** (incluyendo explicación y consentimiento informado), lo cual equivale a unas 6–7 horas totales de sesiones supervisadas distribuidas en 2 a 3 semanas durante la Fase 3. Esto resulta completamente viable en un entorno universitario con apoyo de especialistas en LSEC y voluntarios adultos.
