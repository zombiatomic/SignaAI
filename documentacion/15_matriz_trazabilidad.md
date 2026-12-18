# 15. Matriz de Trazabilidad

**Proyecto:** Signa AI  
**Fase:** Fase 0 – Ingeniería de Requisitos  
**Objetivo:** Garantizar trazabilidad bidireccional y completa entre Actores, Requisitos Funcionales (`RF01`–`RF32`), Requisitos No Funcionales (`RNF01`–`RNF24`), Casos de Uso (`CU01`–`CU24`), Reglas de Negocio (`RN01`–`RN22`), Entregas del Plan Incremental y Casos de Prueba Verificables.

---

## 1. Matriz de Trazabilidad de Requisitos Funcionales (`RF01` – `RF32`)

| ID RF | Descripción breve | Actores | Casos de Uso | Reglas de Negocio | RNF Asociados | Entrega | ID Prueba | Tipo y criterio de prueba |
|---|---|---|---|---|---|---|---|---|
| **RF01** | Modal inicial de aviso de privacidad sin auto-activación | `USU01`, `APR01` | `CU01` | `RN02`, `RN05`, `RN21` | `RNF06`, `RNF10`, `RNF11` | 1.3 | `PR01` | E2E: Bloqueo de cámara previo al aviso; confirmar aviso mantiene cámara apagada; foco teclado. |
| **RF02** | Acceso sin registro al reconocimiento y biblioteca | `USU01` | `CU01`–`CU08`, `CU11` | `RN03` | `RNF05`, `RNF13` | 1.3 / 5.2 | `PR02` | E2E (sesión anónima): Recorrido completo sin login ni redirección forzada. |
| **RF03** | Consentimiento granular de investigación y captura | `PAR01`, `ESP01` | `CU22`, `CU14` | `RN05`, `RN06`, `RN08` | `RNF06` | 3.2 | `PR03` | Funcional/BD: Casillas no premarcadas; bloqueo de captura sin consentimiento o edad < 18. |
| **RF04** | Gestión de datos personales y derechos ARCO+P | `APR01`, `PAR01`, `ESP01`, `ADM01` | `CU20` | `RN05`, `RN07`, `RN20` | `RNF04`, `RNF06` | 1.3 / 8.2 | `PR04` | E2E/BD: Exportación JSON propia; revocación y eliminación segura; registro en `solicitudes_derechos_datos`. |
| **RF05** | Control voluntario de cámara y manejo de errores | `USU01`, `APR01`, `ESP01` | `CU02` | `RN02`, `RN04`, `RN05` | `RNF14`, `RNF15`, `RNF16` | 2.1 | `PR05` | Funcional/Dispositivo: Encendido/apagado detiene `MediaStream`; cambio frontal/trasera; manejo de permiso denegado. |
| **RF06** | Detección de manos y 21 landmarks con canvas opcional | `USU01`, `APR01`, `ESP01` | `CU03`, `CU14` | `RN04`, `RN11` | `RNF05`, `RNF08` | 2.2 | `PR06` | Integración: 21 puntos por mano, detección 1/2 manos, alternancia canvas, estado sin manos. |
| **RF07** | Normalización de coordenadas y vector de características | `USU01`, `APR01`, `ESP01` | `CU03`, `CU14` | `RN01` | `RNF19`, `RNF22` | 2.3 | `PR07` | Unitaria de paridad: Esquema `v1` (133 vars incl. vector inter-manual) Python vs. TS ≤ $10^{-5}$; cero `NaN`. |
| **RF08** | Inferencia local en navegador sobre señas estáticas | `USU01`, `APR01` | `CU03`, `CU08` | `RN01`, `RN04`, `RN11` | `RNF05`, `RNF07`, `RNF17` | 5.1 / 5.2 | `PR08` | Integración/Red: Clasificación local válida con 0 envíos de video/landmarks en Network. |
| **RF09** | Estabilización temporal y control de repetición | `USU01`, `APR01` | `CU03` | `RN15` | `RNF07`, `RNF13` | 5.2 | `PR09` | Unitaria + E2E: Movimientos transitorios filtrados; postura fija sin repeticiones espurias. |
| **RF10** | Visualización de seña en texto e indicador de confianza | `USU01`, `APR01` | `CU04` | `RN14`, `RN22` | `RNF10`, `RNF12` | 5.2 | `PR10` | UI/Accesibilidad: Texto + porcentaje + nivel + ícono + nota orientativa + `aria-live`. |
| **RF11** | Detección y rechazo de señas desconocidas o inciertas | `USU01`, `APR01` | `CU03`, `CU04` | `RN13`, `RN14` | `RNF14`, `RNF24` | 4.2 / 5.2 | `PR11` | Experimental + E2E: Gestos OOD muestran "Seña no reconocida / Resultado incierto"; FAR ≤ 10%. |
| **RF12** | Construcción manual y edición de mensajes | `USU01`, `APR01` | `CU05` | `RN12`, `RN22` | `RNF11`, `RNF13` | 5.3 | `PR12` | E2E: Inserción solo tras confirmación manual; espacio, editar, deshacer y limpiar por teclado. |
| **RF13** | Conversión de texto a voz (Web Speech API) | `USU01`, `APR01` | `CU06` | `RN22` | `RNF12`, `RNF16`, `RNF17` | 5.4 | `PR13` | Compatibilidad: Voces `es-*`, indicador visual de locución, respaldo "Pantalla grande" sin voz. |
| **RF14** | Copia al portapapeles y compartición voluntaria | `USU01`, `APR01` | `CU07` | `RN04`, `RN22` | `RNF12`, `RNF16` | 5.3 | `PR14` | E2E: Copia confirmada visualmente; `navigator.share` con fallback limpio. |
| **RF15** | Historial voluntario de mensajes (*opt-in*) | `USU01`, `APR01` | `CU23` | `RN04` | `RNF01`, `RNF05` | 5.3 / 7.2 | `PR15` | E2E/BD: Historial vacío por defecto; guardado solo por botón explícito; borrado completo. |
| **RF16** | Biblioteca educativa de señas LSEC validadas | `USU01`, `APR01` | `CU11` | `RN01`, `RN03`, `RN09`, `RN22` | `RNF10`, `RNF17` | 6.1 | `PR16` | E2E/Accesibilidad: Solo señas `publicadas`; búsqueda/filtros; imágenes con `alt` obligatorio. |
| **RF17** | Modo de práctica guiada para aprendices | `APR01` | `CU12` | `RN04`, `RN11`, `RN22` | `RNF05`, `RNF12`, `RNF13` | 6.2 | `PR17` | E2E: Bloqueado para `USU01`; evaluación visual sin sonido; 0 guardado de video. |
| **RF18** | Registro y consulta de progreso de aprendizaje | `APR01` | `CU13` | `RN10`, `RN22` | `RNF01`, `RNF10` | 6.3 | `PR18` | Seguridad/E2E: Actualización tras ejercicio; RLS impide ver progreso ajeno. |
| **RF19** | Registro de cuentas de aprendices (`APR01`) | `USU01` → `APR01` | `CU09` | `RN03`, `RN05`, `RN10` | `RNF01`, `RNF02`, `RNF06` | 1.3 | `PR19` | Seguridad/E2E: Rol forzado a `APR01` en servidor; casilla privacidad no premarcada. |
| **RF20** | Inicio, cierre de sesión y recuperación de clave | `APR01`, `ESP01`, `ADM01` | `CU10`, `CU21` | `RN10` | `RNF02`, `RNF04` | 1.3 | `PR20` | Seguridad/E2E: Errores genéricos sin enumeración; cierre invalida sesión y apaga cámara. |
| **RF21** | Control de acceso RBAC en cliente y RLS en servidor | Todos | `CU10`, `CU14`–`CU19`, `CU24` | `RN10` | `RNF01`, `RNF03` | 1.3 / 8.2 | `PR21` | Seguridad API: Llamadas directas con token de rol inferior son rechazadas por PostgreSQL RLS. |
| **RF22** | Registro seudonimizado de participantes `PAR01` | `PAR01`, `ESP01` | `CU22` | `RN06`, `RN07` | `RNF06`, `RNF21` | 3.2 | `PR22` | Funcional/BD: Código `PART-XXXX` único; rechazo a `< 18` años; ausencia de PII directa. |
| **RF23** | Captura supervisada de muestras de entrenamiento | `ESP01`, `PAR01` | `CU14` | `RN01`, `RN07`, `RN08`, `RN09` | `RNF03`, `RNF06`, `RNF21` | 3.2 | `PR23` | Integración/Seguridad: Landmarks priorizados; imagen bloqueada sin consentimiento 5b; estado inicial `pendiente_validacion`. |
| **RF24** | Validación lingüística y técnica de muestras | `ESP01` | `CU15` | `RN01`, `RN09` | `RNF03`, `RNF21` | 3.3 | `PR24` | Funcional/Seguridad: Solo `ESP01` aprueba/rechaza; motivo obligatorio en rechazo; URL firmada ≤ 15 min. |
| **RF25** | Gestión de catálogo y contenidos educativos | `ESP01`, `ADM01` | `CU16` | `RN01`, `RN09`, `RN11`, `RN22` | `RNF03`, `RNF10` | 6.1 | `PR25` | Funcional/Seguridad: Validación MIME/tamaño y `alt` obligatorio; bloqueo a `APR01`/`USU01`. |
| **RF26** | Gestión y versionamiento del dataset híbrido | `ADM01` | `CU24` | `RN07`, `RN09`, `RN16` | `RNF21`, `RNF22`, `RNF23`, `RNF24` | 3.1 / 3.4 / 6.3 | `PR26` | Auditoría automatizada: 0 fuga de participantes/sesiones; restricción a fuentes sin ID de firmante; inmutabilidad + SHA-256. |
| **RF27** | Gestión, activación y rollback de versiones del modelo | `ADM01` | `CU17` | `RN18`, `RN19` | `RNF04`, `RNF20`, `RNF23`, `RNF24` | 4.4 / 6.3 | `PR27` | Integración/BD: Unicidad de modelo activo; verificación SHA-256; rollback auditado < 1 min. |
| **RF28** | Consulta y comparación de métricas experimentales | `ADM01`, `ESP01` | `CU18` | `RN16`, `RN17`, `RN22` | `RNF10`, `RNF24` | 6.3 | `PR28` | Funcional: Muestra todas las métricas reales registradas; estado vacío honesto sin simulaciones. |
| **RF29** | Administración de usuarios, roles y auditoría | `ADM01` | `CU19`, `CU24` | `RN10` | `RNF01`, `RNF04` | 1.3 / 6.3 | `PR29` | Seguridad: Cambio de rol auditado con motivo; tabla auditoría *append-only*; protege último `ADM01`. |
| **RF30** | Instalación PWA y precaché de recursos críticos | `USU01`, `APR01` | `CU08` | `RN19` | `RNF09`, `RNF16`, `RNF17` | 7.1 / 7.2 | `PR30` | Auditoría PWA: Lighthouse PWA aprobado; precaché de app + MediaPipe local + ONNX ≤ 35 MB. |
| **RF31** | Reconocimiento y uso básico en modo offline | `USU01`, `APR01` | `CU08` | `RN04`, `RN22` | `RNF16`, `RNF17` | 7.3 / 7.4 | `PR31` | E2E en modo avión: Carga, cámara, inferencia, mensaje y biblioteca funcionales; funciones cloud bloqueadas con aviso. |
| **RF32** | Sincronización diferida controlada al reconectar | `APR01`, `USU01` | `CU08`, `CU12` | `RN04`, `RN19` | `RNF01`, `RNF17`, `RNF18` | 7.2 / 7.3 | `PR32` | Integración: Progreso offline sincronizado idempotentemente; actualización segura de modelo sin subir video/landmarks. |

---

## 2. Matriz de Trazabilidad de Requisitos No Funcionales (`RNF01` – `RNF24`)

| ID RNF | Categoría | RF / CU Impactados | Reglas de Negocio | Entrega de Verificación | ID Prueba | Método de Verificación |
|---|---|---|---|---|---|---|
| **RNF01** | Seguridad (RLS / Servidor) | `RF18`–`RF29`, `CU09`–`CU24` | `RN10` | 1.2, 1.3, 8.2 | `PNF01` | Suite de pruebas negativas de autorización por rol en Supabase. |
| **RNF02** | Seguridad (TLS / Secretos / Entornos) | Todos | `RN10` | 1.2, 8.2, 8.5 | `PNF02` | Escaneo de secretos Git, inspección de bundle y cabeceras HTTPS. |
| **RNF03** | Seguridad (Storage privado / Archivos) | `RF23`–`RF27`, `CU14`–`CU17` | `RN08` | 1.2, 3.2, 8.2 | `PNF03` | Pruebas de acceso anónimo denegado, expiración URL firmada y rechazo MIME inválido. |
| **RNF04** | Seguridad (Auditoría / Sesiones) | `RF04`, `RF20`, `RF27`, `RF29` | `RN10`, `RN18` | 1.3, 6.3, 8.2 | `PNF04` | Intento bloqueado de `UPDATE`/`DELETE` en auditoría; limpieza de sesión al salir. |
| **RNF05** | Privacidad (Cero persistencia cotidiana) | `RF02`, `RF06`, `RF08`, `RF17` | `RN04` | 2.2, 5.2, 8.2 | `PNF05` | Inspección DevTools Network + IndexedDB durante 10 min de reconocimiento continuo. |
| **RNF06** | Privacidad (Cumplimiento LOPDP) | `RF01`, `RF03`, `RF04`, `RF22`, `RF23` | `RN02`, `RN05`–`RN08`, `RN20` | 1.3, 3.2, 8.2 | `PNF06` | Checklist jurídico LOPDP aprobado + auditoría de ausencia de PII en datasets. |
| **RNF07** | Rendimiento (Latencia inferencia/total) | `RF08`, `RF09`, `CU03` | `RN15` | 4.4, 5.2, 8.3 | `PNF07` | Benchmark cronometrado ≥ 100 ciclos: mediana ≤ 30 ms inferencia, ≤ 1.000 ms total. |
| **RNF08** | Eficiencia (FPS adaptativo) | `RF06`, `CU03` | — | 2.2, 5.2, 8.3 | `PNF08` | Perfilado en escritorio (≥ 15 FPS) y móvil gama media (≥ 10 FPS) sin bloqueos > 200 ms. |
| **RNF09** | Eficiencia (Tamaño artefactos/caché) | `RF27`, `RF30`, `CU08`, `CU17` | `RN19` | 4.4, 7.2 | `PNF09` | Medición build/storage: ONNX ≤ 5 MB (ideal ≤ 2 MB), caché offline ≤ 35 MB. |
| **RNF10** | Accesibilidad (WCAG 2.2 AA) | Todas las vistas | `RN22` | 1.1, 6.1, 8.4 | `PNF10` | Lighthouse ≥ 95, axe-core 0 errores críticos/serios y verificación manual WCAG 2.2 AA. |
| **RNF11** | Accesibilidad (Teclado / Lectores) | Todas las vistas | `RN22` | 1.1, 5.3, 8.4 | `PNF11` | Navegación integral solo teclado + prueba con lector de pantalla (NVDA/VoiceOver). |
| **RNF12** | Accesibilidad (Independencia sensorial) | `RF10`, `RF13`, `RF14`, `RF17` | `RN22` | 5.2, 5.4, 8.4 | `PNF12` | Prueba en silencio total y simulador de daltonismo: 100% estados comprensibles. |
| **RNF13** | Usabilidad (SUS y eficacia) | `RF02`, `RF09`, `RF12`, `RF17` | `RN12`, `RN14` | 8.4 | `PNF13` | Evaluación piloto con usuarios: meta SUS ≥ 75 y completitud de tareas ≥ 85%. |
| **RNF14** | Usabilidad (Errores comprensibles) | `RF05`, `RF11`, `RF13` | `RN13`, `RN22` | 2.1, 5.4, 8.1 | `PNF14` | Verificación de catálogo de mensajes en español claro ante todos los fallos previstos. |
| **RNF15** | Compatibilidad móvil | Todas las vistas, `RF05` | — | 1.1, 2.1, 7.4 | `PNF15` | Pruebas en 360 px – 1920 px, vertical/horizontal y ≥ 2 móviles físicos. |
| **RNF16** | Compatibilidad entre navegadores | `RF05`, `RF13`, `RF30`, `RF31` | — | 5.4, 7.4 | `PNF16` | Matriz ejecutada en Chrome, Edge, Firefox y Safari (documentando fallbacks). |
| **RNF17** | Funcionamiento offline | `RF08`, `RF13`, `RF16`, `RF30`–`RF32` | `RN04`, `RN19` | 7.3, 7.4 | `PNF17` | Prueba real en modo avión con recarga completa (< 3 s) y reconocimiento operativo. |
| **RNF18** | Disponibilidad | `RF19`–`RF29`, `RF32` | — | 8.5 | `PNF18` | Monitoreo de disponibilidad ≥ 99% en periodo piloto y prueba de caída simulada cloud. |
| **RNF19** | Mantenibilidad | Todos | — | 1.1, 2.3, 8.1 | `PNF19` | TypeScript `strict: true` (0 errores), linter limpio, cobertura unitaria ≥ 80% en core. |
| **RNF20** | Escalabilidad funcional | `RF27`, `CU17` | `RN11`, `RN19` | 5.1, 6.3 | `PNF20` | Sustitución de modelo de prueba con diferente número de clases sin recompilar frontend. |
| **RNF21** | Calidad de datos | `RF22`–`RF26`, `CU14`, `CU15`, `CU24` | `RN01`, `RN09` | 3.3, 3.4 | `PNF21` | Auditoría automatizada: 100% muestras aprobadas y consentidas; Kappa ≥ 0,80 si ≥ 2 `ESP01`. |
| **RNF22** | Reproducibilidad experimental | `RF07`, `RF26`, `RF28`, `CU18` | `RN16`, `RN17` | 3.4, 4.1, 4.3 | `PNF22` | Re-ejecución independiente con semilla fija produce resultados idénticos; 0 fuga por participante. |
| **RNF23** | Versionamiento e integridad | `RF26`, `RF27`, `RF30` | `RN18`, `RN19` | 3.4, 4.4, 5.1 | `PNF23` | Verificación SemVer + SHA-256 en registro de dataset, exportación ONNX y carga PWA. |
| **RNF24** | Trazabilidad de resultados | `RF26`–`RF28`, `CU17`, `CU18`, `CU24` | `RN18` | 4.4, 6.3, 8.3 | `PNF24` | Reconstrucción completa en < 1 min del linaje: muestras → dataset → modelo → métricas → PWA. |

---

## 3. Verificación de Cobertura Cruzada (Control de Completitud Fase 0)

- **Actores cubiertos:** 5 / 5 (`USU01`, `APR01`, `PAR01`, `ESP01`, `ADM01`).
- **Casos de uso trazados:** 24 / 24 (`CU01` – `CU24`).
- **Requisitos funcionales trazados:** 32 / 32 (`RF01` – `RF32`), cada uno con al menos un CU, una entrega y un caso de prueba (`PR01`–`PR32`).
- **Requisitos no funcionales trazados:** 24 / 24 (`RNF01` – `RNF24`), cada uno con método y prueba verificable (`PNF01`–`PNF24`).
- **Reglas de negocio trazadas:** 22 / 22 (`RN01` – `RN22`).

---

## 4. Seguimiento Real de Implementación – Entrega 1.1 Validada y Refinamiento Visual (`ae98759`)

> **Criterio de rigor:** Solo se registran componentes, rutas y controles **realmente implementados y verificados** hasta el commit `ae98759`. **No se declara conformidad definitiva con WCAG 2.2 AA** (pendiente auditoría manual en Fase 8) ni se marcan como completados requisitos que dependen de Supabase, cámara, MediaPipe, ONNX, TTS o Service Worker.

| ID | Estado real vigente | Evidencia real verificada | Pendiente para entregas futuras |
|---|---|---|---|
| **RF01** | Parcial (modal borrador verificado) | `PrivacyModal`, `PrivacyNoticeContent`, Vitest (`24/24`) y Playwright (`5/5`): apertura previa, cierre con `Escape` sin aceptar ni abrir workspace, rechazo, aceptación y 0 llamadas a `getUserMedia`. | Validación jurídica LOPDP (`G31-06`/`G31-07`) y registro definitivo en Entrega 1.3. |
| **RF02** | Parcial (navegación pública verificada) | Las 8 rutas públicas (`/`, `/reconocimiento`, `/biblioteca`, `/aprender`, `/privacidad`, `/acerca-de`, `/login`, `/registro`) verificadas en Vitest y Playwright sin login ni peticiones externas. | Integración del motor real de reconocimiento en Fase 5. |
| **RF10 / RF11** | Parcial (interfaz sin modelo) | `RecognitionResult` y `ConfidenceIndicator` sin predicciones ni porcentajes simulados; estado explícito para gestos desconocidos/inciertos verificado en `04_reconocimiento_claro.png` y `05_reconocimiento_oscuro.png`. | Inferencia ONNX y calibración real en Fases 4–5. |
| **RF12 / RF14** | Parcial (operaciones locales activas) | `MessageComposer` y `clipboard.ts` probados en Vitest (`RecognitionAndPrivacy.test.tsx`, `ComponentsAndPages.test.tsx`): edición manual, copia, vista "Pantalla grande" y limpieza. | Confirmación de señas reconocidas y Web Share/TTS en Fase 5. |
| **RF16 / RF17** | Parcial (vistas iniciales verificadas) | `LibraryPage` (estado vacío honesto sin imágenes falsas de LSEC ni ASL) y `LearningPage` verificadas en Vitest y capturas `07_biblioteca_senas.png` / `08_modo_aprendizaje.png`. | Validación `ESP01` (Compuerta 3.1) y Fase 6. |
| **RF19 / RF20 / RF21** | Parcial (bloqueo frontend verificado) | Las 8 rutas protegidas (`/aprendiz`, `/especialista/*`, `/admin/*`) bloqueadas incondicionalmente por `ProtectedRouteGuard` en Vitest y Playwright (`10_ruta_protegida_bloqueada.png`); formularios `/login` y `/registro` deshabilitados sin autenticación ficticia. | Supabase Auth y políticas RLS en servidor (Entregas 1.2 y 1.3). |
| **RF30** | Parcial (manifiesto e iconos base) | `public/manifest.webmanifest`, `public/favicon.svg`, `public/icons/icon-192.svg` y `icon-512.svg`. | Service Worker definitivo e IndexedDB/Dexie en Fase 7. |
| **RNF10 / RNF11 / RNF12** | Base verificada automáticamente *(conformidad manual pendiente)* | **0 violaciones `axe-core`** (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) en todas las rutas, modal, modo claro/oscuro y `prefers-reduced-motion`; `eslint-plugin-jsx-a11y` con 0 errores; `SkipLink`, foco atrapado, `<h1>` único por ruta, anti-FOUC oscuro y controles ≥ 44 px. | Auditoría manual con lectores de pantalla (NVDA/VoiceOver) y usuarios sordos en Fase 8 (**no se declara conformidad definitiva WCAG 2.2 AA todavía**). |
| **RNF15** | Verificado en navegador real (Playwright) | Pruebas responsive reales en Playwright Chromium en **`360×800`, `390×844`, `768×1024`, `1024×768` y `1440×900 px`** con `scrollWidth <= innerWidth` (0 desbordamiento horizontal) y evidencias PNG en `documentacion/evidencias/entrega_1_1/` (`b37db6c`) y `documentacion/evidencias/refinamiento_visual/` (`ae98759`). | Pruebas en dispositivos físicos reales Android/iOS con cámara y TTS (Fases 2, 5 y 7.4). |
| **RNF19** | Implementado y verificado (Entregas 1.1 y 1.2 cerradas) | Arquitectura modular desacoplada, TypeScript `strict: true` (0 errores), ESLint (0 errores y 0 advertencias), Prettier (100%), compilación de producción exitosa (`npm run build`, 0 secretos en bundle), **43/43 pruebas Vitest `4.1.12`** (24 frontend + 10 servicios Supabase con mocks + 9 auditoría estática SQL con regresión SQL-07), `npm ci` reproducible, **0 vulnerabilidades en `npm audit`** (`f803370`), contraste `gen types` 100% y **5/5 suites Playwright** (con y sin Supabase). | Cobertura unitaria de módulos de visión e inferencia en Fases 2 y 5. |
| **RNF01 / RNF02 / RNF03 / RNF04** | **Cerrado en alcance técnico de Entrega 1.2** *(Prompt 07.8 · `f803370`; sin declarar certificación para producción)* | 8 migraciones sincronizadas (`000100`–`000750`, incluyendo `SQL-01`–`SQL-07`), 21/21 tablas con RLS activo, 57 políticas RLS, 16 triggers, 11 RPCs, 3 vistas `security_invoker`, 4 buckets privados sin SVG ni `UPDATE`, Compuerta 3.1 `false` en PostgreSQL 17, `negative_rls_checks.sql` (exit 0), **9/9 pruebas reales multi-rol históricas** (`2f7de1b`), **5/5 pruebas anónimas reales con `vitest@4.1.12`**, **`0` vulnerabilidades en `npm audit` y `npm ci` reproducible** (`f803370`) y evidencias `01`–`04` en `documentacion/evidencias/entrega_1_2/`. | Revalidar las 4 pruebas autenticadas bajo Vitest 4 solo si se implementan los flujos opcionales de Auth (`COULD`), mantener `LIM-06`/`LIM-07` y validar `LIM-01`–`LIM-05` en entorno desechable aislado antes de captura real. |

> **Nota de reajuste académico (Prompt 07.8):** A partir de [22_reajuste_alcance_prototipo_academico.md](22_reajuste_alcance_prototipo_academico.md), todos los identificadores históricos (`RF01`–`RF32`, `RNF01`–`RNF24`, `CU01`–`CU24`, `RN01`–`RN22`) se conservan para trazabilidad, reclasificando `RF15`, `RF17`–`RF21`, `RF25`, `RF27`–`RF32` como **opcionales/pospuestos (`COULD`)** en el prototipo funcional académico sin eliminar el código ni las políticas RLS ya implementadas.
