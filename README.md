<p align="center">
  <img src="public/favicon.svg" alt="Logotipo de Signa AI" width="72" height="72" />
</p>

<h1 align="center">Signa AI</h1>

<p align="center">
  <strong>Conectando personas, eliminando barreras.</strong><br />
  <em>Desarrollo de una aplicación inteligente para el reconocimiento de señas estáticas de la Lengua de Señas Ecuatoriana (LSEC) mediante visión artificial y aprendizaje automático.</em>
</p>

<p align="center">
  <strong>Estado:</strong> Prototipo académico funcional experimental (entrega universitaria) · Procesamiento visual local en navegador
</p>

---

## 1. Descripción

**Signa AI** es una aplicación web académica y experimental orientada al reconocimiento local de **configuraciones manuales estáticas aisladas** de la **Lengua de Señas Ecuatoriana (LSEC)** a través de una cámara convencional, su transformación en mensajes de texto editables y su reproducción mediante síntesis de voz.

Su propósito es demostrar, dentro de un marco universitario reproducible y centrado en privacidad y accesibilidad, una arquitectura completa que integra visión artificial local (`MediaPipe HandLandmarker`), normalización geométrica determinista (`signa_lsec_features_v2`, `132 float32`), clasificación experimental basada en reglas geométricas, composición manual de texto y salida audible mediante la Web Speech API.

---

## 2. Problema Identificado

Las personas sordas usuarias de la **Lengua de Señas Ecuatoriana (LSEC)** enfrentan barreras cotidianas de comunicación al interactuar con personas oyentes que desconocen esta lengua en entornos educativos, institucionales, comerciales y sociales.

> **Alcance honesto:** Este prototipo académico explora un apoyo tecnológico acotado para configuraciones manuales estáticas aisladas; **no resuelve integralmente** dichas barreras comunicativas, **no realiza traducción continua completa de LSEC** ni **sustituye a intérpretes profesionales**.

---

## 3. Público Objetivo

- **Personas sordas usuarias de LSEC** como público potencial principal.
- **Familiares y personas oyentes** que interactúan con personas sordas.
- **Estudiantes y docentes** en contextos educativos inclusivos.
- **Comunidad educativa e investigadora** interesada en accesibilidad digital y visión artificial.

> **Constancia metodológica:** Todavía **no existe una evaluación de utilidad ni pruebas de usabilidad con el público objetivo**; dicha validación forma parte del trabajo futuro.

---

## 4. Propuesta de Valor

Ofrecer un flujo accesible y sin hardware especializado (sin guantes ni sensores de profundidad) que permita, desde un navegador web moderno:

1. Detectar localmente una mano con una cámara convencional.
2. Extraer 21 puntos anatómicos normalizados (`132` características `float32`).
3. Reconocer de forma experimental un subconjunto inicial de configuraciones manuales estáticas (`A, E, I, O, U, L`) con estabilización temporal y rechazo de gestos desconocidos o ambiguos.
4. Confirmar manualmente cada letra para construir mensajes editables y reproducirlos por voz o mostrarlos en «Pantalla grande».

---

## 5. Funcionalidades

### 5.1 Implementadas y comprobadas en el prototipo demostrativo

- Interfaz web responsiva (`360 px` a `1440 px`) diseñada con objetivo de accesibilidad WCAG 2.2 Nivel AA (`SkipLink`, navegación por teclado, gestión de foco, regiones `aria-live`, soporte `prefers-reduced-motion`).
- Modo claro y modo oscuro persistente por preferencia local.
- Aviso de privacidad preliminar previo al área de reconocimiento y activación estrictamente voluntaria de cámara (`audio: false`).
- Detección local de manos en tiempo real mediante `MediaPipe HandLandmarker` (activos WASM y `.task` locales, respaldo automático GPU → CPU).
- Visualización de 21 landmarks y conexiones sobre HTML5 Canvas con métricas reales de FPS y latencia.
- Extracción y normalización geométrica determinista bajo el contrato versionado **`signa_lsec_features_v2`** (`132 float32`), con estabilizador visual y contadores agregados en memoria.
- **Confirmación manual** (`Confirmar letra` y `Descartar`) sin inserciones automáticas por fotograma.
- **Construcción y edición de mensajes:** agregar letras confirmadas, agregar espacio, borrar último carácter, edición manual libre, copia al portapapeles, limpieza y visualización en **«Pantalla grande»**.
- **Síntesis de voz** mediante Web Speech API (`speechSynthesis`) con botones de reproducción/detención, prioridad de voces locales en español y manejo degradado en navegadores sin voces o incompatibles.
- Infraestructura backend complementaria en Supabase/PostgreSQL (21 tablas, 8 migraciones SQL, 57 políticas RLS y 4 buckets privados validados en entorno de desarrollo) con degradación elegante sin requerir credenciales para el uso demostrativo local.

### 5.2 Experimentales _(pendientes de validación lingüística por especialista `ESP01`)_

- Clasificador geométrico por reglas deterministas sobre las `132` características para **6 configuraciones manuales estáticas de una mano (`A, E, I, O, U, L`)**.
- Estabilización temporal (`500 ms` y mínimo `4` fotogramas consistentes) y rechazo explícito de gestos desconocidos (`unknown`), configuraciones ambiguas (`ambiguous`), dos manos y entradas inválidas.
- Ayuda contextual desplegable con recomendaciones de captura.

### 5.3 Futuras _(pospuestas — Compuerta Temprana 3.1 bloqueada)_

- Validación lingüística firmada por especialista en LSEC (`ESP01`) y cierre jurídico/institucional LOPDP.
- Recopilación autorizada del dataset propio `Signa AI LSEC Dataset v1` (`signa_lsec_dataset_v1`) con partición estricta por participante.
- Entrenamiento supervisado reproducible, calibración de probabilidades y exportación a **ONNX** para inferencia ML local en navegador (`onnxruntime-web`).
- Biblioteca pública con fichas LSEC validadas por `ESP01`, ampliación de vocabulario, flujos completos de autenticación y evaluación de usabilidad con usuarios reales.

---

## 6. Tecnologías y Versiones Verificadas

### Stack activo implementado (verificado con `npm ls --depth=0` y entorno local)

| Categoría                          | Tecnología                                                                                                        | Versión verificada                                              |
| :--------------------------------- | :---------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------- |
| **Interfaz y lenguaje**            | React · React DOM · TypeScript                                                                                    | `19.3.1` · `19.3.1` · `5.7.3`                                   |
| **Empaquetado y estilos**          | Vite · Tailwind CSS (`@tailwindcss/vite`) · React Router · Lucide React                                           | `6.4.6` · `4.3.5` · `7.18.7` · `0.475.0`                        |
| **Visión artificial local**        | MediaPipe Tasks Vision (`@mediapipe/tasks-vision`, `HandLandmarker` WASM + `.task` locales)                       | `1.4.0`                                                         |
| **Síntesis de voz**                | Web Speech API (`window.speechSynthesis`, nativa del navegador)                                                   | API estándar del navegador                                      |
| **Backend complementario**         | `@supabase/supabase-js` · PostgreSQL (entorno de desarrollo `signa-ai-dev`)                                       | `2.120.1` · PostgreSQL `17`                                     |
| **Calidad y pruebas**              | Vitest · React Testing Library · Playwright · `@axe-core/playwright` · ESLint · Prettier                          | `4.1.12` · `16.3.3` · `1.66.0` · `4.14.1` · `9.39.5` · `3.10.3` |
| **Entorno y control de versiones** | Node.js · npm · Git                                                                                               | `v26.13.0` · `11.20.0` · Git                                    |
| **Desarrollo asistido por IA**     | **Google Antigravity** _(asistencia documentada en [documentacion/bitacora_ia.md](documentacion/bitacora_ia.md))_ | Herramienta de desarrollo asistido                              |

### Tecnologías previstas únicamente para la etapa futura de entrenamiento _(aún no implementadas)_

- **Python**, **NumPy**, **Pandas**, **scikit-learn**, **`skl2onnx`** y **`onnxruntime-web`** (Fase 4–5 científica, bloqueadas hasta la aprobación formal de la Compuerta Temprana 3.1).

---

## 7. Arquitectura del Prototipo

El núcleo de reconocimiento visual, composición y voz opera localmente en el navegador. **Supabase** es una infraestructura backend complementaria (esquema PostgreSQL, RLS y Storage privado para futuras fases de investigación y catálogo) y **no es requisito** para ejecutar el prototipo demostrativo local.

```mermaid
flowchart LR
    CAM["Cámara web local<br/>(getUserMedia, solo video)"] --> MP["MediaPipe HandLandmarker<br/>(WASM + .task locales)"]
    MP --> LM["21 Landmarks 3D<br/>por mano"]
    LM --> FE["Extracción determinista<br/>(signa_lsec_features_v2 · 132 float32)"]
    FE --> GC["Clasificador geométrico<br/>experimental (A, E, I, O, U, L)<br/>+ rechazo desconocido/ambiguo"]
    GC --> ST["Estabilización temporal<br/>(500 ms · >= 4 fotogramas)"]
    ST --> CF["Confirmación manual<br/>(Confirmar letra / Descartar)"]
    CF --> TX["Constructor de texto<br/>(edición, espacio, borrado, copia, Pantalla grande)"]
    TX --> TTS["Síntesis de voz<br/>(Web Speech API)"]

    SB["Supabase / PostgreSQL + RLS<br/>(Infraestructura complementaria opcional;<br/>no requerida para reconocimiento local)"] -. "Opcional / Fases futuras" .-> TX
```

---

## 8. Evidencias Visuales de la Interfaz

Capturas reales de la aplicación ejecutándose localmente (interfaz sin rostros ni datos personales; **no** representan resultados simulados de reconocimiento de manos):

|                                          Inicio (escritorio · modo claro)                                          |                                         Inicio (móvil `390×844`)                                         |
| :----------------------------------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------------------------: |
| ![Página de inicio de Signa AI en escritorio](documentacion/evidencias/entrega_academica/01_inicio_escritorio.png) | ![Página de inicio de Signa AI en móvil](documentacion/evidencias/entrega_academica/02_inicio_movil.png) |

|                                    Reconocimiento (modo claro · cámara inactiva)                                    |                                    Reconocimiento (modo oscuro · cámara inactiva)                                     |
| :-----------------------------------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------------------------------: |
| ![Pantalla de reconocimiento en modo claro](documentacion/evidencias/entrega_academica/03_reconocimiento_claro.png) | ![Pantalla de reconocimiento en modo oscuro](documentacion/evidencias/entrega_academica/04_reconocimiento_oscuro.png) |

|                                   Constructor de mensajes y controles de síntesis de voz                                   |
| :------------------------------------------------------------------------------------------------------------------------: |
| ![Constructor de mensajes y voz de Signa AI](documentacion/evidencias/entrega_academica/05_constructor_mensajes_y_voz.png) |

> _Nota de privacidad:_ Las capturas con manos reales frente a la cámara no se incluyeron automáticamente para evitar exponer rostros o entornos personales; si el propietario desea incorporar posteriormente capturas reales recortadas sin información personal, puede añadirlas en `documentacion/evidencias/entrega_academica/`.

---

## 9. Instalación y Ejecución Local

### 9.1 Requisitos previos

- **Node.js** `>= 20` (verificado en `v26.13.0`) y **npm** (verificado en `11.20.0`).
- Navegador moderno con soporte para `MediaDevices.getUserMedia`, WebAssembly y Web Speech API (recomendado: **Google Chrome** o **Microsoft Edge** actualizados; Firefox/Safari compatibles con variación en voces del sistema).
- Cámara web funcional y acceso desde **`http://localhost:5173`** (o **HTTPS** en otros equipos, requisito de seguridad de los navegadores para conceder permiso de cámara).

### 9.2 Ejecución inmediata _(sin configurar Supabase)_

El prototipo funciona completamente de forma local **sin crear `.env.local` ni configurar credenciales de Supabase**:

```bash
# 1. Clonar el repositorio
git clone https://github.com/zombiatomic/SignaAI.git
cd SignaAI

# 2. Instalar dependencias exactas reproducibles
npm ci

# 3. Iniciar el servidor de desarrollo local
npm run dev
```

Luego abrir **`http://localhost:5173/reconocimiento`** en el navegador, leer y confirmar el aviso de privacidad preliminar y pulsar **«Activar cámara»** concediendo el permiso de video.

> **Activos locales de MediaPipe:** Los archivos WASM y el modelo `public/mediapipe/models/hand_landmarker.task` (Google MediaPipe, licencia `Apache-2.0`, `7,46 MiB`) se incluyen en el repositorio para permitir ejecución local reproducible sin descargas desde CDN externos.

### 9.3 Configuración opcional de variables de entorno (solo si se desea conectar Supabase)

Copiar [`.env.example`](.env.example) como `.env.local` y completar únicamente la URL pública y la clave `publishable` (o `anon`) de un proyecto Supabase de desarrollo. **Nunca** utilizar claves `service_role` ni credenciales privadas en el frontend ni subir `.env.local` a Git.

### 9.4 Compilación y batería de pruebas

```bash
npm run typecheck     # Verificación estricta de TypeScript (tsc -b --noEmit)
npm run lint          # ESLint + eslint-plugin-jsx-a11y
npm run format:check  # Verificación de formato Prettier
npm run test          # Pruebas unitarias e integración (Vitest)
npm run build         # Compilación de producción (dist/)
npm run test:e2e      # Pruebas E2E responsive + cámara simulada + axe-core (Playwright)
```

_(Si se ejecuta `npm run test:e2e` por primera vez en una máquina limpia, instalar antes el binario de pruebas de Chromium con `npx playwright install chromium`.)_

### 9.5 Uso móvil e instalación como PWA (Android e iOS)

Signa AI cuenta con soporte de Aplicación Web Progresiva instalable (`manifest.webmanifest`, iconos PNG `192×192`, `512×512`, `maskable` y `apple-touch-icon` `180×180`, modo `standalone` y Service Worker versionado en `public/sw.js` que **no** almacena imágenes, fotogramas, landmarks ni credenciales).

- **Acceso desde el navegador móvil:** abrir la URL desplegada con **HTTPS** (requisito de seguridad del navegador para activar la cámara en móviles). Al pulsar **«Activar cámara»** tras aceptar el aviso de privacidad, se prioriza automáticamente la cámara frontal (`facingMode: { ideal: 'user' }`) con `audio: false`, y puede alternarse con la cámara trasera cuando el teléfono dispone de más de una.
- **Instalación en Android (Chrome / Edge):** al visitar la aplicación mediante HTTPS, pulsar el botón **«Instalar app»** en la barra superior (o en el menú del navegador: _«Instalar aplicación»_ / _«Añadir a pantalla de inicio»_).
- **Instalación en iPhone / iPad (Safari):** abrir el enlace en Safari, pulsar **«Instalar app»** para ver la guía rápida o tocar directamente **Compartir** → **«Añadir a pantalla de inicio»** → **«Añadir»**.
- **Nota honesta sobre modo sin conexión:** el Service Worker almacena únicamente el cascarón estático y activos de visión local en producción para acelerar recargas, pero **no** se declara funcionamiento offline completo universal ni persistencia de reconocimiento offline sin verificación en dispositivos físicos Android e iOS.

### 9.6 Despliegue web con HTTPS mediante Vercel

El repositorio incluye [`vercel.json`](vercel.json) preconfigurado para Vite (`npm run build` → `dist`), con soporte de navegación directa a cualquier ruta SPA (`/reconocimiento`, `/biblioteca`, `/acerca-de`, etc.) y cabeceras correctas para los archivos locales `.wasm`, `.task`, el manifiesto y el Service Worker:

1. Ingresar a Vercel con cuenta propia e importar el repositorio `zombiatomic/SignaAI` (rama `main`).
2. Confirmar que Vercel detecte **Framework Preset: Vite**, **Build Command: `npm run build`** y **Output Directory: `dist`**.
3. **No es obligatorio configurar variables de entorno de Supabase** para el despliegue del prototipo: si no se definen, Signa AI opera de forma íntegra y local sin errores. _(Si en el futuro se agrega Supabase de desarrollo, usar únicamente `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`, jamás claves `service_role`.)_
4. Iniciar el despliegue; Vercel generará automáticamente un dominio con **HTTPS** habilitado, listo para probar desde teléfonos Android e iOS.

---

## 10. Privacidad y Seguridad

- **Activación voluntaria de cámara:** Signa AI muestra un borrador de aviso de privacidad antes del reconocimiento y **nunca** solicita ni activa la cámara automáticamente.
- **Procesamiento visual local:** la detección de manos (`MediaPipe`), la extracción de las `132` características y el clasificador geométrico se ejecutan en memoria dentro del navegador.
- **Cero almacenamiento automático de imágenes/videos:** no se graban fotografías, videos, rostros ni vectores reales durante el uso normal.
- **Sin acceso al micrófono:** la solicitud de hardware es estrictamente `{ video: true, audio: false }`.
- **Mensajes transitorios:** el constructor de mensajes opera solo en memoria local sin guardar historial automático.
- **Transparencia sobre síntesis de voz:** se priorizan voces en español instaladas localmente en el dispositivo (`localService === true`), pero si el navegador selecciona una voz en línea del proveedor del navegador, la interfaz lo informa expresamente y ofrece **«Pantalla grande»** como alternativa visual sin audio.

---

## 11. Resultados Verificados

### 11.1 Pruebas automatizadas _(sintéticas y E2E simuladas)_

- **Pruebas unitarias e integración (Vitest `4.1.12`):** **`80/80` aprobadas** (`12/12` archivos), cubriendo extracción determinista `v2` (`132 float32`), estabilidad visual, reglas geométricas de `A, E, I, O, U, L` en ambas manos, diferenciación `A`/`E`, variaciones de `O`, rechazo de entradas inválidas/desconocidas/ambiguas, estabilización, composición de texto, mocks de `speechSynthesis`, manifiesto PWA, Service Worker, `vercel.json`, botón de instalación Android/iOS, prioridad de cámara frontal + liberación en `pagehide`, servicios Supabase y auditoría estática SQL. _(Las pruebas unitarias usan fixtures sintéticos; no miden precisión poblacional real)._
- **Pruebas E2E (Playwright Chromium + `@axe-core/playwright`):** **`9/9` aprobadas**, verificando diseño responsive (`360–1440 px`, incluidos anchos móviles `360, 390, 414 y 430 px`), activos PWA (manifiesto, iconos PNG, `sw.js`, WASM y `.task` con registro real del Service Worker), áreas táctiles mínimas de `44×44 px`, modal de privacidad, bloqueo de 8 rutas protegidas, ciclo de vida y liberación de cámara al abandonar `/reconocimiento` con dispositivo simulado de Chromium (`--use-fake-device-for-media-stream`) y **0 violaciones WCAG 2.0/2.1/2.2 A/AA** detectadas automáticamente. _(No sustituye la validación física en teléfonos reales Android e iOS con HTTPS)._
- **Seguridad y compilación:** `typecheck` 0 errores, `lint` 0 errores/warnings, `format:check` 100 %, `build` exitoso y `npm audit` / `npm audit --omit=dev` con **0 vulnerabilidades**.

### 11.2 Comprobación física real realizada por el propietario

- **Comprobación inicial (`61e984e`):** `6/6` clases experimentales reconocidas (`A, E, I, O, U, L`) y `6/6` funcionalidades comprobadas (cámara y landmarks, confirmación de letras, construcción de palabras, reproducción por voz, rechazo de gestos desconocidos y limpieza al detener cámara), con observaciones de estabilidad en `A`, `E` y `O`.
- **Comprobación final tras ajuste geométrico (`90ae484`):** **`6/6` comprobaciones finales aprobadas** (`A` correcta, `E` correcta, disminución de confusión `A ↔ E`, mayor estabilidad en `O`, `I`/`U`/`L` operativas y reproducción por voz correcta; sin observaciones adicionales).

> **Advertencia científica:** Estas comprobaciones físicas confirman el funcionamiento interactivo del prototipo demostrativo, pero **no constituyen una precisión estadística del 100 %** ni un benchmark evaluado sobre múltiples firmantes independientes.

---

## 12. Limitaciones Explícitas

1. **Reconocimiento experimental de 6 letras (`A, E, I, O, U, L`)** de una sola mano en espacio neutro.
2. **Clasificador basado en reglas geométricas:** la clasificación de letras utiliza reglas matemáticas explícitas sobre landmarks, no un modelo supervisado entrenado.
3. **MediaPipe utiliza inteligencia artificial preentrenada** únicamente para localizar los 21 puntos anatómicos de la mano (`HandLandmarker`).
4. **No existe todavía un modelo personalizado de aprendizaje automático entrenado con datos propios de LSEC** ni exportado a ONNX.
5. **Validación lingüística especializada (`ESP01`) pendiente** (Compuerta Temprana 3.1 bloqueada).
6. **No existe todavía un dataset propio recopilado** (`signa_lsec_dataset_v1` diseñado documentalmente sin muestras reales).
7. **No realiza traducción continua ni completa de LSEC** (ni captura expresiones faciales o movimiento corporal).
8. **No sustituye a intérpretes profesionales de LSEC.**
9. **No existe una evaluación estadística definitiva de precisión** ni auditoría manual formal de conformidad WCAG 2.2 AA con lectores de pantalla y usuarios reales.

---

## 13. Trabajo Futuro

1. Completar la **Compuerta Temprana 3.1** con dictamen lingüístico firmado por especialista LSEC (`ESP01`), revisión jurídica/institucional LOPDP y designación del Responsable del Tratamiento (paquete listo en [`documentacion/fase_3_dataset/`](documentacion/fase_3_dataset/)).
2. Recopilar el dataset propio autorizado **`Signa AI LSEC Dataset v1`** priorizando almacenamiento exclusivo de landmarks (`132 float32`) y partición estricta por participante.
3. Entrenar, calibrar y evaluar modelos reproducibles en Python (`RandomForest`, `SVC`, `MLP`) con rechazo OOD y exportación a **ONNX** para inferencia local mediante `onnxruntime-web`.
4. Ampliar progresivamente el vocabulario estático validado y la biblioteca educativa pública.
5. Realizar evaluación de usabilidad y accesibilidad con personas sordas usuarias de LSEC y personas oyentes.

---

## 14. Documentación del Proyecto, Autoría y Referencias

- **Mapa de documentación técnica y académica:** [`AGENTS.md`](AGENTS.md), [`documentacion/spec.md`](documentacion/spec.md), [`documentacion/plan.md`](documentacion/plan.md), [`documentacion/tasks.md`](documentacion/tasks.md), [`documentacion/bitacora_ia.md`](documentacion/bitacora_ia.md), [`documentacion/29_prototipo_funcional_demostrativo.md`](documentacion/29_prototipo_funcional_demostrativo.md), [`documentacion/30_cierre_prototipo_entrega_academica.md`](documentacion/30_cierre_prototipo_entrega_academica.md) y [`documentacion/31_adaptacion_pwa_movil_y_despliegue.md`](documentacion/31_adaptacion_pwa_movil_y_despliegue.md).
- **Autoría y licencia del proyecto:** Proyecto académico universitario **Signa AI**. _(Los datos formales de autoría institucional y la licencia definitiva del repositorio quedan bajo definición expresa del propietario del proyecto)._
- **Atribuciones de terceros:**
  - **MediaPipe Tasks Vision** (`@mediapipe/tasks-vision@1.4.0`, binarios WASM y `hand_landmarker.task` float16): Google LLC, licencia **Apache-2.0**.
  - Dependencias npm de código abierto (React, Vite, Tailwind CSS, React Router, Lucide, Supabase JS, Vitest, Playwright, axe-core) bajo sus respectivas licencias MIT / Apache-2.0 / MPL-2.0.
- **Referencias académicas y normativas verificables:**
  - CONADIS & FENASEC – _Diccionario Oficial / Digital de la Lengua de Señas Ecuatoriana «Gabriel Román»_: https://www.consejodiscapacidades.gob.ec · https://www.fenasec.ec
  - Rubio Proaño, A., Banet-Ponce, J., Calderón-Hinojosa, X., & Salamea Palacios, C. (2026). _AI-Ready Ecuadorian Sign Language Corpus_. Zenodo. https://doi.org/10.5281/zenodo.21627229
  - Osejo, V. et al. (2025). _Machine Learning Techniques for Sign Language Recognition_ (vocales LSEC). _Proceedings of LACCEI 2025_. https://doi.org/10.18687/LACCEI2025.1.1.629
  - _One-Reference Ecuadorian Sign Language Retrieval With MediaPipe Landmarks_ (2026). _IEEE Access_. https://doi.org/10.1109/ACCESS.2026.3739101
  - República del Ecuador – _Ley Orgánica de Protección de Datos Personales (LOPDP)_ (2021) y _Reglamento General_ (2023).
  - López González, M. – _De la idea a la app: Desarrollo móvil potenciado por inteligencia artificial_ (referencia metodológica SDD académica).
