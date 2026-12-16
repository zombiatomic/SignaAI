# 11. Seguridad, Privacidad y Protección de Datos (Ecuador)

**Proyecto:** Signa AI  
**Fase:** Fase 0 – Análisis inicial e Ingeniería de Requisitos  
**Jurisdicción aplicable:** República del Ecuador. *(Se descarta expresamente la aplicación automática de normativa extranjera como la Ley 1581 de Colombia).*

---

## 1. Marco Normativo Ecuatoriano Aplicable

### 1.1 Instrumentos Normativos Verificados
Con base en fuentes normativas públicas ecuatorianas, el diseño de privacidad y protección de datos de Signa AI se alinea con:
1. **Ley Orgánica de Protección de Datos Personales (LOPDP)** – Publicada en el Registro Oficial Suplemento N.° 459 de mayo de 2021.
2. **Reglamento General a la LOPDP** – Expedido mediante Decreto Ejecutivo N.° 904 y publicado en el Registro Oficial Suplemento N.° 435 de noviembre de 2023.
3. **Normativa secundaria y resoluciones de la Superintendencia de Protección de Datos Personales (SPDP)** – Incluyendo las disposiciones específicas para el tratamiento de datos biométricos y evaluaciones de impacto.

> **Constancia de validación jurídica pendiente:** Aunque en esta Fase 0 se identifican los principios, derechos y requisitos estructurales de la LOPDP y su Reglamento, el texto definitivo del Aviso de Privacidad, los Formularios de Consentimiento Informado, los plazos exactos de conservación y la determinación de si se requiere Evaluación de Impacto en Protección de Datos (EIPD) formal o revisión de Comité de Ética **quedan sujetos a validación jurídica e institucional expresa** antes de iniciar la recolección de muestras (Fase 3) y el despliegue piloto (Fase 8). No se inventan datos del responsable del tratamiento, correos institucionales ni domicilios legales.

### 1.2 Obligaciones y Principios de la LOPDP Aplicados a Signa AI

| Principio / Disposición LOPDP | Aplicación concreta en Signa AI |
|---|---|
| **Bases de legitimación (Art. 7) y Consentimiento (Art. 8)** | El consentimiento debe ser **libre, específico, informado e inequívoco** (casillas nunca premarcadas; el silencio nunca constituye consentimiento) y fácilmente **revocable** en cualquier momento. |
| **Finalidad (Art. 10 lit. d)** | Los datos de cuentas (`APR01`/`ESP01`/`ADM01`) se usan solo para autenticación y seguimiento educativo/operativo; las muestras de `PAR01` se usan exclusivamente para investigación académica y entrenamiento de modelos LSEC autorizados. |
| **Pertinencia y minimización (Art. 10 lit. e)** | Uso cotidiano sin registro obligatorio (`RN03`); cero almacenamiento de video/imágenes/landmarks en reconocimiento diario (`RN04`); priorización de landmarks numéricos en captura de dataset (`RN08`). |
| **Conservación y excepción de investigación científica (Art. 10 lit. i)** | Los datos personales no se conservan más allá del tiempo necesario para su finalidad. Cualquier conservación ampliada con fines de investigación científica requerirá seudonimización/anonimización y salvaguardas técnicas y organizativas aprobadas institucionalmente. |
| **Confidencialidad, Seguridad y Responsabilidad Proactiva (Art. 10 lits. h, j, k)** | Cifrado TLS, RLS en todas las tablas, buckets privados, auditoría inmutable y registro probatorio de consentimientos y atención de derechos. |
| **Derechos de los titulares (ARCO+P y decisiones automatizadas)** | Mecanismos implementados (`CU20`, `RF04`) para ejercer **Acceso**, **Rectificación y Actualización**, **Eliminación**, **Oposición**, **Portabilidad** y derecho respecto a valoraciones automatizadas (Signa AI jamás adopta decisiones jurídicas o con efectos discriminatorios automatizados; la salida siempre requiere confirmación humana). |
| **Datos biométricos / sensibles (SPDP)** | En Ecuador los datos biométricos constituyen categoría especial sensible cuando permiten o buscan la **identificación unívoca** de una persona natural. **Signa AI prohíbe expresamente la identificación biométrica y el reconocimiento facial.** Aun así, por principio precautorio (al capturarse manos y eventualmente imágenes privadas en investigación), se adopta minimización extrema (landmarks sin rostro), seudonimización, buckets privados y recomendación de revisión EIPD institucional previa a la Fase 3. |
| **Protección de menores de edad** | Aunque la normativa ecuatoriana regula el consentimiento de adolescentes a partir de los 15 años con salvaguardas, para reducir riesgos éticos y jurídicos el piloto académico de recolección de muestras se restringe exclusivamente a **participantes adultos (≥ 18 años)** (`RN06`). |

---

## 2. Diferenciación Estricta de los 5 Actos de Autorización (`RN05`)

Para evitar vicios de consentimiento agrupado (*bundled consent*), Signa AI separa técnica y jurídicamente cinco conceptos distintos:

| N.° | Concepto | Naturaleza | Momento y mecanismo en Signa AI | Efecto |
|---|---|---|---|---|
| **1** | **Aviso de privacidad** | Deber informativo de transparencia | Modal inicial (`CU01`) antes de habilitar la cámara y enlace permanente en pie/Configuración. | Informa qué se procesa (localmente), qué no se guarda y quién es el responsable (datos a completar por la institución). **Aceptarlo NO activa la cámara.** |
| **2** | **Base jurídica del tratamiento** | Fundamento legal bajo Art. 7 LOPDP | Documentada en política interna y por finalidad (ej. ejecución del servicio solicitado / consentimiento explícito del titular). | Legitima el tratamiento diferenciado de cuenta educativa vs. investigación académica. |
| **3** | **Autorización del navegador para cámara** | Permiso técnico de hardware del SO/navegador | Diálogo nativo de `getUserMedia({ video: true, audio: false })` disparado **únicamente** cuando el usuario pulsa "Activar cámara" (`CU02`). | Concede acceso temporal en memoria al flujo de video local; revocable en 1 clic desde la app o navegador. |
| **4** | **Consentimiento para participar en investigación** | Consentimiento informado ético-académico | Formulario específico e independiente para `PAR01` adulto (`CU22`), separado del uso normal de la app. | Autoriza la participación voluntaria en el estudio y la generación del código seudonimizado `PART-XXXX`. |
| **5** | **Consentimiento para capturar, almacenar y usar muestras** | Consentimiento granular de datos de entrenamiento | Dos casillas independientes en `CU22`: (5a) captura y almacenamiento de **landmarks numéricos** para entrenamiento LSEC; (5b) opcional y separada para **imágenes de referencia en bucket privado** solo para validación `ESP01`. | Habilita la captura en `CU14` según el nivel exacto autorizado. Sin (5b), el sistema bloquea la subida de imágenes. |

---

## 3. Ciclo de Vida de Datos, Retención, Revocación y Eliminación Segura

### 3.1 Política de Retención Preliminar *(Sujeta a validación jurídica)*
- **Reconocimiento cotidiano (`CU03`):** Retención **0 segundos** (procesamiento exclusivamente en memoria volátil local; nunca se guarda en disco ni nube).
- **Cuentas `APR01` y progreso educativo:** Durante la vigencia activa de la cuenta; borrado inmediato tras solicitud de eliminación (`CU20`) o tras periodo de inactividad a definir institucionalmente.
- **Historial voluntario de mensajes (`CU23`):** Controlado 100% por el usuario; borrado individual o total inmediato.
- **Muestras de landmarks de `PAR01`:** Durante la vigencia del proyecto académico y periodo de archivo científico autorizado en el consentimiento informado.
- **Imágenes privadas opcionales de validación (`ruta_media_privada`):** Plazo acotado a la etapa de validación lingüística y auditoría de tesis/investigación, seguido de eliminación segura definitiva del bucket privado.
- **Registros probatorios de consentimiento y auditoría:** Conservación durante el plazo legal probatorio aplicable según LOPDP (pendiente de precisión jurídica).

### 3.2 Eliminación Segura y Evaluación de Impacto sobre Modelos Ya Entrenados (`RN20`)
Cuando un participante `PAR01` revoca su consentimiento o solicita eliminación (`CU20`):
1. **Acción inmediata en repositorio activo:** Se marca el consentimiento como revocado, se bloquea cualquier nueva captura, se purgan de forma segura el contenido de `landmarks_json` y cualquier archivo en Supabase Storage asociado al `participante_id`, y se excluye al participante de toda nueva versión del dataset (`versiones_dataset`).
2. **Evaluación transparente sobre modelos ya entrenados:**
   - Un modelo supervisado clásico o neuronal ya entrenado y congelado (ej. archivo `signa_model_v1.0.0.onnx`) almacena únicamente pesos/umbrales estadísticos agregados a partir del conjunto completo de participantes; **no contiene fotografías, identidades ni registros reconstruibles de un participante individual**.
   - Sin embargo, técnicamente no es posible "eliminar quirúrgicamente" la contribución matemática de un único participante de un archivo `.onnx` ya congelado sin realizar un **reentrenamiento completo** desde una nueva versión del dataset limpia.
   - **Compromiso ético y operativo:** (a) Informar esta realidad técnica de forma clara y honesta dentro del consentimiento informado **antes** de que el participante done muestras; (b) garantizar que sus muestras se borran definitivamente del repositorio activo y jamás se usarán en futuras versiones; y (c) si el proyecto se encuentra en fase activa de iteración, programar el reentrenamiento en la siguiente versión menor/mayor del modelo para sustituir el artefacto vigente.

### 3.3 Protocolo de Consentimiento Informado para el Piloto Académico (Adultos ≥ 18 años)
Antes de la Entrega 3.2 se preparará el documento físico/digital de Consentimiento Informado (con datos del responsable del tratamiento completados por la institución académica) conteniendo:
1. Identidad del responsable del tratamiento y canal de contacto para derechos ARCO+P *(campos por definir institucionalmente)*.
2. Objetivos académicos de Signa AI y carácter no lucrativo/experimental.
3. Qué datos se recogen (landmarks 3D y, solo si acepta separadamente, imagen privada de validación) y qué **no** se recoge (ni reconocimiento facial ni identificación biométrica).
4. Mecanismo de seudonimización (`PART-XXXX`) y medidas de seguridad.
5. Voluntariedad absoluta, ausencia de perjuicio por negarse o retirarse, y procedimiento simple de revocación y eliminación (incluyendo explicación clara de `RN20`).
6. Confirmación expresa de mayoría de edad (≥ 18 años) y firma/aceptación independiente por cada finalidad.

---

## 4. Estrategia de Seguridad Informática y Control de Acceso

### 4.1 Autenticación y Gestión de Sesiones
- **Proveedor:** Supabase Auth (autenticación basada en JWT con rotación de *refresh tokens*).
- **Acceso anónimo vs. autenticado:** `USU01` opera sin sesión en rutas públicas; `APR01`, `ESP01` y `ADM01` requieren autenticación válida.
- **Política de contraseñas y recuperación:** Mínimo 8–10 caracteres con complejidad equilibrada, verificación de correo electrónico obligatoria, mensajes de error genéricos para prevenir enumeración de usuarios y cierre de sesión que invalida tokens locales y apaga la cámara (`CU21`).

### 4.2 Autorización en Profundidad (Defensa en Capas)
1. **Capa 1 – Protección de rutas en Frontend:** Guardias de React Router que redirigen o bloquean vistas según el rol autenticado (mejora UX, pero **nunca** es la única barrera de seguridad).
2. **Capa 2 – Validación en Servidor y Row Level Security (RLS):**
   - Todas las tablas de PostgreSQL en Supabase tienen RLS activado obligatoriamente (`RNF01`).
   - Las políticas verifican `auth.uid()` y el rol persistido en `perfiles_usuarios` (consultado mediante función segura en servidor `SECURITY DEFINER` no manipulable por el cliente).
   - **Prevención de escalamiento de privilegios (`RN10`):** El registro público (`CU09`) asigna `APR01` mediante disparador/regla de servidor; las columnas `rol_id` y `estado_cuenta` no son actualizables por el propio usuario vía política RLS.
3. **Capa 3 – Almacenamiento Privado y Validación de Archivos (`RNF03`):**
   - **Buckets diferenciados en Supabase Storage:**
     - `recursos-educativos` (lectura pública controlada, escritura exclusiva `ESP01`/`ADM01`, solo imágenes `png`/`jpeg`/`webp` ≤ 2 MB).
     - `modelos-ia` (lectura del artefacto activo para descarga PWA con verificación SHA-256, escritura exclusiva `ADM01`, solo `.onnx` y `.json` ≤ 5 MB).
     - `muestras-privadas` (**100% privado**, sin acceso público; lectura únicamente mediante **URLs firmadas de expiración ≤ 15 minutos** generadas para `ESP01`/`ADM01`; escritura restringida a `ESP01` previa verificación de consentimiento activo de `PAR01`; validación estricta de MIME y tamaño máximo).

### 4.3 Protección de Credenciales y Separación de Entornos
- **Cero secretos en código:** En el repositorio solo existirá una plantilla `.env.example` sin valores reales. Las claves privadas (`SUPABASE_SERVICE_ROLE_KEY`, secretos de CI/CD) **nunca** se incluirán en el cliente frontend ni en el historial de Git.
- **Separación de entornos:** Entorno de **Desarrollo/Pruebas** completamente aislado (proyecto Supabase y buckets separados, datos sintéticos o de prueba interna) respecto al entorno de **Producción/Piloto** (datos reales autorizados y auditoría activa).
- **Cabeceras de seguridad web:** Configuración en hosting de HTTPS estricto (HSTS), `Content-Security-Policy` (CSP) compatible con ejecución WASM de MediaPipe y ONNX Runtime Web, `X-Content-Type-Options: nosniff` y `Referrer-Policy: strict-origin-when-cross-origin`.
- **Auditoría administrativa (`RNF04`):** Registro inmutable (*append-only*) de toda promoción/rollback de modelo, congelamiento de dataset, cambio de rol y resolución de solicitud ARCO+P.

### 4.4 Matriz Resumen de Permisos por Rol (RBAC)

| Recurso / Operación | `USU01` | `APR01` | `PAR01` | `ESP01` | `ADM01` |
|---|:---:|:---:|:---:|:---:|:---:|
| Reconocimiento local, mensajes, TTS, biblioteca pública | Sí | Sí | — | Sí | Sí |
| Práctica guiada y progreso propio | No | Propio | No | No* | No* |
| Historial voluntario de mensajes | Local | Propio | — | Propio | Propio |
| Derechos ARCO+P sobre datos propios | Local | Propio | Propio (vía código) | Propio | Atención |
| Registro de `PAR01` y captura supervisada (`CU22`, `CU14`) | No | No | Sujeto consentido | Sí | Lectura |
| Validación de muestras y gestión de contenidos (`CU15`, `CU16`) | No | No | No | Sí | Soporte |
| Versionamiento de dataset y modelos (`CU24`, `CU17`) | No | No | No | Lectura | Sí |
| Consulta de métricas experimentales (`CU18`) | No | No | No | Lectura | Sí |
| Gestión de usuarios, roles y auditoría (`CU19`, `CU24`) | No | No | No | No | Sí |

*\*Si un especialista o administrador desea probar el modo práctica, lo hará con una cuenta de prueba o perfil separado para no contaminar métricas educativas.*
