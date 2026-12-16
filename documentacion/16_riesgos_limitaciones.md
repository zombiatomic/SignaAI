# 16. Riesgos, Limitaciones, Dependencias Externas y Costos Potenciales

**Proyecto:** Signa AI  
**Fase:** Fase 0 – Análisis inicial e Ingeniería de Requisitos

---

## 1. Registro y Evaluación de Riesgos

Escala de Probabilidad e Impacto: **Baja (B)**, **Media (M)**, **Alta (A)**.

### 1.1 Riesgos Técnicos y de Inteligencia Artificial

| ID | Riesgo | Prob. | Imp. | Estrategia de mitigación y plan de contingencia |
|---|---|---|---|---|
| **RT01** | **Escasez o incompatibilidad de datasets públicos estáticos de LSEC** (p. ej., corpus abierto con mayoría de señas dinámicas o pocos firmantes). | A | A | Ejecutar Compuerta Temprana `3.1` sobre *AI-Ready Ecuadorian Sign Language Corpus* (Zenodo) y activar **Plan B**: recolección propia autorizada como fuente predominante (mínimo viable 12, meta recomendada 20–25 participantes adultos). Jamás sustituir con ASL/LSC/LSE. |
| **RT02** | **Confusión entre pares de señas estáticas de LSEC geométricamente similares** en proyección 2D/3D de manos (oclusión de dedos). | A | M | Selección rigurosa del vocabulario con `ESP01` (`RN11`), captura multiángulo moderada, evaluación de características de ángulos/distancias y análisis de matriz de confusión en Entrega 4.3. |
| **RT03** | **Baja generalización a participantes no vistos o cambios de iluminación/fondo.** | M | A | Particionamiento estricto por participante (`RN16`), normalización invariante a traslación/escala, captura diversa en luces/dispositivos y detección visual de iluminación insuficiente. |
| **RT04** | **Falsos positivos ante gestos cotidianos o señas fuera de vocabulario (OOD).** | A | A | Calibración de probabilidades + umbrales $\tau_{conf}$ y $\tau_{margen}$ + evaluación con conjunto OOD-Test + estabilización temporal + confirmación manual obligatoria (`RN12`, `RN13`). |
| **RT05** | **Desfase numérico entre extracción de características en Python y TypeScript.** | M | A | Especificación de esquema canónico `v1` y pruebas automatizadas de paridad (diferencia ≤ $10^{-5}$) en Entrega 2.3 y Entrega 4.4. |
| **RT06** | **Rendimiento insuficiente o sobrecalentamiento en móviles de gama baja.** | M | M | Control adaptativo de FPS (*throttling*), resolución moderada de video, modelo ONNX compacto (≤ 5 MB) y opción de ocultar dibujo en canvas. |
| **RT07** | **Limitaciones de Web Speech API (TTS) y PWA en Safari iOS / Firefox.** | A | M | Detección de capacidades (*feature detection*), priorización de voces locales `es-*`, modo de respaldo "Mostrar mensaje en pantalla grande" (`RN22`) y documentación clara de compatibilidad en Entrega 7.4. |
| **RT08** | **Conflictos de cabeceras `COOP`/`COEP` para WASM multihilo con recursos externos (Supabase).** | M | M | Evaluar en Entrega 2.2 ejecución WASM de hilo único (compatible sin aislamiento estricto) frente a multihilo con proxy/cabeceras controladas, priorizando estabilidad offline y compatibilidad. |

### 1.2 Riesgos Lingüísticos, Éticos y Jurídicos (Ecuador – LOPDP)

| ID | Riesgo | Prob. | Imp. | Estrategia de mitigación y plan de contingencia |
|---|---|---|---|---|
| **RL01** | **Inexactitud lingüística o variación regional de LSEC** (diferencias léxicas entre regiones de Ecuador). | M | A | Validación obligatoria de vocabulario y muestras por especialistas acreditados `ESP01` (`RN09`), contraste con diccionario oficial FENASEC/CONADIS y documentación de variantes aceptadas. |
| **RL02** | **Incumplimiento formal de la LOPDP o interpretaciones sobre datos biométricos/sensibles.** | M | A | Validación jurídica institucional obligatoria previa a Fase 3; prohibición de reconocimiento facial/biométrico; procesamiento cotidiano 100% local sin almacenamiento; seudonimización estricta; evaluación de necesidad de EIPD. |
| **RL03** | **Falta de disponibilidad de especialistas `ESP01` o participantes voluntarios adultos (`PAR01`).** | M | A | Gestionar cartas/convenios institucionales y reclutamiento académico desde la aprobación de Fase 0; sesiones breves de 15–20 minutos para facilitar participación voluntaria. |
| **RL04** | **Retiro masivo de consentimientos por parte de participantes durante el proyecto.** | B | M | Consentimiento informado transparente desde el inicio (`CU22`), protocolo limpio de borrado seguro (`RN20`) y reclutamiento con margen de respaldo (meta recomendada 20–25 participantes vs. mínimo 12). |
| **RL05** | **Percepción errónea de que Signa AI sustituye a intérpretes profesionales de LSEC.** | M | M | Declaración explícita y visible en página de inicio, modal de privacidad y documentación (`RN21`), manteniendo comunicación ética con la comunidad sorda. |
| **RL06** | **Exposición accidental de credenciales, datos personales o buckets privados.** | B | A | RLS obligatorio en todas las tablas, buckets privados con URLs firmadas ≤ 15 min, cero secretos en repositorio, entornos dev/prod separados y auditoría de seguridad en Entrega 8.2. |

---

## 2. Limitaciones Estructurales del Proyecto (Versión 1.0)

1. **Alcance estático y manual:** La primera versión reconoce únicamente entre 15 y 30 señas estáticas aisladas distinguibles por configuración manual; no interpreta movimiento continuo, gramática LSEC ni rasgos no manuales (expresiones faciales).
2. **Dependencia de condiciones físicas de captura:** Requiere iluminación mínima suficiente, encuadre completo de la(s) mano(s) y cámara funcional; oclusiones severas o contraluz extremo degradan inevitablemente la detección de landmarks.
3. **Heterogeneidad de TTS offline:** La disponibilidad y naturalidad de la síntesis de voz en español sin conexión depende del sistema operativo y paquetes de voz instalados en el dispositivo del usuario.
4. **Carácter experimental y muestral:** Al ser un proyecto académico con muestra piloto de adultos voluntarios, los resultados de precisión y usabilidad serán válidos dentro del dominio evaluado y no deberán extrapolarse sin estudios más amplios.
5. **No desentrenamiento retroactivo inmediato (`RN20`):** Aunque el borrado de muestras ante revocación es inmediato en base de datos y almacenamiento, reflejar la exclusión en los pesos de un modelo ya desplegado requiere generar y publicar una nueva versión reentrenada.

---

## 3. Dependencias Externas

| Dependencia | Tipo | Fase crítica | Impacto si falla o se retrasa |
|---|---|---|---|
| **Especialistas acreditados en LSEC (`ESP01`)** | Humana / Institucional | Fases 3, 6 y 8 | Bloquea selección del vocabulario oficial y validación lingüística de muestras/contenidos. |
| **Participantes voluntarios adultos (`PAR01`) y usuarios piloto** | Humana / Ética | Fases 3 y 8 | Reduce tamaño de muestra, impide partición robusta por participante o retrasa pruebas SUS. |
| **Revisión jurídica (LOPDP) y aprobación ética institucional** | Regulatoria / Académica | Previo a Entrega 3.2 | Impide iniciar legalmente la recolección de muestras propias. |
| **Disponibilidad de *AI-Ready Ecuadorian Sign Language Corpus* (Zenodo)** | Datos abiertos | Entrega 3.1 | Bajo impacto bloqueante gracias al Plan B (recolección propia predominante). |
| **Servicios en la nube de Supabase y hosting estático HTTPS** | Tecnológica (SaaS) | Fases 1 a 8 | Afecta autenticación, catálogo remoto y almacenamiento; mitigado en uso diario por arquitectura PWA offline-first y uso de estándares abiertos (PostgreSQL). |
| **Ecosistema Open Source (`@mediapipe/tasks-vision`, `onnxruntime-web`, `scikit-learn`, `skl2onnx`)** | Librerías externas | Fases 2, 4, 5 y 7 | Mitigado fijando versiones exactas bloqueadas (`package-lock.json`, `requirements.txt`) y alojando binarios WASM localmente. |
| **Dispositivos físicos de prueba (escritorio + móviles Android/iOS)** | Hardware | Fases 2, 3, 5, 7 y 8 | Necesarios para validar FPS reales, cámaras móviles, TTS y PWA offline. |

---

## 4. Análisis de Viabilidad Económica y Costos Potenciales

> **Principio rector:** Se prioriza una **implementación académica de bajo costo** basada en software libre y planes gratuitos verificados. **En esta fase no se contrata ningún servicio ni se activa plan de pago.**

### 4.1 Tecnologías Gratuitas y de Código Abierto (\$0 USD)
- **Frontend y PWA:** React, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons, Dexie.js, `vite-plugin-pwa`.
- **Visión artificial e inferencia local:** `@mediapipe/tasks-vision` (`HandLandmarker`), `onnxruntime-web`, Web Speech API. *(Cero costo por inferencia: no se utiliza ninguna API de IA comercial de pago).*
- **Entrenamiento e investigación:** Python, NumPy, Pandas, Scikit-learn, `skl2onnx`, Pytest/Vitest.

### 4.2 Servicios en la Nube con Planes Gratuitos y sus Límites Reales Verificados

| Servicio / Rubro | Plan gratuito utilizable | Límites verificados del plan gratuito | Impacto y mitigación para Signa AI | Costo si se escala posteriormente |
|---|---|---|---|---|
| **Backend (Supabase: PostgreSQL + Auth + Storage)** | **Supabase Free Tier** (\$0/mes) | - **Base de datos:** 500 MB por proyecto.<br>- **Storage:** 1 GB total.<br>- **Egress (transferencia):** 5 GB estándar + 5 GB cacheado/mes.<br>- **Auth:** 50.000 usuarios activos mensuales (MAU).<br>- **Proyectos activos:** Máximo 2 (suficiente para 1 Dev + 1 Prod).<br>- **Inactividad:** Pausa automática tras **7 días sin actividad** (recuperable sin pérdida hasta 1 año).<br>- **Backups:** **Sin backups automáticos** ni PITR. | Ampliamente suficiente para el piloto académico si priorizamos **landmarks JSON** (10.000 muestras ≈ 20–40 MB en BD) y limitamos imágenes privadas opcionales (≤ 200–300 MB).<br>*Mitigación operativa:* Ejecutar respaldos lógicos manuales periódicos (`pg_dump`) y mantener actividad regular durante la evaluación piloto (o solicitar plan Pro solo si la institución lo aprueba en Fase 8). | Plan Pro referencial desde **\$25 USD/mes** (8 GB BD, 100 GB Storage, sin pausa automática, backups diarios). *No contratar en Fase 0.* |
| **Alojamiento web HTTPS (PWA estática)** | **Cloudflare Pages / Vercel Hobby / Netlify Free** (\$0/mes) | Límites de ancho de banda y compilaciones mensuales suficientes para tráfico académico piloto; incluye certificado HTTPS automático obligatorio para cámara y PWA. | Suficiente para despliegue académico. Solo habría costo anual (~10–15 USD/año referencial) si se desea un dominio propio fuera de subdominio gratuito o institucional. | Planes institucionales o de pago solo para uso masivo. |
| **Recursos computacionales de entrenamiento (CPU vs. GPU)** | **CPU local estándar** (\$0) | Entrenamiento de Random Forest, SVM y MLP sobre 3.000–15.000 vectores tabulares de 133 variables con `StratifiedGroupKFold`. | **NO se requiere GPU** para la Versión 1.0: el entrenamiento completo y ajuste de hiperparámetros corre en minutos sobre una laptop/PC académica convencional (≥ 8–16 GB RAM, CPU multinúcleo). La GPU solo sería necesaria en versiones futuras (V2.0+) si se entrenan redes profundas sobre secuencias de video crudo. | \$0 USD en V1.0. |
| **Adquisición y validación de datos propios (`PAR01` / `ESP01`)** | Convenio académico / participación voluntaria | Costos logísticos eventuales: impresión de consentimientos informados, coordinación de espacios con iluminación adecuada y posible apoyo de intérpretes/especialistas en sesiones de validación y usabilidad. | Gestionar alianzas académicas/institucionales (universidad, asociaciones de personas sordas) antes de la Fase 3 para mantener el presupuesto acotado. | Variable; pendiente de definición institucional. |

---

## 5. Decisiones Pendientes de Aprobación Antes de la Fase 1

1. Aprobación formal del **Objetivo General y Objetivos Específicos mejorados** (`02_objetivos_alcance.md`).
2. Aprobación del actor adicional **`PAR01`** y de los tres casos de uso incorporados (`CU22`, `CU23`, `CU24`) (`05_actores_casos_uso.md`).
3. Aprobación de la estrategia de inferencia **ONNX (`skl2onnx` + `onnxruntime-web` en WASM)** frente a TensorFlow.js (`07_arquitectura_tecnologica.md`).
4. Aprobación del modelo de datos lógico de 21 entidades (`08_modelo_datos.md`) y de la estrategia híbrida con Plan B de recolección propia (`09_estrategia_dataset.md`).
5. Definición institucional del **Responsable del Tratamiento de Datos**, canal oficial de derechos ARCO+P, validación jurídica de cumplimiento **LOPDP** y designación de los especialistas **`ESP01`** para validar el vocabulario inicial de 15–30 señas estáticas de LSEC.
6. Autorización expresa para dar por cerrada la Fase 0 e iniciar la **Entrega 1.1 – Estructura frontend e identidad visual**.
