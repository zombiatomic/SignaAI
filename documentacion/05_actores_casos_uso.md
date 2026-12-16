# 05. Actores y Casos de Uso

**Proyecto:** Signa AI  
**Fase:** Fase 0 – Ingeniería de Requisitos

---

## 1. Formalización de Actores del Sistema

### 1.1 Inventario de Actores

| Código | Actor | Autenticación | Descripción y responsabilidades | Permisos restringidos |
|---|---|---|---|---|
| **USU01** | Usuario general | No requerida | Persona que accede a la PWA sin registrarse para reconocer señas estáticas de LSEC, construir mensajes, reproducir voz (TTS), copiar/compartir mensajes, consultar la biblioteca educativa y gestionar su aviso de privacidad local. | No puede registrar progreso en la nube, capturar/validar muestras, editar contenidos educativos ni administrar el sistema. |
| **APR01** | Aprendiz | Obligatoria (Supabase Auth) | Usuario registrado que, además de las capacidades de `USU01`, accede al modo de práctica guiada, consulta su progreso de aprendizaje, sincroniza historial voluntario de mensajes y gestiona su cuenta y derechos ARCO+P. | No puede acreditarse a sí mismo como `ESP01` ni acceder a captura/validación de dataset o funciones de `ADM01`. |
| **PAR01** | Participante voluntario de investigación *(Actor adicional incorporado)* | Opcional / Código seudonimizado | Persona adulta voluntaria (≥ 18 años) que otorga consentimiento informado expreso para aportar muestras de señas LSEC al dataset propio (generalmente en sesiones supervisadas por `ESP01`). Posee derechos ARCO+P y revocatoria sobre sus datos y muestras. | No tiene permisos de validación, edición de catálogo ni administración. Sus datos identificativos jamás se mezclan con el dataset entrenable. |
| **ESP01** | Especialista en LSEC | Obligatoria (Acreditado por `ADM01`) | Persona acreditada o con conocimientos verificables en Lengua de Señas Ecuatoriana. Captura muestras supervisadas, valida lingüística y técnicamente muestras y etiquetas, gestiona contenidos educativos/catálogo y consulta métricas relevantes de desempeño por clase. | No puede crear/revocar administradores, modificar políticas de seguridad globales ni publicar/activar modelos en producción sin intervención de `ADM01`. |
| **ADM01** | Administrador | Obligatoria (Privilegio elevado) | Responsable técnico y operativo de gestionar usuarios y acreditación de roles, versionar datasets, registrar/activar/revertir versiones del modelo de IA, consultar métricas experimentales completas, atender solicitudes ARCO+P y revisar la auditoría administrativa. | No puede validar lingüísticamente señas de LSEC salvo que cuente también con acreditación formal de `ESP01`; toda acción crítica queda auditada. |

### 1.2 Justificación del Actor Adicional `PAR01`

Se recomienda incorporar explícitamente al actor **`PAR01 – Participante voluntario de investigación`** por cuatro razones técnicas, éticas y jurídicas:
1. **Separación de roles bajo LOPDP:** El titular de los datos que dona muestras de sus señas tiene un vínculo jurídico distinto (consentimiento de investigación y captura) al del especialista que opera la herramienta (`ESP01`) o al aprendiz que usa la plataforma educativa (`APR01`).
2. **Seudonimización estricta:** Permite modelar su identidad en el sistema de investigación mediante un código seudonimizado (`PART-XXXX`) sin obligarlo a crear una cuenta completa de aprendiz.
3. **Gestión de derechos y revocatoria:** Permite rastrear y atender directamente sus derechos de acceso, eliminación o retiro de consentimiento respecto a sus muestras específicas.
4. **Rigor científico en división de datos:** El identificador de `PAR01` es la unidad obligatoria para realizar la partición estricta por participante entre entrenamiento, validación y prueba (`RN16`).

---

## 2. Análisis de Casos de Uso Preliminares y Ajustes Propuestos

Se analizaron los 21 casos de uso preliminares (`CU01` – `CU21`). **No se elimina ningún caso de uso** para preservar la trazabilidad completa con la línea base del proyecto; se proponen los siguientes ajustes justificados:

| Tipo de ajuste | Código(s) | Análisis y justificación |
|---|---|---|
| **Refinamiento de alcance** | `CU02` | Se amplía de "Activar cámara" a **"Activar y desactivar cámara"** para formalizar la detención inmediata del flujo de video y la conmutación entre cámara frontal y trasera. |
| **Observación de acoplamiento (sin eliminar)** | `CU03` y `CU04` | `CU04` ("Convertir seña a texto") ocurre inmediatamente como salida presentacional del reconocimiento (`CU03`). Aunque podrían fusionarse en implementaciones ágiles, se **mantienen ambos** para distinguir claramente la inferencia/estabilización (`CU03`) de la visualización textual, confianza y manejo de señas inciertas (`CU04`). |
| **Observación de amplitud (sin dividir arbitrariamente)** | `CU20` | "Gestionar datos personales" abarca consulta, rectificación, portabilidad, revocación y eliminación (derechos ARCO+P). Se mantiene consolidado en `CU20` con flujos alternativos estructurados para cada derecho. |
| **Incorporación de caso faltante** | `CU22` | **Registrar consentimiento informado y seudonimización de participante (`PAR01`)**: Imprescindible para separar legalmente el consentimiento de investigación/dataset del aviso de privacidad general (`CU01`). |
| **Incorporación de caso faltante** | `CU23` | **Gestionar historial voluntario de mensajes**: Respalda la entidad de historial voluntario del modelo de datos (`RF15`), garantizando carácter estrictamente *opt-in*. |
| **Incorporación de caso faltante** | `CU24` | **Gestionar versiones del dataset y auditoría administrativa**: Separa el versionamiento formal de datasets híbridos y la consulta de auditoría respecto a la gestión de modelos (`CU17`) y usuarios (`CU19`). |

---

## 3. Diagrama de Casos de Uso

```mermaid
flowchart LR
    subgraph Actores
        USU["USU01: Usuario General"]
        APR["APR01: Aprendiz"]
        PAR["PAR01: Participante Voluntario"]
        ESP["ESP01: Especialista LSEC"]
        ADM["ADM01: Administrador"]
    end

    subgraph Publico["Reconocimiento y Comunicacion"]
        CU01("CU01: Aceptar aviso de privacidad")
        CU02("CU02: Activar y desactivar camara")
        CU03("CU03: Reconocer sena estatica")
        CU04("CU04: Convertir sena a texto")
        CU05("CU05: Construir mensaje")
        CU06("CU06: Convertir mensaje a voz")
        CU07("CU07: Copiar y compartir mensaje")
        CU08("CU08: Reconocer senas sin conexion")
        CU23("CU23: Gestionar historial voluntario")
    end

    subgraph Educativo["Plataforma Educativa y Cuenta"]
        CU09("CU09: Registrarse")
        CU10("CU10: Iniciar sesion")
        CU11("CU11: Consultar biblioteca de senas")
        CU12("CU12: Practicar senas")
        CU13("CU13: Consultar progreso")
        CU20("CU20: Gestionar datos personales")
        CU21("CU21: Cerrar sesion")
    end

    subgraph DatasetIA["Dataset, Contenidos y Administracion"]
        CU22("CU22: Consentimiento y seudonimizacion PAR01")
        CU14("CU14: Capturar muestras de entrenamiento")
        CU15("CU15: Validar muestras y etiquetas")
        CU16("CU16: Gestionar contenidos educativos")
        CU17("CU17: Gestionar versiones del modelo")
        CU18("CU18: Consultar metricas experimentales")
        CU19("CU19: Gestionar usuarios y permisos")
        CU24("CU24: Gestionar versiones de dataset y auditoria")
    end

    USU --> CU01
    USU --> CU02
    USU --> CU03
    USU --> CU04
    USU --> CU05
    USU --> CU06
    USU --> CU07
    USU --> CU08
    USU --> CU09
    USU --> CU11
    USU --> CU23

    APR --> CU01
    APR --> CU02
    APR --> CU03
    APR --> CU04
    APR --> CU05
    APR --> CU06
    APR --> CU07
    APR --> CU08
    APR --> CU10
    APR --> CU11
    APR --> CU12
    APR --> CU13
    APR --> CU20
    APR --> CU21
    APR --> CU23

    PAR --> CU22
    PAR --> CU14
    PAR --> CU20

    ESP --> CU02
    ESP --> CU10
    ESP --> CU22
    ESP --> CU14
    ESP --> CU15
    ESP --> CU16
    ESP --> CU18
    ESP --> CU20
    ESP --> CU21

    ADM --> CU10
    ADM --> CU17
    ADM --> CU18
    ADM --> CU19
    ADM --> CU20
    ADM --> CU24
    ADM --> CU21
```

---

## 4. Especificación Formal de Casos de Uso (`CU01` – `CU24`)

### CU01 – Aceptar aviso de privacidad
- **Identificador:** `CU01`
- **Nombre:** Aceptar o gestionar aviso de privacidad
- **Actor principal:** `USU01`, `APR01`
- **Actores secundarios:** Ninguno
- **Descripción:** Presenta de forma clara y accesible el aviso de privacidad antes de habilitar el uso de la cámara, informando que el procesamiento cotidiano es local y sin almacenamiento de imágenes, videos ni landmarks.
- **Objetivo:** Garantizar transparencia informativa previa al acceso a la cámara sin forzar su activación automática.
- **Precondiciones:** El usuario accede por primera vez a la aplicación o existe una nueva versión vigente del aviso de privacidad sin confirmación registrada.
- **Disparador:** Ingreso al módulo de reconocimiento o apertura voluntaria desde Configuración y Privacidad.
- **Flujo principal:**
  1. El sistema detecta que no existe constancia de lectura/aceptación de la versión vigente del aviso de privacidad.
  2. El sistema muestra un modal accesible con foco atrapado (*focus trap*), explicando: finalidad académica/comunicativa, procesamiento local en dispositivo, no almacenamiento por defecto, carácter no sustitutivo de intérpretes y enlace a la política completa.
  3. El usuario lee el aviso y selecciona la acción afirmativa "Entiendo y acepto el aviso de privacidad".
  4. El sistema registra localmente (y en `consentimientos_privacidad` si está autenticado) la versión aceptada y la fecha/hora.
  5. El sistema cierra el modal y habilita el botón manual "Activar cámara", manteniendo la cámara apagada.
- **Flujos alternativos:**
  - **FA1 – Rechazar o cerrar sin aceptar:** El usuario cierra el modal o pulsa "Ahora no". El sistema mantiene deshabilitada la cámara pero permite navegar por la página de inicio y la biblioteca educativa (`CU11`).
  - **FA2 – Consultar aviso nuevamente:** El usuario abre el aviso desde Configuración en cualquier momento.
- **Flujos de excepción:**
  - **FE1 – Almacenamiento local bloqueado:** Si el navegador restringe `IndexedDB`/`localStorage`, el sistema guarda la aceptación únicamente en memoria de la sesión actual e informa que deberá confirmarla al recargar.
- **Postcondiciones:** Queda registrada la aceptación de la versión vigente del aviso; la cámara permanece inactiva hasta que el usuario ejecute `CU02`.
- **Reglas de negocio relacionadas:** `RN02`, `RN03`, `RN04`, `RN05`, `RN21`.
- **Requisitos funcionales relacionados:** `RF01`, `RF02`.
- **Criterios de aceptación verificables:** 1) La cámara jamás se solicita antes de completar `CU01`; 2) Aceptar el modal nunca dispara `getUserMedia()` automáticamente; 3) El modal es 100% operable por teclado.

---

### CU02 – Activar y desactivar cámara
- **Identificador:** `CU02`
- **Nombre:** Activar y desactivar cámara
- **Actor principal:** `USU01`, `APR01`, `ESP01`
- **Actores secundarios:** Navegador / Sistema operativo del dispositivo
- **Descripción:** Permite al usuario solicitar voluntariamente acceso a la cámara, seleccionar el lente disponible y detener el flujo de video en cualquier instante.
- **Objetivo:** Habilitar de manera explícita, transparente y revocable la captura de video local para visión artificial.
- **Precondiciones:** `CU01` completado para la versión vigente; navegador ejecutando en contexto seguro (HTTPS o `localhost`).
- **Disparador:** El usuario pulsa el botón "Activar cámara" o "Desactivar cámara".
- **Flujo principal:**
  1. El usuario pulsa "Activar cámara".
  2. El sistema verifica la disponibilidad de `navigator.mediaDevices.getUserMedia`.
  3. El sistema invoca la solicitud de permiso de cámara del navegador únicamente para video (sin solicitar micrófono).
  4. El usuario concede el permiso en el diálogo nativo del navegador.
  5. El sistema enlaza el `MediaStream` al elemento de video local, muestra el indicador persistente "Cámara activa (procesamiento local)" y habilita los controles de cambio de cámara y apagado.
  6. Cuando el usuario pulsa "Desactivar cámara", el sistema detiene todas las pistas (`track.stop()`), limpia el canvas y oculta el indicador de cámara activa.
- **Flujos alternativos:**
  - **FA1 – Cambiar cámara (frontal/trasera):** En dispositivos con múltiples cámaras, el usuario pulsa "Cambiar cámara"; el sistema detiene la pista actual y abre el siguiente dispositivo de video disponible.
  - **FA2 – Cambio de pestaña o salida de vista:** Si el usuario abandona la vista de reconocimiento/captura, el sistema detiene automáticamente el flujo de cámara para proteger privacidad y batería.
- **Flujos de excepción:**
  - **FE1 – Permiso denegado (`NotAllowedError`):** El sistema muestra guía clara paso a paso para habilitar permisos en el navegador sin colapsar la interfaz.
  - **FE2 – Sin cámara disponible (`NotFoundError`) o cámara ocupada (`NotReadableError`):** El sistema notifica la causa en lenguaje claro y permite reintentar o continuar usando biblioteca y constructor manual.
- **Postcondiciones:** Flujo de video activo localmente o completamente liberado (sin pistas abiertas).
- **Reglas de negocio relacionadas:** `RN02`, `RN04`, `RN05`.
- **Requisitos funcionales relacionados:** `RF01`, `RF05`.
- **Criterios de aceptación verificables:** 1) No se solicita permiso de audio; 2) Al apagar cámara o cambiar de ruta, `stream.getTracks()` queda detenido; 3) Ante permiso denegado se muestra mensaje accionable.

---

### CU03 – Reconocer seña estática
- **Identificador:** `CU03`
- **Nombre:** Reconocer seña estática en tiempo real
- **Actor principal:** `USU01`, `APR01`
- **Actores secundarios:** Motor MediaPipe Hand Landmarker, Motor ONNX Runtime Web
- **Descripción:** Procesa localmente los fotogramas de video, detecta manos, extrae y normaliza landmarks, ejecuta el modelo ONNX activo y estabiliza temporalmente la predicción de señas estáticas aisladas de LSEC.
- **Objetivo:** Identificar con estabilidad y privacidad la seña estática de LSEC ejecutada frente a la cámara.
- **Precondiciones:** Cámara activa (`CU02`), modelo de detección de manos y modelo clasificador ONNX cargados en memoria local.
- **Disparador:** Recepción continua de fotogramas mientras el modo de reconocimiento está en ejecución.
- **Flujo principal:**
  1. El motor de visión captura el fotograma actual a tasa controlada según capacidad del dispositivo.
  2. MediaPipe Hand Landmarker detecta 0, 1 o 2 manos y extrae los 21 puntos de referencia 3D por mano con su etiqueta de lateralidad (`Left`/`Right`).
  3. Si está habilitada la visualización, el sistema dibuja los puntos y conexiones sobre el canvas superpuesto.
  4. El módulo de preprocesamiento normaliza las coordenadas respecto a la muñeca y escala de la mano, construyendo el vector de características canónico.
  5. ONNX Runtime Web ejecuta la inferencia local y obtiene la distribución de probabilidades sobre las clases del vocabulario LSEC activo.
  6. El estabilizador temporal evalúa la consistencia durante la ventana de $N$ fotogramas y verifica umbrales de confianza ($\tau_{conf}$) y margen ($\tau_{margen}$).
  7. Al alcanzarse una detección estable (válida o incierta), el sistema transfiere el resultado a `CU04`.
  8. El fotograma y el vector en memoria se descartan inmediatamente sin persistencia.
- **Flujos alternativos:**
  - **FA1 – Pausar reconocimiento:** El usuario pausa la detección manteniendo o apagando la cámara para descansar o editar el mensaje.
  - **FA2 – Ocultar/mostrar landmarks:** El usuario alterna el dibujo de puntos de referencia en el canvas.
- **Flujos de excepción:**
  - **FE1 – Ausencia de manos:** Si no se detectan manos, el estabilizador limpia la ventana y muestra estado "Coloque su(s) mano(s) dentro del recuadro".
  - **FE2 – Mano parcialmente visible o baja iluminación:** El sistema detecta baja confianza de landmarks o luminancia insuficiente y muestra advertencia visual específica.
  - **FE3 – Rendimiento degradado:** Si el tiempo por fotograma excede el umbral objetivo, el sistema reduce dinámicamente la frecuencia de análisis para mantener la UI fluida.
- **Postcondiciones:** Se obtiene un estado de predicción estable o de rechazo sin almacenar imágenes ni landmarks.
- **Reglas de negocio relacionadas:** `RN01`, `RN04`, `RN11`, `RN13`, `RN15`.
- **Requisitos funcionales relacionados:** `RF06`, `RF07`, `RF08`, `RF09`, `RF11`.
- **Criterios de aceptación verificables:** 1) 0 solicitudes de red durante inferencia; 2) Estabilización evita parpadeo ante movimientos breves; 3) Ausencia de manos no produce clasificaciones espurias.

---

### CU04 – Convertir seña a texto
- **Identificador:** `CU04`
- **Nombre:** Visualizar seña reconocida e indicador de confianza (conversión a texto)
- **Actor principal:** `USU01`, `APR01`
- **Actores secundarios:** Ninguno
- **Descripción:** Traduce la salida estable de `CU03` a su representación textual en español de Ecuador, mostrando el indicador de confianza orientativo o el aviso de resultado incierto/desconocido.
- **Objetivo:** Presentar de forma clara, accesible y honesta la interpretación textual de la seña detectada para que el usuario decida si confirmarla.
- **Precondiciones:** `CU03` emitió una evaluación estable.
- **Disparador:** Emisión de evento de predicción estabilizada desde el motor de reconocimiento.
- **Flujo principal:**
  1. El sistema recibe la clase predicha, el puntaje de probabilidad y el estado de validación de umbrales desde `CU03`.
  2. El sistema consulta el manifiesto del modelo para mapear el identificador de clase a su etiqueta textual oficial en LSEC/español.
  3. El sistema renderiza la etiqueta en tipografía de alto contraste, anuncia el cambio en una región `aria-live="polite"` y muestra el indicador de confianza (porcentaje + etiqueta cualitativa + barra visual).
  4. El sistema habilita el botón "Agregar al mensaje" (y atajo de teclado) para confirmación manual (`CU05`).
- **Flujos alternativos:**
  - **FA1 – Predicción incierta o seña desconocida:** Si la predicción no supera $\tau_{conf}$ o $\tau_{margen}$, el sistema muestra "Seña no reconocida / Resultado incierto", explica que el gesto podría no pertenecer al vocabulario estático validado y deshabilita la inserción rápida.
  - **FA2 – Mismo resultado consecutivo en enfriamiento:** El sistema indica que la seña ya fue detectada y espera confirmación manual o un nuevo gesto.
- **Flujos de excepción:**
  - **FE1 – Desincronización de etiqueta de clase:** Si un índice de clase no existe en el manifiesto, el sistema reporta error de integridad del modelo y bloquea salidas corruptas.
- **Postcondiciones:** La seña reconocida o el estado de incertidumbre queda visible en pantalla listo para decisión del usuario.
- **Reglas de negocio relacionadas:** `RN12`, `RN13`, `RN14`, `RN22`.
- **Requisitos funcionales relacionados:** `RF10`, `RF11`.
- **Criterios de aceptación verificables:** 1) Etiqueta y confianza son visibles sin depender solo de color ni sonido; 2) Gestos fuera de vocabulario muestran explícitamente "Seña no reconocida"; 3) Se aclara que la confianza no es garantía absoluta.

---

### CU05 – Construir mensaje
- **Identificador:** `CU05`
- **Nombre:** Construir y editar mensaje
- **Actor principal:** `USU01`, `APR01`
- **Actores secundarios:** Ninguno
- **Descripción:** Permite al usuario confirmar manualmente señas reconocidas para componer un mensaje textual completo, con herramientas de edición, espaciado, deshacer y limpieza.
- **Objetivo:** Facilitar la creación precisa de mensajes comunicativos bajo control total del usuario.
- **Precondiciones:** El usuario se encuentra en la vista de reconocimiento/constructor de mensajes.
- **Disparador:** El usuario pulsa "Agregar al mensaje" sobre una seña reconocida o edita directamente el campo de mensaje.
- **Flujo principal:**
  1. Tras visualizar una seña reconocida en `CU04`, el usuario pulsa "Agregar al mensaje" (o presiona la tecla configurada).
  2. El sistema inserta el texto de la seña en el mensaje actual (respetando formato de deletreo o separación por espacio según tipo de seña).
  3. El sistema actualiza la vista del mensaje y habilita las acciones de "Escuchar" (`CU06`), "Copiar/Compartir" (`CU07`), "Guardar voluntariamente" (`CU23`), "Deshacer última" y "Limpiar".
  4. El usuario repite la incorporación de señas o ajusta manualmente el texto mediante teclado.
- **Flujos alternativos:**
  - **FA1 – Deshacer última seña:** El usuario pulsa "Deshacer" y el sistema revierte el último token añadido.
  - **FA2 – Limpiar mensaje:** El usuario pulsa "Limpiar" (con confirmación rápida si el mensaje es extenso) y el área queda vacía.
  - **FA3 – Inserción de espacio o puntuación:** El usuario usa botones accesibles dedicados o el teclado físico/virtual.
- **Flujos de excepción:**
  - **FE1 – Intento de insertar seña incierta o vacía:** El botón permanece deshabilitado con etiqueta accesible explicativa.
- **Postcondiciones:** El mensaje textual compuesto queda disponible en pantalla para lectura, voz, copia o guardado voluntario.
- **Reglas de negocio relacionadas:** `RN12`, `RN22`.
- **Requisitos funcionales relacionados:** `RF12`.
- **Criterios de aceptación verificables:** 1) Ninguna seña se agrega automáticamente sin confirmación del usuario; 2) Deshacer, editar y limpiar funcionan por ratón, tacto y teclado.

---

### CU06 – Convertir mensaje a voz
- **Identificador:** `CU06`
- **Nombre:** Convertir mensaje a voz (TTS)
- **Actor principal:** `USU01`, `APR01`
- **Actores secundarios:** Web Speech API (`SpeechSynthesis`) del navegador/SO
- **Descripción:** Sintetiza en audio hablado el mensaje textual construido utilizando las voces en español disponibles en el dispositivo.
- **Objetivo:** Permitir que un interlocutor oyente escuche el mensaje compuesto por el usuario.
- **Precondiciones:** Existe texto no vacío en el constructor de mensajes (`CU05`).
- **Disparador:** El usuario pulsa "Reproducir voz" / "Escuchar mensaje".
- **Flujo principal:**
  1. El usuario pulsa "Escuchar mensaje".
  2. El sistema verifica disponibilidad de `window.speechSynthesis`.
  3. El sistema selecciona la voz en español configurada por el usuario (o la primera voz `es-*` disponible, priorizando `localService: true` cuando esté offline).
  4. El sistema instancia `SpeechSynthesisUtterance`, mantiene referencia segura para evitar recolección prematura de basura, cancela locuciones previas y ejecuta `speak()`.
  5. Mientras el audio se reproduce, el sistema muestra un indicador visual claro ("Reproduciendo voz...") y cambia el control a "Detener".
  6. Al finalizar la locución, el sistema restablece el estado visual a inactivo.
- **Flujos alternativos:**
  - **FA1 – Detener reproducción:** El usuario pulsa "Detener" y el sistema invoca `speechSynthesis.cancel()`.
  - **FA2 – Cambiar voz o velocidad:** El usuario ajusta la velocidad (0.75x – 1.25x) o elige otra voz `es-*` en el panel de preferencias.
- **Flujos de excepción:**
  - **FE1 – Navegador sin soporte TTS:** El sistema deshabilita el botón con aviso claro y resalta el texto en pantalla grande para lectura directa.
  - **FE2 – Sin voces en español disponibles (especialmente offline):** El sistema advierte que no se detectaron voces en español instaladas localmente y ofrece modo "Mostrar en pantalla grande" como alternativa visual inmediata.
  - **FE3 – Error o interrupción en el motor TTS:** El sistema captura el evento `onerror`, limpia el estado visual y permite reintentar.
- **Postcondiciones:** Mensaje reproducido por altavoz o alternativa visual presentada sin bloquear la aplicación.
- **Reglas de negocio relacionadas:** `RN22`.
- **Requisitos funcionales relacionados:** `RF13`.
- **Criterios de aceptación verificables:** 1) Se maneja carga asíncrona `onvoiceschanged`; 2) Existe indicador visual de reproducción; 3) La ausencia de voz nunca genera error no capturado.

---

### CU07 – Copiar y compartir mensaje
- **Identificador:** `CU07`
- **Nombre:** Copiar y compartir mensaje
- **Actor principal:** `USU01`, `APR01`
- **Actores secundarios:** Portapapeles del sistema / Web Share API
- **Descripción:** Permite copiar el mensaje construido al portapapeles o compartirlo voluntariamente con otras aplicaciones del dispositivo.
- **Objetivo:** Facilitar la transferencia voluntaria del mensaje a chats, notas o canales externos.
- **Precondiciones:** Existe texto no vacío en el constructor de mensajes (`CU05`).
- **Disparador:** El usuario pulsa "Copiar" o "Compartir".
- **Flujo principal:**
  1. El usuario pulsa "Copiar".
  2. El sistema utiliza `navigator.clipboard.writeText()` para copiar el mensaje.
  3. El sistema muestra una notificación visual y accesible ("Mensaje copiado") durante unos segundos.
  4. Alternativamente, si el usuario pulsa "Compartir" en un dispositivo compatible, el sistema invoca `navigator.share({ text })`.
- **Flujos alternativos:**
  - **FA1 – Web Share API no soportada:** En navegadores de escritorio sin soporte nativo de `navigator.share`, la opción "Compartir" se oculta o indica que se utilice "Copiar".
  - **FA2 – Usuario cancela el diálogo nativo de compartir:** El sistema maneja `AbortError` silenciosamente sin mostrar alerta de error.
- **Flujos de excepción:**
  - **FE1 – Permiso de portapapeles denegado:** El sistema selecciona el texto en el campo de mensaje e indica al usuario usar `Ctrl+C` / `Cmd+C`.
- **Postcondiciones:** El mensaje queda copiado o compartido únicamente por decisión voluntaria del usuario.
- **Reglas de negocio relacionadas:** `RN04`, `RN22`.
- **Requisitos funcionales relacionados:** `RF14`.
- **Criterios de aceptación verificables:** 1) Confirmación visual accesible tras copiar; 2) Degradación limpia cuando `navigator.share` no está disponible.

---

### CU08 – Reconocer señas sin conexión
- **Identificador:** `CU08`
- **Nombre:** Reconocer señas sin conexión (modo offline)
- **Actor principal:** `USU01`, `APR01`
- **Actores secundarios:** Service Worker, Cache Storage, IndexedDB (Dexie.js)
- **Descripción:** Permite ejecutar la PWA y el flujo completo de reconocimiento local de señas estáticas, construcción de mensajes y consulta de biblioteca básica sin acceso a Internet.
- **Objetivo:** Asegurar continuidad comunicativa en entornos con conectividad limitada o inexistente.
- **Precondiciones:** La aplicación ha sido visitada al menos una vez con conexión y completó el precaché de la interfaz, assets WASM/`.task` de MediaPipe, modelo ONNX activo y biblioteca básica.
- **Disparador:** Apertura o uso de Signa AI con el dispositivo sin conexión a Internet.
- **Flujo principal:**
  1. El usuario abre Signa AI sin conectividad de red.
  2. El Service Worker sirve el shell de la PWA, los archivos locales de MediaPipe y el modelo ONNX desde la caché local; Dexie.js carga el manifiesto del modelo y la biblioteca en IndexedDB.
  3. El sistema muestra un distintivo visual claro: "Modo sin conexión activo – Reconocimiento local disponible".
  4. El usuario ejecuta normalmente `CU01` (si aplica), `CU02`, `CU03`, `CU04`, `CU05`, `CU06` (si hay voz local) y `CU11`.
  5. Las funciones que requieren red (registro, inicio de sesión, captura/subida de muestras, panel administrativo) aparecen deshabilitadas con etiqueta "Requiere conexión a Internet".
- **Flujos alternativos:**
  - **FA1 – Reconexión durante la sesión:** El sistema detecta el evento `online`, actualiza el indicador y ofrece/ejecuta sincronización segura (`RF32`) para usuarios autenticados.
- **Flujos de excepción:**
  - **FE1 – Recursos de IA incompletos en caché:** Si el usuario perdió conexión antes de finalizar la descarga inicial del modelo ONNX o MediaPipe, el sistema informa claramente qué recurso falta y mantiene operativa la biblioteca ya almacenada o la escritura manual.
- **Postcondiciones:** El usuario realiza reconocimiento estático local sin dependencia de red.
- **Reglas de negocio relacionadas:** `RN04`, `RN19`, `RN22`.
- **Requisitos funcionales relacionados:** `RF30`, `RF31`, `RF32`.
- **Criterios de aceptación verificables:** 1) Con red desconectada tras primera carga, la PWA abre y reconoce señas estáticas; 2) El estado offline es visible sin depender solo de color.

---

### CU09 – Registrarse
- **Identificador:** `CU09`
- **Nombre:** Registrarse como aprendiz
- **Actor principal:** `USU01` (se convierte en `APR01`)
- **Actores secundarios:** Supabase Auth
- **Descripción:** Permite crear una cuenta de aprendiz para acceder a práctica guiada y seguimiento de progreso.
- **Objetivo:** Habilitar funcionalidades educativas personalizadas manteniendo mínimo privilegio por defecto.
- **Precondiciones:** Conexión a Internet activa; el usuario no está autenticado.
- **Disparador:** El usuario accede a "Crear cuenta" / "Registrarse".
- **Flujo principal:**
  1. El usuario ingresa nombre visible (o alias), correo electrónico y contraseña cumpliendo política de seguridad.
  2. El usuario marca de forma afirmativa (casilla no premarcada) la aceptación del aviso de privacidad y términos de uso de cuenta.
  3. El sistema valida los campos en cliente y envía la solicitud a Supabase Auth.
  4. El servidor crea la identidad, dispara el envío del correo de verificación y crea el perfil en `perfiles_usuarios` asignando estrictamente el rol `APR01`.
  5. El sistema registra la versión del consentimiento de privacidad y muestra instrucción para confirmar el correo electrónico.
- **Flujos alternativos:**
  - **FA1 – Usuario ya registrado:** El usuario selecciona "Ya tengo cuenta" y navega a `CU10`.
- **Flujos de excepción:**
  - **FE1 – Correo ya registrado o contraseña débil:** El sistema muestra mensajes claros sin exponer detalles técnicos internos.
  - **FE2 – Sin conexión:** El formulario informa que el registro requiere conexión a Internet.
- **Postcondiciones:** Cuenta creada con rol `APR01` pendiente de confirmación de correo (o activa tras verificar).
- **Reglas de negocio relacionadas:** `RN03`, `RN05`, `RN10`.
- **Requisitos funcionales relacionados:** `RF19`, `RF21`.
- **Criterios de aceptación verificables:** 1) Es imposible asignarse rol `ESP01` o `ADM01` durante el registro; 2) La casilla de privacidad no viene premarcada.

---

### CU10 – Iniciar sesión
- **Identificador:** `CU10`
- **Nombre:** Iniciar sesión
- **Actor principal:** `APR01`, `ESP01`, `ADM01`
- **Actores secundarios:** Supabase Auth
- **Descripción:** Autentica a un usuario registrado y carga su perfil y permisos correspondientes al rol asignado en servidor.
- **Objetivo:** Proveer acceso seguro a rutas y datos protegidos según el rol del usuario.
- **Precondiciones:** Cuenta registrada y activa; conexión a Internet disponible.
- **Disparador:** El usuario accede a "Iniciar sesión" e ingresa sus credenciales.
- **Flujo principal:**
  1. El usuario introduce correo electrónico y contraseña y pulsa "Iniciar sesión".
  2. El sistema autentica contra Supabase Auth.
  3. El sistema obtiene la sesión JWT y consulta el perfil/rol asignado en `perfiles_usuarios`.
  4. El sistema redirige al panel correspondiente (`APR01` → Panel del aprendiz, `ESP01` → Panel del especialista, `ADM01` → Panel administrativo).
- **Flujos alternativos:**
  - **FA1 – Recuperación de contraseña:** El usuario pulsa "¿Olvidaste tu contraseña?", ingresa su correo y recibe enlace seguro de restablecimiento (respuesta genérica para evitar enumeración de cuentas).
- **Flujos de excepción:**
  - **FE1 – Credenciales inválidas o cuenta suspendida:** El sistema muestra mensaje genérico ("Correo o contraseña incorrectos") y limita reintentos abusivos mediante rate limiting del proveedor.
  - **FE2 – Sin conexión:** El sistema informa que iniciar sesión requiere conexión.
- **Postcondiciones:** Sesión autenticada establecida con control RBAC/RLS activo.
- **Reglas de negocio relacionadas:** `RN10`.
- **Requisitos funcionales relacionados:** `RF20`, `RF21`.
- **Criterios de aceptación verificables:** 1) Redirección correcta según rol; 2) Mensajes de error no revelan si el correo existe.

---

### CU11 – Consultar biblioteca de señas
- **Identificador:** `CU11`
- **Nombre:** Consultar biblioteca educativa de señas LSEC
- **Actor principal:** `USU01`, `APR01`
- **Actores secundarios:** IndexedDB (cuando está offline)
- **Descripción:** Permite explorar, buscar y filtrar las señas estáticas validadas de LSEC junto con sus descripciones lingüísticas y recursos visuales educativos.
- **Objetivo:** Brindar una referencia educativa accesible y validada por especialistas en LSEC.
- **Precondiciones:** Existe al menos una seña con estado `publicada` en el catálogo (nube o caché local).
- **Disparador:** El usuario navega a "Biblioteca de señas".
- **Flujo principal:**
  1. El sistema muestra la cuadrícula/lista de señas LSEC publicadas agrupadas o filtrables por categoría.
  2. El usuario busca por término en español o selecciona una categoría.
  3. El usuario selecciona una seña para abrir su ficha educativa.
  4. El sistema muestra: nombre en español, categoría, número de manos, configuración manual detallada, consejos de articulación, imagen/ilustración validada con texto alternativo (`alt`) y etiqueta que indica si es reconocible por el modelo actual.
  5. Opcionalmente, el usuario pulsa "Probar esta seña" para ir al modo reconocimiento o práctica (si es `APR01`).
- **Flujos alternativos:**
  - **FA1 – Consulta sin conexión:** El sistema carga las fichas almacenadas en IndexedDB e indica si algún recurso multimedia pesado no está en caché.
- **Flujos de excepción:**
  - **FE1 – Búsqueda sin coincidencias:** Se muestra un estado vacío claro con botón para restablecer filtros.
- **Postcondiciones:** El usuario visualiza contenido educativo validado de LSEC.
- **Reglas de negocio relacionadas:** `RN01`, `RN03`, `RN09`, `RN22`.
- **Requisitos funcionales relacionados:** `RF02`, `RF16`, `RF31`.
- **Criterios de aceptación verificables:** 1) Solo aparecen señas aprobadas/publicadas; 2) Todas las imágenes educativas incluyen texto alternativo descriptivo.

---

### CU12 – Practicar señas
- **Identificador:** `CU12`
- **Nombre:** Practicar señas en modo aprendizaje
- **Actor principal:** `APR01`
- **Actores secundarios:** Motor de visión y reconocimiento (`CU02`, `CU03`)
- **Descripción:** Ofrece ejercicios interactivos guiados donde el aprendiz practica señas del vocabulario LSEC validado y recibe retroalimentación visual inmediata.
- **Objetivo:** Apoyar el aprendizaje autónomo inicial de señas estáticas de LSEC con registro de resultados.
- **Precondiciones:** Usuario autenticado como `APR01`; `CU01` aceptado; cámara activa (`CU02`) y ejercicios publicados disponibles.
- **Disparador:** El aprendiz selecciona "Practicar" o un bloque de ejercicios desde su panel.
- **Flujo principal:**
  1. El aprendiz elige una categoría o sesión de práctica (p. ej., 5 o 10 señas).
  2. El sistema presenta la seña objetivo (nombre, opción de mostrar pista visual/descripción y contador de ejercicios).
  3. El aprendiz ejecuta la seña frente a la cámara.
  4. El motor local (`CU03`) evalúa la seña detectada contra la seña objetivo.
  5. Si coincide con confianza suficiente y estabilidad, el sistema muestra retroalimentación positiva visual (ícono + texto "Seña correcta"), registra el resultado y avanza al siguiente ejercicio.
  6. Al concluir la sesión, el sistema muestra el resumen (aciertos, intentos, señas por reforzar) y guarda los registros en `resultados_ejercicios` y `progreso_aprendizaje`.
- **Flujos alternativos:**
  - **FA1 – Solicitar pista o saltar seña:** El aprendiz abre la guía visual de la seña o pasa a la siguiente registrando el ejercicio como omitido.
  - **FA2 – Práctica offline:** Si `APR01` ya tiene sesión válida y recursos cacheados, los resultados se guardan localmente en IndexedDB para sincronizar al reconectar (`RF32`).
- **Flujos de excepción:**
  - **FE1 – Intento no coincidente o incierto:** El sistema muestra retroalimentación constructiva ("Aún no coincide; revisa la posición de los dedos en la pista") sin penalizaciones punitivas.
- **Postcondiciones:** Resultados registrados y progreso del aprendiz actualizado.
- **Reglas de negocio relacionadas:** `RN04`, `RN11`, `RN14`, `RN22`.
- **Requisitos funcionales relacionados:** `RF17`, `RF18`, `RF32`.
- **Criterios de aceptación verificables:** 1) No almacena video/imágenes del aprendiz; 2) Retroalimentación es completamente visual y comprensible sin sonido.

---

### CU13 – Consultar progreso de aprendizaje
- **Identificador:** `CU13`
- **Nombre:** Consultar progreso de aprendizaje
- **Actor principal:** `APR01`
- **Actores secundarios:** Ninguno
- **Descripción:** Presenta al aprendiz métricas personales sobre su avance en la práctica de señas LSEC.
- **Objetivo:** Permitir el autoseguimiento educativo e identificar señas que requieren repaso.
- **Precondiciones:** Usuario autenticado como `APR01`.
- **Disparador:** El aprendiz accede a "Mi progreso" o a su panel principal.
- **Flujo principal:**
  1. El sistema consulta `progreso_aprendizaje` y el historial reciente de `resultados_ejercicios` del aprendiz autenticado.
  2. El sistema muestra: total de señas practicadas vs. catálogo activo, tasa de aciertos por seña, última fecha de práctica y lista de señas sugeridas para repasar.
  3. El aprendiz puede seleccionar una seña sugerida para iniciar práctica directa (`CU12`) o abrir su ficha en la biblioteca (`CU11`).
- **Flujos alternativos:**
  - **FA1 – Aprendiz nuevo sin ejercicios:** Se muestra un estado vacío motivador con botón directo a "Comenzar primera práctica".
- **Flujos de excepción:**
  - **FE1 – Error de red sin caché previa:** Se informa la indisponibilidad temporal con botón de reintento.
- **Postcondiciones:** El aprendiz visualiza únicamente su progreso individual.
- **Reglas de negocio relacionadas:** `RN10`, `RN22`.
- **Requisitos funcionales relacionados:** `RF18`, `RF21`.
- **Criterios de aceptación verificables:** 1) Las políticas RLS impiden consultar progreso de otros aprendices; 2) Gráficos/indicadores incluyen equivalentes textuales accesibles.

---

### CU14 – Capturar muestras de entrenamiento
- **Identificador:** `CU14`
- **Nombre:** Capturar muestras de entrenamiento autorizadas
- **Actor principal:** `ESP01`
- **Actores secundarios:** `PAR01` (participante voluntario adulto), Motor MediaPipe
- **Descripción:** Permite a un especialista en LSEC conducir una sesión estructurada de captura de muestras de señas estáticas con un participante voluntario previamente consentido y seudonimizado.
- **Objetivo:** Recolectar muestras propias de alta calidad, diversas y éticamente autorizadas para el dataset híbrido de LSEC.
- **Precondiciones:** `ESP01` autenticado; `PAR01` registrado como adulto (≥18 años) con consentimientos vigentes (`CU22`); cámara activa (`CU02`); conexión a Internet disponible (o buffer local controlado antes de carga segura).
- **Disparador:** `ESP01` selecciona "Nueva sesión de captura" en el Panel del Especialista.
- **Flujo principal:**
  1. `ESP01` selecciona el código seudonimizado del participante (`PART-XXXX`) y verifica que sus consentimientos de investigación y captura están activos.
  2. `ESP01` registra los metadatos de la sesión (`sesiones_captura`): condición de iluminación, distancia aproximada, tipo de dispositivo/cámara y notas técnicas.
  3. `ESP01` selecciona la clase de seña del catálogo LSEC y la mano esperada.
  4. `PAR01` adopta la postura estática de la seña ante la cámara; el sistema verifica detección estable de los 21 landmarks.
  5. `ESP01` dispara la captura (individual o ráfaga controlada con pausa entre variaciones de ángulo/distancia).
  6. El sistema guarda los landmarks crudos y normalizados en `muestras_entrenamiento` con estado `pendiente_validacion` y, **solo si** `PAR01` otorgó consentimiento específico adicional para imagen de referencia y la sesión lo requiere, almacena la imagen validada en el bucket privado.
  7. El sistema actualiza el contador de muestras capturadas por clase y participante.
- **Flujos alternativos:**
  - **FA1 – Descartar toma inmediata:** `ESP01` elimina una toma defectuosa antes de guardarla definitivamente.
  - **FA2 – Pausa o retiro del participante:** Si `PAR01` desea detenerse, `ESP01` cierra la sesión inmediatamente sin pérdida de integridad de lo ya confirmado.
- **Flujos de excepción:**
  - **FE1 – Consentimiento ausente o revocado:** El sistema bloquea el inicio o continuación de la captura de forma estricta en servidor y cliente.
  - **FE2 – Sin detección válida de mano:** El sistema impide guardar una muestra vacía o con landmarks incompletos.
- **Postcondiciones:** Muestras etiquetadas almacenadas con estado `pendiente_validacion`, vinculadas únicamente al código seudonimizado de `PAR01`.
- **Reglas de negocio relacionadas:** `RN01`, `RN05`, `RN06`, `RN07`, `RN08`, `RN09`.
- **Requisitos funcionales relacionados:** `RF03`, `RF22`, `RF23`.
- **Criterios de aceptación verificables:** 1) Imposible capturar sin consentimiento activo de `PAR01` ≥18 años; 2) Cero datos identificativos directos en `muestras_entrenamiento`; 3) Imágenes solo en bucket privado si existe consentimiento expreso.

---

### CU15 – Validar muestras y etiquetas
- **Identificador:** `CU15`
- **Nombre:** Validar muestras y etiquetas de LSEC
- **Actor principal:** `ESP01`
- **Actores secundarios:** Ninguno
- **Descripción:** Permite al especialista revisar muestras pendientes (propias o importadas de fuentes públicas compatibles) para aprobarlas, corregir etiquetas o rechazarlas por criterios lingüísticos o técnicos.
- **Objetivo:** Asegurar rigor lingüístico en LSEC y alta calidad técnica del dataset antes del entrenamiento.
- **Precondiciones:** `ESP01` autenticado; existen muestras en estado `pendiente_validacion` o `requiere_revision`.
- **Disparador:** `ESP01` accede a la "Cola de validación de muestras".
- **Flujo principal:**
  1. El sistema lista muestras pendientes filtrables por clase, origen (propio/público) o sesión.
  2. `ESP01` selecciona una muestra.
  3. El sistema renderiza la visualización interactiva del esqueleto de landmarks (2D/3D) junto con los metadatos (clase propuesta, mano, confianza de detección) y, si existe referencia visual autorizada, la carga mediante URL firmada temporal.
  4. `ESP01` evalúa la exactitud de la postura respecto a LSEC y decide: **Aprobar**, **Reetiquetar y aprobar**, **Marcar para segunda revisión** o **Rechazar** (eligiendo motivo estructurado y observación).
  5. El sistema guarda el dictamen en `validaciones_muestras` y actualiza el estado de la muestra.
- **Flujos alternativos:**
  - **FA1 – Doble validación (concordancia):** Para una submuestra de control de calidad, un segundo especialista valida independientemente la misma muestra sin ver el dictamen inicial.
- **Flujos de excepción:**
  - **FE1 – URL firmada expirada:** El sistema renueva automáticamente la URL firmada si la sesión de `ESP01` sigue vigente.
- **Postcondiciones:** Muestra clasificada definitivamente como `aprobada` o `rechazada`, con trazabilidad del especialista evaluador.
- **Reglas de negocio relacionadas:** `RN01`, `RN09`.
- **Requisitos funcionales relacionados:** `RF24`.
- **Criterios de aceptación verificables:** 1) Solo `ESP01` puede emitir dictámenes de validación lingüística; 2) Todo rechazo exige motivo registrado; 3) URLs firmadas caducan en ≤ 15 min.

---

### CU16 – Gestionar contenidos educativos
- **Identificador:** `CU16`
- **Nombre:** Gestionar contenidos educativos y catálogo de señas
- **Actor principal:** `ESP01`
- **Actores secundarios:** `ADM01` (soporte/supervisión)
- **Descripción:** Permite administrar las fichas del catálogo de señas LSEC, categorías y recursos educativos visuales mostrados en la biblioteca y el modo práctica.
- **Objetivo:** Mantener información lingüística precisa, accesible y actualizada en la plataforma educativa.
- **Precondiciones:** Usuario autenticado como `ESP01`.
- **Disparador:** `ESP01` abre "Gestión de catálogo y contenidos educativos".
- **Flujo principal:**
  1. `ESP01` consulta la lista de señas y categorías existentes (borradores, publicadas, archivadas).
  2. `ESP01` crea una nueva seña o edita una existente: nombre en español, categoría, número de manos, descripción detallada de postura, referencia bibliográfica/diccionario LSEC y si es estática elegible para IA.
  3. `ESP01` adjunta recursos educativos (ilustración/fotografía limpia con texto alternativo obligatorio `alt` y licencia/autoría).
  4. El sistema valida tipo MIME, tamaño y obligatoriedad del texto alternativo.
  5. `ESP01` guarda como borrador o cambia estado a `publicada`.
- **Flujos alternativos:**
  - **FA1 – Archivar seña:** `ESP01` retira una ficha de la biblioteca pública sin borrar referencias históricas de datasets anteriores.
- **Flujos de excepción:**
  - **FE1 – Archivo inválido o falta de texto alternativo:** El sistema rechaza el guardado e indica los campos obligatorios para accesibilidad.
- **Postcondiciones:** Catálogo y recursos educativos actualizados y versionados para consulta pública/offline.
- **Reglas de negocio relacionadas:** `RN01`, `RN09`, `RN11`, `RN22`.
- **Requisitos funcionales relacionados:** `RF16`, `RF25`.
- **Criterios de aceptación verificables:** 1) No permite publicar recursos visuales sin texto alternativo (`alt`); 2) `APR01` y `USU01` no pueden invocar operaciones de escritura.

---

### CU17 – Gestionar versiones del modelo
- **Identificador:** `CU17`
- **Nombre:** Gestionar versiones del modelo de IA
- **Actor principal:** `ADM01`
- **Actores secundarios:** Ninguno
- **Descripción:** Permite registrar artefactos ONNX entrenados y evaluados, configurar umbrales de aceptación/rechazo, activar una versión para producción y ejecutar reversiones (*rollback*) seguras.
- **Objetivo:** Controlar el ciclo de vida de los modelos de reconocimiento con trazabilidad e integridad verificada.
- **Precondiciones:** Usuario autenticado como `ADM01`; existe una versión congelada del dataset (`CU24`) y resultados experimentales reales del entrenamiento.
- **Disparador:** `ADM01` accede a "Gestión de modelos".
- **Flujo principal:**
  1. `ADM01` registra una nueva versión de modelo (`MAJOR.MINOR.PATCH`), sube el artefacto `.onnx` y el manifiesto JSON (mapa de clases, versión de esquema de características, umbrales $\tau_{conf}$ y $\tau_{margen}$).
  2. El sistema calcula/verifica el hash SHA-256, valida tamaño (≤ 5 MB) y asocia el modelo a su `version_dataset_id` y métricas experimentales (`CU18`).
  3. El modelo se registra inicialmente con estado `candidato`.
  4. Tras verificar que cumple los criterios mínimos de evaluación, `ADM01` pulsa "Promover a activo".
  5. El sistema transaccionalmente marca el modelo previo como `archivado`, promueve el nuevo a `activo_produccion` y escribe el evento en `auditoria_administrativa`.
- **Flujos alternativos:**
  - **FA1 – Rollback a versión anterior:** Ante una degradación detectada, `ADM01` selecciona una versión `archivada` y la reactiva con motivo obligatorio auditado.
  - **FA2 – Retirar modelo defectuoso:** `ADM01` marca una versión como `obsoleta` impidiendo su reactivación.
- **Flujos de excepción:**
  - **FE1 – Artefacto sin métricas asociadas o hash inconsistente:** El sistema bloquea la promoción a producción.
- **Postcondiciones:** Exactamente una versión del modelo figura activa para descarga verificada por las PWA.
- **Reglas de negocio relacionadas:** `RN18`, `RN19`.
- **Requisitos funcionales relacionados:** `RF27`, `RF29`.
- **Criterios de aceptación verificables:** 1) Restricción única impide dos modelos activos simultáneamente; 2) Toda activación o rollback genera registro de auditoría.

---

### CU18 – Consultar métricas de reconocimiento
- **Identificador:** `CU18`
- **Nombre:** Consultar métricas experimentales y de rendimiento
- **Actor principal:** `ADM01`
- **Actores secundarios:** `ESP01` (consulta de desempeño por clase y confusiones)
- **Descripción:** Permite inspeccionar y comparar las métricas cuantitativas obtenidas durante la evaluación experimental de cada modelo entrenado.
- **Objetivo:** Respaldar decisiones técnicas y académicas basadas en evidencia experimental real.
- **Precondiciones:** Usuario autenticado como `ADM01` o `ESP01`; existen modelos con métricas experimentales registradas.
- **Disparador:** El actor ingresa a "Métricas experimentales".
- **Flujo principal:**
  1. El sistema lista las versiones de modelos y algoritmos evaluados (Random Forest, SVM, MLP).
  2. El actor selecciona uno o dos modelos para inspección/comparación.
  3. El sistema muestra: Accuracy, Precision macro, Recall macro, F1-score macro, matriz de confusión interactiva/tabular, rendimiento por clase, tasa de aceptación incorrecta de señas desconocidas (FAR), tasa de rechazo de señas válidas (FRR), latencia de inferencia, tiempo total y tamaño del modelo.
  4. El actor puede exportar el resumen en formato CSV/JSON para documentación académica.
- **Flujos alternativos:**
  - **FA1 – Vista filtrada para `ESP01`:** El especialista inspecciona qué pares de señas LSEC presentan mayor confusión para proponer mejoras en el dataset o ajustes en la captura.
- **Flujos de excepción:**
  - **FE1 – Sin experimentos registrados aún:** El panel muestra explícitamente "No existen métricas experimentales registradas" (nunca datos ficticios o de relleno).
- **Postcondiciones:** Información experimental visualizada o exportada con trazabilidad a la versión de dataset y modelo.
- **Reglas de negocio relacionadas:** `RN16`, `RN17`, `RN22`.
- **Requisitos funcionales relacionados:** `RF28`.
- **Criterios de aceptación verificables:** 1) Muestra todas las métricas exigidas en la estrategia de IA; 2) Jamás presenta métricas inventadas cuando no hay modelos entrenados.

---

### CU19 – Gestionar usuarios y permisos
- **Identificador:** `CU19`
- **Nombre:** Gestionar usuarios, roles y permisos
- **Actor principal:** `ADM01`
- **Actores secundarios:** Ninguno
- **Descripción:** Permite administrar las cuentas registradas, acreditar especialistas en LSEC (`ESP01`), revocar roles y suspender cuentas cuando corresponda.
- **Objetivo:** Mantener el control de acceso bajo el principio de menor privilegio y trazabilidad administrativa.
- **Precondiciones:** Usuario autenticado como `ADM01`.
- **Disparador:** `ADM01` accede a "Gestión de usuarios y permisos".
- **Flujo principal:**
  1. El sistema lista los perfiles registrados con filtros por rol y estado (`activo`, `suspendido`).
  2. `ADM01` selecciona un usuario.
  3. `ADM01` asigna o modifica el rol (p. ej., promoviendo a `ESP01` tras adjuntar referencia de acreditación/justificación) o cambia el estado de la cuenta.
  4. El sistema solicita confirmación explícita y motivo del cambio.
  5. El sistema aplica la actualización en servidor y registra el evento en `auditoria_administrativa`.
- **Flujos alternativos:**
  - **FA1 – Revocar rol `ESP01`:** El usuario retorna a rol `APR01` y pierde acceso inmediato a módulos de captura y validación.
- **Flujos de excepción:**
  - **FE1 – Intento de auto-degradación del último `ADM01`:** El sistema bloquea la operación para evitar dejar el sistema sin administración.
- **Postcondiciones:** Rol/estado actualizado en base de datos con efecto inmediato en políticas RLS y registro en auditoría.
- **Reglas de negocio relacionadas:** `RN10`.
- **Requisitos funcionales relacionados:** `RF21`, `RF29`.
- **Criterios de aceptación verificables:** 1) Cambios de rol requieren motivo y quedan auditados; 2) Ningún usuario no `ADM01` puede ejecutar esta operación vía API.

---

### CU20 – Gestionar datos personales
- **Identificador:** `CU20`
- **Nombre:** Gestionar datos personales y derechos ARCO+P
- **Actor principal:** `APR01`, `PAR01`, `ESP01`
- **Actores secundarios:** `ADM01` (atención y cierre de solicitudes formales)
- **Descripción:** Permite a los titulares ejercer sus derechos bajo la LOPDP (acceso, rectificación, actualización, portabilidad, oposición, revocatoria de consentimiento y eliminación de cuenta o muestras).
- **Objetivo:** Materializar operativamente el cumplimiento de los derechos de protección de datos personales en Ecuador.
- **Precondiciones:** Usuario autenticado (`APR01`, `ESP01`) o participante `PAR01` identificado mediante su código seudonimizado y canal de verificación definido en el consentimiento informado.
- **Disparador:** Acceso a "Configuración y privacidad → Mis datos personales" o registro de solicitud ARCO+P.
- **Flujo principal:**
  1. El titular consulta el resumen de datos almacenados asociados a su cuenta/código y los consentimientos vigentes.
  2. El titular selecciona la acción deseada: actualizar datos básicos, descargar copia estructurada (JSON), revocar consentimiento o solicitar eliminación.
  3. Para rectificación o exportación directa de `APR01`, el sistema procesa y confirma inmediatamente.
  4. Para revocación de consentimiento o eliminación de cuenta/muestras, el sistema informa claramente las consecuencias (incluyendo la nota transparente `RN20` sobre versiones históricas de modelos ya entrenados) y solicita confirmación explícita.
  5. El sistema ejecuta la revocación/eliminación de datos personales y muestras del repositorio activo (o genera ticket en `solicitudes_derechos_datos` para atención verificada por `ADM01` dentro del plazo legal) y emite comprobante con código de seguimiento.
- **Flujos alternativos:**
  - **FA1 – Solicitud presentada por `PAR01` sin cuenta:** `ADM01` registra la solicitud vinculada al código seudonimizado verificado, ejecuta la eliminación segura de muestras activas/Storage y deja constancia auditable.
- **Flujos de excepción:**
  - **FE1 – Fallo parcial en borrado de archivo en Storage:** El sistema mantiene la solicitud en estado `en_proceso_reintento` y alerta a `ADM01` hasta confirmar eliminación completa.
- **Postcondiciones:** Derecho ARCO+P atendido o trazado formalmente; muestras revocadas excluidas de cualquier futuro entrenamiento.
- **Reglas de negocio relacionadas:** `RN05`, `RN07`, `RN20`.
- **Requisitos funcionales relacionados:** `RF04`, `RF29`.
- **Criterios de aceptación verificables:** 1) Exportación genera JSON válido solo con datos del titular; 2) Revocación impide nuevas capturas e inclusión en futuros datasets; 3) Se informa honestamente el efecto sobre modelos ya entrenados.

---

### CU21 – Cerrar sesión
- **Identificador:** `CU21`
- **Nombre:** Cerrar sesión
- **Actor principal:** `APR01`, `ESP01`, `ADM01`
- **Actores secundarios:** Supabase Auth
- **Descripción:** Finaliza de forma segura la sesión autenticada y limpia credenciales y cachés sensibles del navegador.
- **Objetivo:** Proteger la cuenta en dispositivos personales o compartidos.
- **Precondiciones:** Usuario autenticado con sesión activa.
- **Disparador:** El usuario pulsa "Cerrar sesión".
- **Flujo principal:**
  1. El usuario pulsa "Cerrar sesión".
  2. Si la cámara estuviera activa, el sistema la detiene inmediatamente.
  3. El sistema invoca `signOut()` en Supabase Auth, elimina tokens locales y limpia datos personales temporales en memoria/caché de sesión (manteniendo el modelo público offline si corresponde).
  4. El sistema redirige a la página de inicio en modo `USU01` con confirmación visual "Sesión cerrada correctamente".
- **Flujos alternativos:**
  - **FA1 – Cierre de sesión sin conexión:** El sistema limpia igualmente tokens y estado autenticado local en el navegador aunque no pueda notificar al servidor en ese instante.
- **Flujos de excepción:**
  - **FE1 – Error de red en `signOut`:** Se ejecuta igualmente la limpieza local para no dejar sesiones huérfanas.
- **Postcondiciones:** Sesión terminada; acceso a rutas protegidas bloqueado.
- **Reglas de negocio relacionadas:** `RN10`.
- **Requisitos funcionales relacionados:** `RF20`.
- **Criterios de aceptación verificables:** 1) Tras cerrar sesión, retroceder en el navegador no expone paneles protegidos; 2) Tokens de sesión eliminados del almacenamiento del navegador.

---

### CU22 – Registrar consentimiento informado y seudonimización de participante *(Caso incorporado)*
- **Identificador:** `CU22`
- **Nombre:** Registrar consentimiento informado y seudonimización de participante de investigación
- **Actor principal:** `PAR01` (asistido por `ESP01`)
- **Actores secundarios:** `ESP01`
- **Descripción:** Formaliza la inscripción ética y legal de un participante adulto voluntario (`PAR01`) para la investigación y recolección de muestras LSEC, generando su código seudonimizado independiente.
- **Objetivo:** Garantizar cumplimiento de la LOPDP y principios éticos antes de cualquier captura de muestras.
- **Precondiciones:** `ESP01` autenticado; participante presente (o conectado) es adulto (≥18 años) y ha recibido explicación clara del proyecto.
- **Disparador:** Inicio del protocolo de participación voluntaria previo a `CU14`.
- **Flujo principal:**
  1. El sistema presenta el formulario de consentimiento informado en lenguaje claro, separando casillas independientes (no premarcadas) para: a) confirmación de mayoría de edad (≥18 años), b) consentimiento para participar en la investigación académica, c) consentimiento para capturar y almacenar landmarks de señas LSEC, y d) consentimiento opcional y separado para almacenar imágenes de referencia en bucket privado (solo para validación lingüística).
  2. `PAR01` revisa y marca libremente las autorizaciones que decide otorgar.
  3. El sistema genera un código seudonimizado único (`PART-XXXX`) en `participantes_investigacion` y guarda cada consentimiento granular con versión, fecha/hora y referencia de respaldo (consentimiento digital o físico firmado) en `consentimientos_participacion`.
  4. El sistema entrega al participante su código seudonimizado y los datos del canal para ejercer derechos ARCO+P o revocar consentimiento en el futuro.
- **Flujos alternativos:**
  - **FA1 – Participante acepta landmarks pero rechaza imágenes:** El sistema registra el perfil habilitando únicamente captura de landmarks numéricos.
- **Flujos de excepción:**
  - **FE1 – Persona menor de 18 años:** El sistema bloquea el registro para el piloto académico e informa el criterio de exclusión.
  - **FE2 – Rechazo de consentimiento obligatorio:** No se crea perfil ni se habilita captura.
- **Postcondiciones:** `PAR01` habilitado con código seudonimizado y consentimientos granulares trazables.
- **Reglas de negocio relacionadas:** `RN05`, `RN06`, `RN07`, `RN08`.
- **Requisitos funcionales relacionados:** `RF03`, `RF22`.
- **Criterios de aceptación verificables:** 1) Casillas nunca premarcadas; 2) Bloqueo estricto a menores de 18 años; 3) El código generado no deriva del nombre ni cédula del participante.

---

### CU23 – Gestionar historial voluntario de mensajes *(Caso incorporado)*
- **Identificador:** `CU23`
- **Nombre:** Gestionar historial voluntario de mensajes
- **Actor principal:** `USU01`, `APR01`
- **Actores secundarios:** IndexedDB (Dexie.js) / Supabase (opcional para `APR01`)
- **Descripción:** Permite guardar explícitamente mensajes construidos de uso frecuente, reutilizarlos para visualización o voz (TTS) y eliminarlos cuando el usuario lo desee.
- **Objetivo:** Agilizar comunicaciones repetitivas respetando estrictamente la privacidad *opt-in*.
- **Precondiciones:** El usuario ha compuesto un mensaje (`CU05`) o accede a la sección de mensajes guardados.
- **Disparador:** El usuario pulsa "Guardar mensaje" o abre "Mensajes guardados".
- **Flujo principal:**
  1. Con un mensaje no vacío, el usuario pulsa "Guardar mensaje".
  2. El sistema almacena el texto y fecha en IndexedDB (para `USU01` y `APR01`) y, solo si `APR01` habilitó sincronización, lo respalda en `historial_mensajes`.
  3. Al abrir "Mensajes guardados", el usuario puede cargar un mensaje al constructor, reproducirlo directamente con TTS (`CU06`) o eliminarlo individualmente.
  4. El usuario puede pulsar "Borrar todo el historial" con confirmación.
- **Flujos alternativos:**
  - **FA1 – Uso sin historial:** Si el usuario nunca pulsa "Guardar mensaje", no se almacena ningún mensaje al cerrar la aplicación.
- **Flujos de excepción:**
  - **FE1 – Cuota local llena:** El sistema avisa y sugiere eliminar entradas antiguas.
- **Postcondiciones:** Historial actualizado exclusivamente bajo control voluntario del usuario.
- **Reglas de negocio relacionadas:** `RN04`, `RN22`.
- **Requisitos funcionales relacionados:** `RF15`.
- **Criterios de aceptación verificables:** 1) Por defecto el historial está vacío y no registra mensajes automáticamente; 2) Borrar historial elimina definitivamente los registros locales y remotos del usuario.

---

### CU24 – Gestionar versiones del dataset y auditoría administrativa *(Caso incorporado)*
- **Identificador:** `CU24`
- **Nombre:** Gestionar versiones del dataset y consultar auditoría administrativa
- **Actor principal:** `ADM01`
- **Actores secundarios:** Ninguno
- **Descripción:** Permite crear versiones congeladas del dataset híbrido con particionamiento verificado por participante y consultar la bitácora inmutable de acciones administrativas.
- **Objetivo:** Asegurar reproducibilidad científica del entrenamiento y rendición de cuentas operativa.
- **Precondiciones:** Usuario autenticado como `ADM01`; existen muestras aprobadas por `ESP01` (`CU15`).
- **Disparador:** `ADM01` accede a "Versiones de dataset" o "Auditoría administrativa".
- **Flujo principal:**
  1. `ADM01` inicia la creación de una nueva versión del dataset (`MAJOR.MINOR.PATCH`), especificando descripción, fuentes públicas incluidas (con licencia) y criterios de partición por participante (`train`/`val`/`test`).
  2. El sistema verifica automáticamente que el 100% de muestras candidatas estén `aprobadas`, tengan consentimiento/licencia vigente y no exista superposición de participantes (`PAR01`) entre particiones.
  3. El sistema congela la instantánea en `versiones_dataset` y `dataset_muestras`, calcula el checksum SHA-256 del paquete de metadatos y registra la acción en `auditoria_administrativa`.
  4. En la pestaña de Auditoría, `ADM01` filtra eventos por fecha, actor o tipo de acción y puede exportar el reporte.
- **Flujos alternativos:**
  - **FA1 – Exportación de manifiesto para entrenamiento:** `ADM01` descarga el manifiesto seudonimizado de la versión congelada para el pipeline de Python.
- **Flujos de excepción:**
  - **FE1 – Detección de fuga de participantes o muestras sin aprobar:** El sistema aborta el congelamiento indicando exactamente los identificadores en conflicto.
- **Postcondiciones:** Versión inmutable del dataset registrada y auditable; eventos administrativos consultables.
- **Reglas de negocio relacionadas:** `RN07`, `RN09`, `RN16`.
- **Requisitos funcionales relacionados:** `RF26`, `RF29`.
- **Criterios de aceptación verificables:** 1) Bloqueo automático si un mismo `PAR01` aparece en `train` y `test`; 2) Imposible editar o eliminar registros en `auditoria_administrativa`.
