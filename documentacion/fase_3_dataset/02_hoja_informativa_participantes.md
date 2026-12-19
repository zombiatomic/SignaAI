# Hoja Informativa para Participantes Adultos (`PAR01`)

> **Estado:** **BORRADOR PENDIENTE DE REVISIÓN JURÍDICA E INSTITUCIONAL (`G31-06` y `G31-07`).**  
> *Este documento no constituye aprobación legal definitiva. No debe utilizarse para reclutar participantes ni capturar muestras mientras la Compuerta Temprana 3.1 permanezca bloqueada.*

---

## 1. ¿Qué es Signa AI?
**Signa AI** (*Conectando personas, eliminando barreras.*) es un **prototipo funcional académico universitario** sin fines comerciales, orientado al reconocimiento experimental de **señas estáticas aisladas de la Lengua de Señas Ecuatoriana (LSEC)** mediante visión artificial y aprendizaje automático. No sustituye a intérpretes profesionales ni realiza traducción continua completa.

## 2. Responsable del Tratamiento y Canal de Contacto *(por completar institucionalmente — `G31-07`)*
- **Responsable del Tratamiento:** `[Por definir formalmente por la institución universitaria]`
- **Unidad académica / Proyecto:** `[Carrera / Facultad / Universidad por completar]`
- **Tutor/a responsable:** `[Nombre del tutor/a por completar]`
- **Canal oficial para consultas y derechos (ARCO+P):** `[Correo institucional oficial por definir]`

## 3. ¿En qué consiste tu participación?
- Podrás participar únicamente si eres **persona adulta ($\ge 18$ años)** y otorgas tu consentimiento libre, específico e informado.
- Participarás en **2 sesiones breves** (estimación orientativa: 10–15 minutos por sesión) frente a una cámara web local, realizando un conjunto acotado de **10 a 14 señas estáticas de LSEC** previamente validadas por un especialista (`ESP01`), más algunas posturas de reposo/no-seña para enseñar al sistema cuándo rechazar gestos desconocidos.

## 4. ¿Qué datos se conservarán y qué NO se guardará?
- **Lo que SÍ se conservará:** vectores numéricos de **132 valores decimales (`float32`)** correspondientes a las coordenadas normalizadas de los 21 puntos de referencia de tu(s) mano(s), acompañados de un **código seudonimizado** (por ejemplo, `PART-0001`), número de sesión, repetición, etiqueta de clase y mano utilizada.
- **Lo que NO se guardará por defecto:** Signa AI **no** almacenará fotografías, videos crudos, grabaciones de audio, imágenes de tu rostro ni reconocimiento facial o identificación biométrica.
- **Advertencia transparente sobre anonimato:** aunque no se guardan fotos ni nombres dentro del archivo de entrenamiento, **los vectores numéricos de manos no se consideran automáticamente anónimos** bajo la Ley Orgánica de Protección de Datos Personales (LOPDP – Ecuador), ya que vinculados a metadatos de sesión constituyen **datos seudonimizados** y reciben protección como datos personales.

## 5. Finalidad de uso de las características derivadas
Tus vectores numéricos seudonimizado se usarán **exclusivamente** para:
1. Construir el conjunto académico `Signa AI LSEC Dataset v1` (`signa_lsec_dataset_v1`).
2. Entrenar, calibrar y evaluar modelos de aprendizaje automático de reconocimiento de señas estáticas de LSEC.
3. Reportar métricas agregadas de desempeño en la memoria y defensa universitaria (sin publicar jamás tu identidad ni datos personales).

## 6. Participación voluntaria, revocación y conservación
- **Voluntariedad total:** puedes negarte a participar o detener una sesión en cualquier momento sin dar explicaciones y sin ningún perjuicio académico o personal.
- **Conservación y eliminación:** los datos se conservarán únicamente durante el **plazo académico que apruebe la institución** (`[Plazo definitivo por definir en G31-06]`), tras el cual serán eliminados de forma segura conforme a los lineamientos institucionales.
- **Revocación del consentimiento (`RN20`):** puedes solicitar en cualquier momento la revocación y eliminación de tus muestras indicando tu código `PART-XXXX` al canal oficial. Se borrarán tus vectores del repositorio activo y no se incluirán en futuras versiones del dataset. *Nota técnica transparente:* si ya se entrenó un modelo congelado, este contiene solo parámetros estadísticos agregados (sin fotos ni registros reconstruibles de una persona); su actualización requiere un reentrenamiento completo sobre el dataset depurado en la siguiente versión del modelo.

## 7. Medidas de seguridad y tus derechos (LOPDP – Ecuador)
- **Seguridad:** separación física estricta entre el registro confidencial de identidad/consentimiento y los archivos numéricos de entrenamiento; control de acceso restringido al equipo autorizado; verificación de integridad mediante hashes SHA-256.
- **Tus derechos (ARCO+P):** tienes derecho a solicitar **Acceso**, **Rectificación/Actualización**, **Eliminación**, **Oposición**, **Portabilidad** y revocación del consentimiento a través del canal oficial indicado en la Sección 2.
