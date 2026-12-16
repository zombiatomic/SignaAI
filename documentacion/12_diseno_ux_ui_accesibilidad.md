# 12. Diseño UX/UI e Identidad Visual Accesible

**Proyecto:** Signa AI  
**Eslogan:** *Conectando personas, eliminando barreras.*  
**Fase:** Fase 0 – Análisis inicial e Ingeniería de Requisitos  
**Estándar objetivo:** **WCAG 2.2 Nivel AA**. *(En esta fase solo se diseña conceptualmente; no se implementan componentes ni hojas de estilo).*

---

## 1. Identidad Visual y Sistema de Diseño Conceptual

### 1.1 Personalidad de Marca
- **Tono visual:** Moderno, profesional, inclusivo, sereno y minimalista. Prioriza la claridad del video en vivo y la legibilidad inmediata del texto reconocido sobre decoraciones superfluas.
- **Voz y tono textual:** Español claro de Ecuador, respetuoso con la comunidad sorda, directo, libre de jerga técnica y honesto sobre los límites del sistema (declaración visible de que no sustituye a intérpretes profesionales de LSEC).

### 1.2 Paleta de Colores Propuesta (Con Contraste WCAG 2.2 AA Verificado)
Los tonos definitivos de texto y superficies se eligen asegurando relación de contraste **≥ 4.5:1** en texto normal y **≥ 3:1** en texto grande e íconos/bordes de controles:

| Rol cromático | Color base propuesto | Uso principal | Regla de accesibilidad |
|---|---|---|---|
| **Primario (Violeta)** | `#5B21B6` (Violeta profundo) / hover `#4C1D95` | Acciones primarias ("Activar cámara", "Agregar al mensaje"), marca y estado activo. | Sobre blanco `#FFFFFF` supera 8:1 de contraste. |
| **Secundario (Azul)** | `#1D4ED8` (Azul institucional) / acento suave `#DBEAFE` | Acciones secundarias ("Escuchar voz", enlaces, navegación educativa, chips informativos). | Sobre blanco `#FFFFFF` supera 6.5:1 de contraste. |
| **Neutros y Superficies** | Fondo `#FFFFFF` y `#F8FAFC`; bordes `#CBD5E1`; texto principal `#0F172A`; texto secundario `#475569` | Lectura prolongada sin fatiga visual, tarjetas y paneles limpios. | Texto principal `#0F172A` sobre `#FFFFFF` > 15:1; secundario `#475569` > 7:1. |
| **Estado Satisfactorio (Verde)** | Texto/ícono `#15803D`, fondo suave `#DCFCE7`, borde `#16A34A` | Seña reconocida con confianza alta, acierto en práctica, "Listo sin conexión". | Siempre acompañado de ícono `CheckCircle` y etiqueta textual. |
| **Advertencia (Ámbar)** | Texto/ícono `#92400E`, fondo suave `#FEF3C7`, borde `#D97706` | Confianza media/incierta, iluminación baja, modo offline, aviso sin voz española local. | Siempre acompañado de ícono `AlertTriangle` y texto explicativo. |
| **Error / Alerta Crítica (Rojo)** | Texto/ícono `#B91C1C`, fondo suave `#FEE2E2`, borde `#DC2626` | Permiso de cámara denegado, error de hardware, muestra rechazada, fallo de autenticación. | Siempre acompañado de ícono `AlertCircle` y acción sugerida. |

### 1.3 Tipografía y Espaciado
- **Tipografía:** Sans-serif humanista de alta legibilidad para pantallas (ej. `Inter` o pila del sistema con respaldo seguro sin depender de red offline), tamaño base mínimo **16 px**, interlineado **1.5**, longitud de línea controlada (≤ 75 caracteres) y soporte completo de ampliación de texto hasta **200%** sin pérdida de contenido ni desplazamiento horizontal.
- **Objetivos interactivos:** Mínimo **44×44 CSS px** en controles táctiles (superando el mínimo WCAG 2.2 AA de 24×24 px) con separación suficiente para evitar toques accidentales.

---

## 2. Principios Obligatorios de Accesibilidad (WCAG 2.2 Nivel AA)

1. **Independencia del sonido (`RN22`):** Dado que Signa AI está diseñado para incluir activamente a personas sordas, **ninguna notificación, confirmación, error ni estado de reproducción TTS dependerá exclusivamente de señales auditivas**. Toda reproducción de voz mostrará una onda/insignia animada respetuosa con `prefers-reduced-motion` y etiqueta textual ("Reproduciendo mensaje...").
2. **Independencia del color (`RN22`):** Nunca se diferenciarán estados solo por verde/ámbar/rojo; se combinarán color + ícono semántico (`Lucide Icons`) + texto explícito + patrón o borde diferenciador.
3. **Navegación completa por teclado (`RNF11`):**
   - Enlace "Saltar al contenido principal" (*skip link*) al inicio de cada página.
   - Anillo de foco visible de alto contraste (`outline` de ≥ 2 px con desplazamiento) en todos los elementos interactivos.
   - Modales (como el aviso de privacidad) con *focus trap*, cierre mediante `Escape` (cuando proceda) y retorno del foco al elemento disparador.
   - Atajos opcionales documentados para confirmar seña al mensaje (ej. `Enter` / `Espacio` cuando el foco esté en el botón de confirmación).
4. **Semántica y lectores de pantalla:** Estructura jerárquica estricta de encabezados (`h1` → `h2` → `h3`), regiones `<main>`, `<nav>`, `<header>`, `<footer>`, etiquetas `<label>` vinculadas y regiones vivas (`aria-live="polite"` para señas reconocidas y estado de cámara; `aria-live="assertive"` solo para errores críticos).
5. **Preferencias del usuario:** Respeto a `prefers-reduced-motion` y control en Configuración para ajustar tamaño de texto del mensaje o activar "Pantalla grande de lectura" (para mostrar el mensaje construido directamente a una persona oyente a distancia).
6. **Gestión accesible de permisos, control manual y corrección de errores *(refuerzo de auditoría)*:**
   - **Permisos de cámara:** Explicación previa clara en pantalla antes de disparar el diálogo nativo del navegador, y ante permiso denegado, bloque de alerta accesible (`role="alert"`) con pasos concretos por navegador y botón "Reintentar acceso".
   - **Indicador permanente de cámara activa:** Insignia fija de alto contraste con punto/ícono visual y texto explícito ("Cámara activa – Procesamiento local") visible durante toda la sesión de video.
   - **Control manual total del reconocimiento:** Controles independientes y accesibles por teclado para **Activar/Desactivar cámara**, **Pausar/Reanudar reconocimiento** y **Descartar detección actual**.
   - **Corrección ágil de predicciones incorrectas:** Dado que ninguna seña se añade automáticamente (`RN12`), si el modelo predice erróneamente el usuario puede pulsar **"Descartar / Reintentar"** antes de insertar, o bien corregir fácilmente después mediante **"Deshacer última seña"**, edición directa del texto por teclado o reemplazo rápido.

---

## 3. Diseño Conceptual de las 15 Pantallas del Sistema

### 3.1 Página de inicio (`/`)
- **Objetivo:** Presentar claramente Signa AI, su alcance real y permitir acceso inmediato sin registro.
- **Componentes clave:** Barra de navegación limpia (Inicio, Reconocer, Biblioteca, Aprender, Iniciar sesión/Cuenta), hero minimalista con eslogan (*Conectando personas, eliminando barreras*), botón primario directo **"Comenzar a reconocer (sin registro)"**, botón secundario **"Explorar biblioteca LSEC"**, tarjeta informativa de 3 pasos (Privacidad local → Cámara voluntaria → Texto y voz), insignia de estado offline/instalable y **aviso transparente de alcance** (señas estáticas de LSEC; no sustituye a intérpretes profesionales).

### 3.2 Modal de privacidad (Superpuesto en `CU01`)
- **Objetivo:** Informar claramente antes de habilitar la cámara sin activarla automáticamente.
- **Componentes clave:** Título claro ("Tu privacidad en Signa AI"), 4 puntos visuales con íconos: (1) Procesamiento local en tu dispositivo, (2) No guardamos fotos, videos ni gestos del uso diario, (3) Tú decides cuándo encender o apagar la cámara, (4) No sustituye a intérpretes de LSEC. Enlace a política detallada. Botones diferenciados: **"Entiendo y acepto"** (primario) y **"Ahora no (ir a Biblioteca)"** (secundario).

### 3.3 Reconocimiento en tiempo real (`/reconocer`)
- **Objetivo:** Núcleo comunicativo optimizado para escritorio (dos columnas: video a la izquierda, resultado y constructor a la derecha) y móvil (video compacto arriba, tarjeta de seña y constructor abajo sin ocultar controles).
- **Componentes clave:**
  - Barra superior de estado: insignia de cámara (`Apagada` / `Activa – Local`), insignia de conectividad (`En línea` / `Sin conexión`), interruptor "Mostrar puntos de mano" y selector de cámara (frontal/trasera).
  - Área de cámara + canvas superpuesto con guía sutil de encuadre y mensajes contextuales de calidad (iluminación baja, sin manos, estabilizando).
  - Botón grande y accesible **"Activar cámara"** / **"Desactivar cámara"** y pausa temporal.
  - **Tarjeta de resultado actual:** Etiqueta de seña en tipografía grande, indicador visual de confianza (barra + % + nivel Alta/Media + nota "Orientativo"), o estado ámbar claro **"Seña no reconocida / Resultado incierto"** cuando está fuera de vocabulario.
  - Botones de acción manual clara: **"Agregar al mensaje"** (primario, habilitado solo en detección estable válida) y **"Descartar / No es esta seña"** (secundario, limpia la detección actual para reintentar sin fricción).

### 3.4 Constructor de mensajes (Integrado en `/reconocer` y vista enfocada)
- **Objetivo:** Componer, editar y emitir mensajes con control total del usuario.
- **Componentes clave:** Campo de texto editable de alto contraste (con tokens insertados), botones accesibles: **Espacio**, **Deshacer última**, **Limpiar**, **Escuchar en voz alta (TTS)** (con indicador visual de reproducción y selector rápido de voz/velocidad), **Mostrar en pantalla grande** (modal de texto gigante para mostrar al interlocutor sin depender de audio), **Copiar**, **Compartir** y **Guardar en historial (voluntario)**.

### 3.5 Biblioteca de señas (`/biblioteca`)
- **Objetivo:** Consulta educativa pública y offline de señas LSEC validadas.
- **Componentes clave:** Buscador con limpieza rápida, filtros por categoría en *chips* accesibles, cuadrícula responsiva de tarjetas (ilustración/foto validada con `alt`, nombre en español, categoría, insignia "1 mano / 2 manos" e insignia "Reconocible por IA"). Al abrir una ficha: descripción detallada de postura, consejos de articulación, referencia LSEC y botón "Practicar o probar esta seña".

### 3.6 Modo aprendizaje (`/aprender`)
- **Objetivo:** Práctica guiada para `APR01` con retroalimentación inmediata.
- **Componentes clave:** Selector de categoría/bloque, barra de avance ("Ejercicio 3 de 10"), tarjeta con seña objetivo, botón desplegable **"Ver pista visual"**, visor compacto de cámara con evaluación en vivo, retroalimentación visual constructiva (verde acierto / ámbar "Intenta ajustar postura") y pantalla final de resumen de sesión. *(Si `USU01` entra aquí, muestra vista informativa clara invitando a crear cuenta gratuita de aprendiz).*

### 3.7 Registro (`/registro`)
- **Objetivo:** Creación sencilla y segura de cuenta `APR01`.
- **Componentes clave:** Campos: nombre visible/alias, correo electrónico, contraseña (con botón accesible mostrar/ocultar y lista clara de requisitos), casilla **no premarcada** de aceptación de privacidad/términos de cuenta, botón "Crear cuenta de aprendiz" y nota aclarando que el reconocimiento básico no requiere registro.

### 3.8 Inicio de sesión (`/iniciar-sesion`)
- **Objetivo:** Autenticación limpia para `APR01`, `ESP01` y `ADM01`.
- **Componentes clave:** Correo, contraseña con visibilidad conmutable, enlace "¿Olvidaste tu contraseña?", mensajes de error claros y genéricos en región accesible, y enlace a registro o regreso al uso sin cuenta.

### 3.9 Panel del aprendiz (`/panel/aprendiz`)
- **Objetivo:** Resumen motivador y accesible del progreso personal de `APR01`.
- **Componentes clave:** Tarjetas resumen (señas practicadas / total del catálogo, porcentaje promedio de aciertos, última sesión), lista de señas sugeridas para repasar con botón directo a práctica, acceso a "Mensajes guardados" y acceso directo a "Configuración y privacidad".

### 3.10 Panel del especialista (`/panel/especialista`)
- **Objetivo:** Centro de trabajo para `ESP01` con enfoque en rigor lingüístico y eficiencia.
- **Componentes clave:** Indicadores de trabajo pendiente (muestras en cola de validación, sesiones recientes, señas en borrador), accesos rápidos a: **Registrar participante `PAR01` (Consentimiento)**, **Capturar muestras**, **Validar muestras**, **Gestionar biblioteca LSEC** y **Ver confusiones del modelo por seña**.

### 3.11 Captura y validación de muestras (`/especialista/captura` y `/especialista/validacion`)
- **Objetivo:** Dos vistas especializadas (o pestañas claramente separadas) para `CU14` y `CU15`.
- **Componentes clave en Captura:** Verificación visual obligatoria del estado de consentimientos activos de `PART-XXXX` (mostrando explícitamente si "Imagen privada" está autorizada o bloqueada), selector de metadatos de sesión (iluminación, distancia, dispositivo), selector de seña LSEC, vista previa de cámara + esqueleto de landmarks + indicador de calidad en vivo, contador por clase/participante y botón de captura/descarte rápido.
- **Componentes clave en Validación:** Cola filtrable por clase/origen, visor dual (esqueleto 2D/3D de landmarks + imagen privada temporal si existe), ficha de metadatos y botones claros de dictamen: **Aprobar**, **Reetiquetar**, **Segunda revisión** y **Rechazar** (con selector obligatorio de motivo).

### 3.12 Panel administrativo (`/panel/admin`)
- **Objetivo:** Gobernanza segura del sistema para `ADM01`.
- **Componentes clave:** Resumen operativo (versión de modelo activa, versión de dataset congelada, total de usuarios por rol, solicitudes ARCO+P pendientes), tabla de gestión de usuarios/roles con diálogo de confirmación y motivo obligatorio, gestión de versiones de dataset (`CU24`), bandeja de solicitudes de derechos de datos (`CU20`) y visor filtrable de auditoría administrativa.

### 3.13 Gestión de modelos (`/admin/modelos`)
- **Objetivo:** Ciclo de vida controlado e íntegro de modelos ONNX (`CU17`).
- **Componentes clave:** Tarjeta destacada del **Modelo Activo en Producción** (versión, algoritmo, dataset origen, tamaño, hash SHA-256 truncado con copia, umbrales $\tau_{conf}$ / $\tau_{margen}$), formulario de registro de nuevo modelo candidato, tabla histórica de versiones con acciones seguras **"Promover a activo"** y **"Revertir (Rollback)"** mediante modal de doble confirmación.

### 3.14 Métricas experimentales (`/admin/metricas`)
- **Objetivo:** Visualización científica honesta de resultados reales (`CU18`).
- **Componentes clave:** Selector de versión/experimento y modo "Comparar 2 modelos" (p. ej. RF vs SVM vs MLP), tarjetas de KPIs globales (Accuracy, Precision/Recall/F1 macro, FAR OOD, FRR, Latencia, Tamaño), matriz de confusión con escala de color accesible + valores numéricos explícitos en cada celda, tabla detallada por clase y exportación CSV/JSON. Si no hay modelos entrenados, muestra estado vacío honesto.

### 3.15 Configuración y privacidad (`/configuracion`)
- **Objetivo:** Control transparente de preferencias, accesibilidad, datos locales y derechos LOPDP (`CU01`, `CU20`, `CU23`).
- **Componentes clave:**
  - *Preferencias de reconocimiento y voz:* Mostrar landmarks por defecto, selector de voz española disponible, velocidad de lectura, tamaño de fuente del constructor.
  - *Estado offline y caché:* Espacio ocupado, estado de recursos cacheados (MediaPipe + modelo ONNX), botón "Actualizar recursos ahora" y "Borrar caché local".
  - *Privacidad y datos personales:* Releer aviso de privacidad, gestionar historial voluntario de mensajes, y (para autenticados) sección **Mis datos personales (LOPDP)**: editar perfil, descargar copia JSON (portabilidad), gestionar/revocar consentimientos y solicitar eliminación de cuenta.

---

## 4. Diseño Responsivo y Consideraciones Móviles

| Rango de pantalla | Disposición principal en `/reconocer` | Consideraciones clave |
|---|---|---|
| **Móvil (`360 px – 767 px`)** | Una sola columna vertical: barra compacta → cámara (proporción controlada para no desplazar todo fuera de vista) → tarjeta de seña + botón "Agregar" → constructor de mensajes colapsable/expandible. | Botones principales alcanzables con el pulgar (≥ 44 px); selector rápido de cámara frontal/trasera; soporte para orientación horizontal. |
| **Tableta (`768 px – 1023 px`)** | Dos columnas equilibradas o vista superior de cámara con controles laterales. | Aprovecha espacio para mostrar simultáneamente cámara, confianza y constructor completo. |
| **Escritorio (`≥ 1024 px`)** | Dos columnas (~55% cámara y guía visual / ~45% resultado, confianza y constructor de mensajes). | Navegación superior limpia, atajos de teclado visibles y visualización cómoda de métricas/tablas en paneles de especialista y admin. |
