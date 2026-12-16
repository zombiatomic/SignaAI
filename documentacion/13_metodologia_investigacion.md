# 13. Metodología de Investigación

**Proyecto:** Signa AI  
**Fase:** Fase 0 – Análisis inicial e Ingeniería de Requisitos  
**Principio de rigor académico:** No se formula ninguna afirmación previa de que el sistema mejora la inclusión social ni de que logra una precisión específica sin evidencia empírica recolectada y analizada en la Fase 8.

---

## 1. Pregunta de Investigación

> **Pregunta principal:**  
> ¿En qué medida una aplicación web progresiva de ejecución local basada en extracción de puntos de referencia de manos y aprendizaje automático supervisado permite reconocer con precisión, baja latencia, usabilidad y accesibilidad un vocabulario validado de señas estáticas aisladas de la Lengua de Señas Ecuatoriana (LSEC) en escenarios de comunicación básica y práctica introductoria?

**Subpreguntas específicas:**
1. ¿Qué algoritmo supervisado clásico o neuronal ligero (Random Forest, SVM o MLP) ofrece el mejor equilibrio entre F1-score macro en participantes no vistos, rechazo de señas desconocidas, tamaño de artefacto y latencia en navegador mediante ONNX Runtime Web?
2. ¿Cuál es el nivel de usabilidad percibida, accesibilidad técnica (WCAG 2.2 AA) y utilidad comunicativa percibida reportado por usuarios reales durante tareas acotadas con Signa AI?

---

## 2. Tipo de Investigación y Enfoque Metodológico

- **Tipo de investigación:** Aplicada, tecnológica y experimental/cuasi-experimental (en su componente de evaluación con usuarios), de alcance descriptivo-evaluativo.
- **Enfoque metodológico:** **Mixto (cuantitativo predominante con complemento cualitativo)**:
  - *Componente cuantitativo:* Evaluación experimental del modelo de IA (métricas predictivas, rechazo OOD y rendimiento computacional) y evaluación cuantitativa de usabilidad (tasa de éxito en tareas, tiempos, escala SUS) y accesibilidad.
  - *Componente cualitativo:* Observación estructurada, entrevistas breves o retroalimentación abierta de especialistas en LSEC y participantes piloto sobre claridad lingüística, pertinencia del vocabulario, barreras residuales y percepción de utilidad.

---

## 3. Separación Obligatoria de Dimensiones de Evaluación

Para evitar falacias metodológicas comunes en sistemas de reconocimiento de señas, la investigación separa explícitamente **dos niveles independientes de evaluación**:

1. **Evaluación técnica del modelo y del sistema (Fase 4 y Entregas 8.1–8.3):**
   - Mide el desempeño algorítmico y computacional en condiciones controladas y semi-controladas (generalización a participantes no vistos, rechazo de gestos fuera de vocabulario, latencia en navegador, operación offline, seguridad).
   - *Un alto Accuracy en el modelo NO implica automáticamente utilidad comunicativa en la vida real.*
2. **Evaluación de usabilidad, accesibilidad y utilidad comunicativa percibida con usuarios reales (Entrega 8.4):**
   - Mide si personas reales (oyentes aprendices, especialistas y, idealmente con apoyo institucional, personas sordas adultas usuarias de LSEC) logran completar tareas concretas de comunicación/práctica de manera autónoma, comprensible y accesible.
   - Se limita a reportar evidencia empírica observada en el piloto, evitando extrapolar conclusiones definitivas sobre "inclusión social a escala nacional".

---

## 4. Diseño Experimental y Variables de Investigación

### 4.1 Variables de la Evaluación Técnica (IA y Desempeño)
- **Variables independientes:** Algoritmo de clasificación (RF, SVM, MLP), esquema de características, umbrales de rechazo ($\tau_{conf}$, $\tau_{margen}$), condiciones ambientales (iluminación, distancia) y tipo de dispositivo/navegador (escritorio vs. móvil, online vs. offline).
- **Variables dependientes:** Accuracy, Precision macro, Recall macro, F1-score macro, matriz de confusión, F1 por clase, FAR (aceptación falsa de señas desconocidas), FRR (rechazo falso de señas válidas), latencia de inferencia (ms), tiempo total de reconocimiento (ms), FPS sostenidos y tamaño del modelo (MB).
- **Variables controladas:** Versión congelada del dataset, partición estricta por participante (`RN16`), semilla aleatoria fija y versión de MediaPipe.

### 4.2 Variables de la Evaluación con Usuarios (UX/Accesibilidad)
- **Variables independientes:** Perfil de usuario (`USU01` sin experiencia previa, `APR01`, `ESP01`), modalidad (escritorio/móvil, online/offline).
- **Variables dependientes:** Tasa de completitud de tareas (%), número de errores operativos, tiempo de tarea, puntuación *System Usability Scale (SUS)* (0–100), puntaje de conformidad WCAG 2.2 AA (errores críticos/serios) y valoración cualitativa de pertinencia lingüística y utilidad percibida.

---

## 5. Población, Muestra y Criterios de Selección

> **Nota:** Las cantidades siguientes constituyen la **propuesta muestral del piloto académico**; estarán sujetas a disponibilidad institucional y aprobación ética antes de su ejecución.

- **Muestra para recolección del dataset (`PAR01`):** Mínimo viable **12 participantes adultos** y meta recomendada **20 a 25 adultos voluntarios (≥ 18 años)** (coherente con [09_estrategia_dataset.md](09_estrategia_dataset.md)), bajo muestreo no probabilístico intencional/por conveniencia buscando diversidad de características de mano y experiencia (priorizando inclusión de personas sordas usuarias de LSEC e intérpretes/especialistas junto a voluntarios guiados por `ESP01`).
- **Muestra para evaluación de usabilidad y utilidad piloto (Entrega 8.4):**
  - Grupo A (Usuarios generales/aprendices oyentes): 10 a 15 adultos sin entrenamiento previo en la herramienta.
  - Grupo B (**Personas sordas usuarias de LSEC y especialistas acreditados**): Se priorizará activamente la participación de **al menos 3 a 5 personas sordas adultas usuarias de LSEC y/o especialistas acreditados**, garantizando sesiones plenamente accesibles (instrucciones visuales claras, ausencia de dependencia auditiva y apoyo de intérprete o facilitador en LSEC cuando corresponda para asegurar consentimiento, comprensión de tareas y retroalimentación auténtica).
- **Criterios de inclusión:** Mayor de 18 años; consentimiento informado firmado/aceptado libremente; participación voluntaria.
- **Criterios de exclusión:** Menores de 18 años en esta fase piloto; negativa a consentimiento; imposibilidad física temporal que cause incomodidad al sostener la postura manual (el confort del participante prima siempre).

---

## 6. Instrumentos de Recolección de Datos

1. **Bitácora experimental automatizada (Python / BD):** Registra hiperparámetros, semillas, matrices de confusión y métricas reales por modelo.
2. **Suite de benchmarks en navegador:** Scripts controlados para medir latencia de inferencia, FPS, uso de memoria y tiempo de carga offline.
3. **Guion de tareas estructuradas de usabilidad:** Conjunto de 5–6 tareas realistas (p. ej., leer aviso y activar cámara, reconocer 3 señas estáticas y armar un mensaje, reproducir voz o pantalla grande, consultar una seña en biblioteca, completar un mini-ejercicio en modo aprendizaje, operar sin conexión).
4. **Cuestionario *System Usability Scale (SUS)* adaptado:**
   - Versión estándar de 10 ítems en español validado (escala Likert 1–5).
   - **Adaptación de accesibilidad obligatoria:** Cuando participen personas sordas usuarias de LSEC, se garantizará que las preguntas del SUS sean plenamente comprensibles (redacción en español claro y, de ser necesario, mediación o explicación en LSEC mediante intérprete/especialista para evitar sesgos por barrera lingüística del español escrito).
5. **Lista de verificación de accesibilidad WCAG 2.2 Nivel AA:** Combinación de herramientas automatizadas (`Lighthouse`, `axe-core`) y protocolo manual (teclado, contraste, lectores de pantalla, modo silencio, simulador de daltonismo).
6. **Guía de entrevista semiestructurada breve (para `ESP01` y participantes):** Preguntas abiertas sobre autenticidad LSEC, claridad de los rechazos de señas desconocidas, comodidad ergonómica y limitaciones percibidas.

---

## 7. Protocolo de Evaluación y Consideraciones Éticas

1. **Aprobación ética y legal previa:** Revisión del protocolo, consentimiento informado y cumplimiento LOPDP por la dirección/comité académico antes de reclutar participantes.
2. **Voluntariedad y no coacción:** Participar o retirarse en cualquier instante no conlleva ningún perjuicio académico ni personal.
3. **Seudonimización en análisis:** Los cuestionarios SUS, bitácoras de tareas y entrevistas se codifican con identificadores anónimos; ningún reporte o tesis divulgará identidades personales sin autorización expresa.
4. **Respeto a la comunidad sorda:** Reconocimiento explícito de la LSEC como lengua propia y de la participación de especialistas/comunidad en los créditos académicos (sin apropiación ni simplificación indebida).

---

## 8. Amenazas a la Validez y Limitaciones del Estudio

| Tipo de amenaza | Descripción | Estrategia de mitigación |
|---|---|---|
| **Validez interna (fuga de datos y sesiones relacionadas)** | Que muestras o sesiones relacionadas de un mismo participante (o de un dataset público sin ID de firmante) caigan en entrenamiento y prueba, inflando artificialmente la precisión. | Partición estricta por participante y por sesiones relacionadas (`RN16`) verificada automáticamente antes de congelar el dataset; prohibición de dividir fuentes públicas sin identificador verificable de firmante. |
| **Validez interna (efecto aprendizaje / orden)** | Que los participantes de usabilidad mejoren solo por memorizar señas durante la prueba. | Separar el rendimiento del modelo del aprendizaje del usuario y documentar experiencia previa en LSEC. |
| **Validez externa (generalización)** | Muestra piloto acotada geográficamente o con iluminación moderada frente a escenarios reales muy diversos (calle, contraluz extremo). | Captura variada en luces, distancias y dispositivos reales; declarar honestamente el dominio operativo validado. |
| **Validez de constructo (alcance lingüístico)** | Confundir el reconocimiento de 15–30 señas estáticas aisladas con "traducción de LSEC". | Acotar todas las conclusiones estrictamente al vocabulario estático evaluado y diferenciar precisión técnica de utilidad comunicativa. |
| **Validez de instrumento (SUS en personas sordas)** | Barreras de comprensión lectora si el cuestionario usa expresiones idiomáticas complejas en español. | Aplicar redacción clara y apoyo en LSEC si corresponde, documentando cualquier adaptación. |

### Limitaciones Declaradas del Estudio
- Cobertura restringida a 15–30 señas estáticas aisladas basadas en configuración manual (sin movimiento continuo, sin gramática LSEC y sin expresiones faciales).
- Dependencia de la calidad de cámara, iluminación mínima y capacidades del navegador/SO (especialmente voces locales para TTS offline).
- Muestra piloto acotada a participantes adultos en un marco temporal académico.
