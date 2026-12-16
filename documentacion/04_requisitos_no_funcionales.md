# 04. Requisitos No Funcionales

**Proyecto:** Signa AI  
**Fase:** Fase 0 – Ingeniería de Requisitos  
**Criterio de calidad:** Cada requisito no funcional es verificable mediante pruebas técnicas, auditorías o métricas empíricas.

---

## 1. Seguridad

| ID | Categoría | Requisito | Criterio de aceptación / Método de verificación |
|---|---|---|---|
| **RNF01** | Seguridad (Control de acceso) | Todas las tablas de la base de datos relacional (PostgreSQL/Supabase) deben tener **Row Level Security (RLS)** habilitado por defecto con políticas de denegación implícita, y toda operación privilegiada debe validarse del lado del servidor. | Auditoría de esquema y pruebas automatizadas de penetración por rol (`anon`, `APR01`, `ESP01`, `ADM01`): 0 accesos o mutaciones no autorizadas. |
| **RNF02** | Seguridad (Cifrado y secretos) | Todo tráfico cliente-servidor debe transmitirse exclusivamente sobre HTTPS/TLS 1.2+. Ninguna clave privada (`service_role`, secretos JWT o credenciales administrativas) podrá almacenarse en el repositorio Git ni exponerse en el bundle del frontend; se mantendrán entornos estrictamente separados (`desarrollo` y `producción`). | Revisión de configuración de despliegue, escaneo de secretos en repositorio (0 hallazgos) e inspección del bundle compilado de producción. |
| **RNF03** | Seguridad (Almacenamiento y archivos) | Las muestras autorizadas y recursos sensibles almacenados en Supabase Storage deben residir en **buckets privados**, accesibles únicamente mediante URLs firmadas de corta expiración (≤ 15 minutos) para roles autorizados, con validación estricta de tipo MIME, extensión y tamaño máximo de archivo. | Pruebas de acceso directo a URL pública del bucket devuelven HTTP 400/403; intento de carga de archivos con extensión/MIME inválido o tamaño excedido es rechazado. |
| **RNF04** | Seguridad (Auditoría e integridad de sesiones) | Las acciones críticas (cambios de rol, publicación/rollback de modelos, congelamiento de datasets, atención de solicitudes ARCO+P) deben registrarse en una bitácora de auditoría no modificable por usuarios regulares. Las sesiones autenticadas deben aplicar expiración de tokens y limpieza completa al cerrar sesión. | Prueba de intento de `UPDATE`/`DELETE` sobre `auditoria_administrativa` por `ESP01`/`APR01` (denegado); verificación de registro completo ante cada acción crítica. |

---

## 2. Privacidad y Cumplimiento Normativo

| ID | Categoría | Requisito | Criterio de aceptación / Método de verificación |
|---|---|---|---|
| **RNF05** | Privacidad (Por diseño y defecto) | Durante el reconocimiento cotidiano (`CU03`), los fotogramas de cámara y los landmarks extraídos deben procesarse exclusivamente en memoria volátil local del dispositivo y descartarse inmediatamente tras la inferencia; **nunca** se almacenarán ni transmitirán por defecto. | Inspección de tráfico de red (DevTools/Proxy) y almacenamiento local (`IndexedDB`/`localStorage`) durante 10 minutos de uso continuo: 0 transmisiones de video/landmarks y 0 archivos multimedia persistidos. |
| **RNF06** | Privacidad (Cumplimiento LOPDP) | El tratamiento de datos personales de usuarios registrados y participantes de investigación debe cumplir estructuralmente con los principios de la LOPDP de Ecuador (finalidad, minimización, consentimiento informado verificable, seudonimización, limitación del plazo de conservación y ejercicio de derechos ARCO+P), sujeto a revisión jurídica institucional previa al despliegue piloto. | Lista de verificación de cumplimiento LOPDP aprobada antes de recolectar la primera muestra real; verificación de ausencia de PII en datasets exportados. |

---

## 3. Rendimiento y Eficiencia Computacional

| ID | Categoría | Requisito | Criterio de aceptación / Método de verificación |
|---|---|---|---|
| **RNF07** | Rendimiento (Latencia de inferencia) | La inferencia del modelo clasificador en navegador (ONNX Runtime Web) sobre un vector de características deberá ejecutarse en una latencia mediana **≤ 30 ms** en un equipo de escritorio estándar o móvil de gama media, logrando un tiempo total desde postura estable hasta visualización en pantalla **≤ 1.000 ms** (incluyendo ventana de estabilización). | Benchmark cronometrado (`performance.now()`) sobre ≥ 100 inferencias en escritorio y en al menos 2 dispositivos móviles reales de gama media. |
| **RNF08** | Eficiencia computacional (FPS adaptativo) | El pipeline de visión artificial deberá sostener una tasa de procesamiento objetivo de **≥ 15 FPS** en escritorio y **≥ 10 FPS** en móviles de gama media, incorporando control adaptativo de tasa de fotogramas (*throttling*/resolución escalada) para evitar bloqueo de la interfaz o sobrecalentamiento en dispositivos de gama baja. | Perfilado de rendimiento en Chrome DevTools y dispositivo móvil de prueba: la UI permanece responsiva (sin congelamientos > 200 ms) durante 5 minutos de sesión continua. |
| **RNF09** | Eficiencia computacional (Tamaño de artefactos) | El artefacto del modelo clasificador exportado en formato ONNX deberá tener un peso objetivo **≤ 5 MB** (meta ideal ≤ 2 MB) y el paquete total precacheado para operación offline (app + MediaPipe + modelo + biblioteca básica) deberá mantenerse optimizado (meta **≤ 35 MB**) para viabilidad en dispositivos móviles con almacenamiento limitado. | Medición del tamaño de artefactos en compilación de producción y verificación de cuota utilizada en Cache Storage e IndexedDB. |

---

## 4. Accesibilidad y Usabilidad

| ID | Categoría | Requisito | Criterio de aceptación / Método de verificación |
|---|---|---|---|
| **RNF10** | Accesibilidad (WCAG 2.2 AA) | Todas las vistas públicas y de usuario de la PWA deberán cumplir con las Pautas de Accesibilidad para el Contenido Web **WCAG 2.2 Nivel AA**, incluyendo relación de contraste mínima de 4.5:1 en texto normal y 3:1 en texto grande/componentes gráficos, objetivos interactivos de al menos 24×24 CSS px (recomendado 44×44 px en móvil) e indicador de foco visible. | Auditoría automatizada (Lighthouse Accessibility ≥ 95 y axe-core con 0 violaciones críticas/serias) complementada con revisión manual de criterios WCAG 2.2 AA. |
| **RNF11** | Accesibilidad (Teclado y semántica) | Toda funcionalidad interactiva (excepto la ejecución física de la seña ante la cámara) deberá ser 100% operable mediante teclado (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`), con orden de tabulación lógico, HTML semántico, etiquetas asociadas y regiones `aria-live` para anunciar cambios dinámicos de estado y señas reconocidas. | Prueba manual completa navegando únicamente con teclado y verificación con lector de pantalla (NVDA o VoiceOver). |
| **RNF12** | Accesibilidad (Independencia sensorial) | El sistema nunca deberá depender exclusivamente del sonido ni exclusivamente del color para transmitir resultados, advertencias, errores o confirmaciones; todo estado deberá combinar texto explícito, iconografía diferenciada y contraste visual suficiente. | Revisión heurística en modo silencio total y con simulador de daltonismo (protanopía, deuteranopía, acromatopsia): 100% de estados comprensibles. |
| **RNF13** | Usabilidad (Eficacia percibida) | La interfaz deberá ser intuitiva, consistente y redactada en español claro de Ecuador, logrando en la evaluación piloto una puntuación promedio **≥ 75** en la escala *System Usability Scale (SUS)* y una tasa de completitud ≥ 85% en las tareas esenciales sin asistencia externa. | Aplicación del cuestionario SUS y protocolo de tareas en la Entrega 8.4 (detallado en [13_metodologia_investigacion.md](13_metodologia_investigacion.md)). |
| **RNF14** | Usabilidad (Guía visual y manejo de errores) | Todos los errores operativos (cámara bloqueada, sin cámara, iluminación insuficiente, mano parcialmente visible, sin voz española local, modo sin conexión) deberán mostrarse en lenguaje claro, no técnico y con al menos una acción correctiva sugerida. | Catálogo verificado de estados de error en pruebas funcionales (Entrega 8.1); ningún error muestra códigos crudos de excepción al usuario final. |

---

## 5. Compatibilidad Móvil y Entre Navegadores

| ID | Categoría | Requisito | Criterio de aceptación / Método de verificación |
|---|---|---|---|
| **RNF15** | Compatibilidad móvil | La interfaz deberá adaptarse de forma fluida mediante diseño *mobile-first* a anchos de pantalla entre **360 px y ≥ 1920 px**, soportando orientación vertical y horizontal, así como conmutación entre cámara frontal (`user`) y trasera (`environment`) en dispositivos móviles. | Pruebas en viewport responsivo y en al menos 2 teléfonos reales (Android e iOS si disponible) verificando ausencia de desbordamiento horizontal y correcta proporción del video. |
| **RNF16** | Compatibilidad entre navegadores | El sistema deberá operar de forma verificada en las dos últimas versiones estables de **Google Chrome** (Windows/Android), **Microsoft Edge** (Windows), **Mozilla Firefox** (Escritorio) y **Safari** (macOS/iOS), aplicando detección de capacidades (*feature detection*) y degradación elegante para limitaciones conocidas de `SpeechSynthesis` o instalación PWA en iOS/Firefox. | Matriz de pruebas ejecutada en la Entrega 7.4 con reporte documentado de compatibilidad y comportamientos de respaldo por navegador. |

---

## 6. Funcionamiento Offline y Disponibilidad

| ID | Categoría | Requisito | Criterio de aceptación / Método de verificación |
|---|---|---|---|
| **RNF17** | Funcionamiento offline | Tras una primera carga completa con conexión, el módulo de reconocimiento de señas estáticas, el constructor de mensajes y la biblioteca básica deberán operar íntegramente sin acceso a Internet durante la sesión, indicando claramente el modo sin conexión y bloqueando con aviso las operaciones que exijan servidor. | Prueba en modo sin conexión (red desactivada) con recarga completa de la PWA: carga < 3 segundos y reconocimiento estático funcional. |
| **RNF18** | Disponibilidad | Los servicios backend (Supabase) y el alojamiento estático de la PWA deberán mantener una disponibilidad objetivo **≥ 99%** durante el periodo de evaluación académica, mitigando interrupciones temporales de red en los clientes mediante la capacidad offline-first de la PWA. | Monitoreo de salud del despliegue durante la ventana de evaluación piloto y pruebas de resiliencia ante caída simulada del backend. |

---

## 7. Mantenibilidad y Escalabilidad

| ID | Categoría | Requisito | Criterio de aceptación / Método de verificación |
|---|---|---|---|
| **RNF19** | Mantenibilidad | El código fuente del frontend y del pipeline de IA deberá estructurarse de forma modular y desacoplada (separando presentación, visión artificial, motor de inferencia, persistencia local y capa de servicios), utilizando TypeScript en modo estricto (`strict: true`), reglas de estilo automatizadas y documentación técnica actualizada. | Análisis estático sin errores de tipado ni de linter, cobertura de pruebas unitarias sobre módulos críticos (normalización de landmarks, estabilizador, reglas de rechazo) ≥ 80%. |
| **RNF20** | Escalabilidad funcional | La arquitectura debe permitir ampliar el vocabulario de señas (más allá de las 15–30 iniciales) o actualizar el modelo clasificador mediante manifiesto de metadatos y artefacto ONNX sin requerir cambios estructurales en la interfaz ni recompilación del motor de inferencia (mientras se conserve la versión del esquema de características). | Prueba de sustitución de modelo de prueba con distinto número de clases en entorno de desarrollo verificando adaptación automática de etiquetas. |

---

## 8. Calidad de Datos, Reproducibilidad, Versionamiento y Trazabilidad

| ID | Categoría | Requisito | Criterio de aceptación / Método de verificación |
|---|---|---|---|
| **RNF21** | Calidad de datos | El 100% de las muestras utilizadas en entrenamiento y evaluación deberá contar con procedencia trazable (fuente pública licenciada o código `PAR01` con consentimiento activo), verificación de ausencia de valores nulos/corruptos y validación lingüística aprobada por al menos un especialista `ESP01`. Si participan ≥ 2 especialistas, se evaluará concordancia inter-evaluador (Kappa de Cohen en submuestra). | Auditoría automatizada de integridad del dataset antes del entrenamiento (0 muestras sin consentimiento/licencia o sin aprobación `ESP01`). |
| **RNF22** | Reproducibilidad experimental | Todo experimento de entrenamiento y evaluación deberá ser reproducible mediante scripts versionados con semillas aleatorias fijas, particionamiento estricto por participante (cero fuga entre entrenamiento, validación y prueba), registro exacto de versiones de librerías (Python, scikit-learn, ONNX) e hiperparámetros. | Re-ejecución independiente del pipeline de entrenamiento sobre la misma versión de dataset produce métricas idénticas (dentro de tolerancia numérica flotante). |
| **RNF23** | Versionamiento de datasets y modelos | Tanto los datasets consolidados como los modelos exportados deberán seguir versionamiento semántico (`MAJOR.MINOR.PATCH`) y contar con suma de verificación criptográfica **SHA-256** para garantizar integridad desde el entrenamiento hasta el navegador del usuario. | Verificación automática del hash SHA-256 al registrar artefactos y antes de cargar un nuevo modelo en la PWA. |
| **RNF24** | Trazabilidad de resultados | Debe existir trazabilidad bidireccional y auditable entre: muestras validadas → versión del dataset → configuración de experimento → archivo de modelo ONNX → métricas reportadas → versión activa en la PWA. | Consulta en base de datos/panel administrativo reconstruye en < 1 minuto la cadena completa de linaje del modelo actualmente desplegado. |

---

## 9. Resumen Cuantitativo de Requisitos No Funcionales

| Categoría | Cantidad | Identificadores |
|---|---|---|
| Seguridad | 4 | `RNF01` – `RNF04` |
| Privacidad y Cumplimiento | 2 | `RNF05` – `RNF06` |
| Rendimiento y Eficiencia Computacional | 3 | `RNF07` – `RNF09` |
| Accesibilidad y Usabilidad | 5 | `RNF10` – `RNF14` |
| Compatibilidad Móvil y Navegadores | 2 | `RNF15` – `RNF16` |
| Funcionamiento Offline y Disponibilidad | 2 | `RNF17` – `RNF18` |
| Mantenibilidad y Escalabilidad | 2 | `RNF19` – `RNF20` |
| Calidad de Datos, Reproducibilidad, Versionamiento y Trazabilidad | 4 | `RNF21` – `RNF24` |
| **Total Requisitos No Funcionales** | **24** | **`RNF01` – `RNF24`** |
