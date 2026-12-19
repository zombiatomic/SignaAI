# Borrador de Consentimiento Informado para Participación en Investigación (`G31-06`)

> **Estado:** **BORRADOR IMPRIMIBLE PENDIENTE DE REVISIÓN JURÍDICA E INSTITUCIONAL (`G31-06` y `G31-07`).**  
> **Prohibición activa:** No recabar firmas, no registrar identidades ni capturar muestras reales hasta contar con revisión institucional y apertura formal de la Compuerta Temprana 3.1. Este acto es **totalmente independiente** del uso cotidiano de la aplicación (`RN05`).

---

## 1. Datos Generales del Estudio *(completar institucionalmente antes de emitir)*
- **Proyecto académico:** Signa AI – *Desarrollo de una aplicación inteligente para el reconocimiento de señas estáticas de la Lengua de Señas Ecuatoriana (LSEC) mediante visión artificial y aprendizaje automático.*
- **Responsable del Tratamiento (`G31-07`):** `[Por definir formalmente por la institución universitaria]`
- **Investigador/a responsable y tutor/a:** `[Por completar]`
- **Canal oficial para derechos ARCO+P y revocación:** `[Correo institucional por definir]`
- **Plazo de conservación autorizado:** `[Por definir según normativa institucional]`
- **Código seudonimizado asignado al participante:** `PART-____` *(mantenido en registro confidencial separado de los archivos de entrenamiento)*

---

## 2. Declaraciones Granulares de Consentimiento *(casillas nunca premarcadas)*

Marque con una **X** únicamente las opciones que acepta de forma libre, específica e informada:

- **[ &nbsp; ] 1. Mayoría de edad (`RN06`):** Declaro ser persona adulta de **18 años o más** y haber recibido, leído y comprendido la *Hoja Informativa para Participantes Adultos* de Signa AI, habiendo podido realizar preguntas.
- **[ &nbsp; ] 2. Participación voluntaria en investigación:** Acepto participar voluntariamente en las sesiones de recopilación académica de señas estáticas de LSEC, sabiendo que puedo retirarme en cualquier momento sin perjuicio alguno.
- **[ &nbsp; ] 3. Captura y uso de características numéricas derivadas (`RN08`):** Autorizo la captura local y conservación de **vectores numéricos de 132 características (`float32`)** derivados de los puntos de referencia de mis manos, asociados únicamente a mi código seudonimizado `PART-____`, para la creación, entrenamiento y evaluación académica del modelo de reconocimiento estático de LSEC (`signa_lsec_dataset_v1`). Comprendo que **no** se almacenarán fotografías, rostros, videos crudos ni audio por defecto, y que estos vectores constituyen datos seudonimizados protegidos por la LOPDP.
- **[ &nbsp; ] 4. Conocimiento del alcance de revocación y modelos entrenados (`RN20`):** Comprendo que puedo revocar este consentimiento y solicitar la eliminación de mis muestras del dataset activo en cualquier momento, y que los modelos ya entrenados y congelados contienen únicamente parámetros estadísticos agregados que solo se actualizan mediante un reentrenamiento completo en versiones posteriores.
- **[ &nbsp; ] 5. Derechos de titular (LOPDP – Ecuador):** He sido informado/a de mis derechos de Acceso, Rectificación, Eliminación, Oposición y Portabilidad, así como del canal institucional oficial para ejercerlos.

---

## 3. Constancia de Firma *(NO completar ni simular hasta autorización institucional)*

| Participante adulto (`PAR01`) | Responsable de la sesión académica |
| :--- | :--- |
| **Nombre completo:** _________________________________ | **Nombre completo:** _________________________________ |
| **Documento de identidad:** __________________________ | **Rol institucional:** _______________________________ |
| **Firma:** ___________________________________________ | **Firma:** ___________________________________________ |
| **Fecha:** ____ / ____ / 20____ | **Fecha:** ____ / ____ / 20____ |

> **Nota de resguardo confidencial:** Este documento firmado (una vez autorizado en etapa futura) deberá custodiarse físicamente o en almacenamiento cifrado institucional **completamente separado** del repositorio Git y de los archivos CSV/JSON de entrenamiento.
