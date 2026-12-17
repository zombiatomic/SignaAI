# 19. Informe de Validación Final – Entrega 1.1

**Proyecto:** Signa AI – Sistema inteligente de reconocimiento de la Lengua de Señas Ecuatoriana mediante visión artificial y aprendizaje automático para facilitar la comunicación inclusiva.  
**Punto de partida:** Commit `6f2b5cc`  
**Alcance:** Validación final de entorno tecnológico, pruebas responsive en navegador real (Playwright Chromium independiente), capturas PNG reales, auditoría automatizada de accesibilidad (`axe-core`), validación del modal de privacidad, revisión de seguridad/alcance, revisión de Compuerta 3.1 (`G31-02`) y regresión completa.  
**Dictamen final:** **ENTREGA 1.1 VALIDADA – LISTA PARA APROBACIÓN DEFINITIVA.**

---

## 1. Validación del Entorno Tecnológico y `npm audit`

### 1.1 Comprobaciones Reales Ejecutadas
- `node --version`: **`v26.13.0`**
- `npm --version`: **`11.20.0`**
- `package-lock.json`: **Presente y sincronizado** con `package.json` (`npm ls --depth=0` sin dependencias huérfanas ni conflictos).
- Dependencias de validación instaladas como `devDependencies` (sin alterar dependencias de producción):
  - `@playwright/test@1.66.0` (con instancia independiente `Chrome for Testing 160.0.8195.19` en cache local de Playwright, sin acceder ni modificar el navegador Chrome personal).
  - `@axe-core/playwright@4.14.1`.

### 1.2 Análisis de Versión de Node.js (Current vs. LTS)
- La versión instalada (`Node.js v26.13.0`) corresponde a una rama **Current (no LTS)** reciente. Aunque la compilación, ESLint, Vitest y Playwright operan correctamente en `v26.13.0`, esta versión introdujo advertencias experimentales (`ExperimentalWarning: localStorage is not available because --localstorage-file was not provided`) que obligaron a añadir un polyfill determinista de `Storage` en `src/tests/setup.ts`.
- **Recomendación tecnológica:** Para máxima estabilidad y reproducibilidad entre equipos académicos y futuros pipelines CI/CD, se recomienda estandarizar el desarrollo en **Node.js 22 LTS o Node.js 24 LTS** (definiendo `.nvmrc` / `engines` al avanzar en Fase 1), sin requerir migración bloqueante inmediata en esta entrega.

### 1.3 Resultado Real de `npm audit` (Sin ejecutar `--force`)
Se ejecutó `npm audit` de forma real (sin aplicar `npm audit fix --force` ni actualizaciones masivas):
- **Vulnerabilidades en dependencias de producción (`react`, `react-dom`, `react-router-dom`, `lucide-react`):** **0 vulnerabilidades.**
- **Vulnerabilidades en `devDependencies` (3 hallazgos – solo entorno local de pruebas):**
  1. `@vitest/mocker <= 4.1.11` (**Moderada**, `GHSA-82fw-gwwq-j7x9` y `GHSA-qxg6-89mg-rqv8`, transitiva de `vitest@3.2.7`).
  2. `tinypool <= 2.1.1` (**Crítica**, `GHSA-5gmw-xhrv-c9v3` y `GHSA-85c8-ppgw-ccpr`, transitiva de `vitest@3.2.7`).
- **Impacto real y recomendación:** Ninguno de estos paquetes forma parte del bundle de producción (`dist/`) ni se ejecuta en el navegador del usuario final; solo operan localmente al correr `npm run test`. La solución sugerida por npm exige migrar a `vitest@5.1.2` (cambio mayor con *breaking changes*), por lo que se documenta para evaluación controlada en una ventana de mantenimiento planificada, preservando intacta la estabilidad de esta entrega.

---

## 2. Hallazgos Reales Detectados y Correcciones Aplicadas

Durante la validación final con Playwright, `axe-core`, revisión de código y revisión visual de capturas se detectaron **6 hallazgos reales**, todos corregidos y re-verificados:

| ID | Área | Severidad | Hallazgo detectado | Corrección aplicada | Archivo(s) modificado(s) |
|---|---|---|---|---|---|
| **V01** | Modal de privacidad | **Alta** | Al abrir `/reconocimiento` y pulsar `Escape` (o el botón `X`), el modal se cerraba sin registrar aceptación (`decision === 'pending'`), pero el bloque condicional solo ocultaba el workspace si `decision === 'rejected'`, dejando visible la vista de reconocimiento sin aceptación previa. | Se corrigió la condición a `decision !== 'accepted_draft'`, mostrando un estado vacío accesible ("Aviso de privacidad pendiente de confirmación") y ocultando completamente el workspace mientras no exista confirmación explícita. Se añadió prueba automatizada en Vitest y Playwright. | `src/pages/RecognitionPage.tsx`, `src/tests/RecognitionAndPrivacy.test.tsx`, `e2e/validation_1_1.spec.ts` |
| **V02** | Accesibilidad (`axe-core`) | **Seria** | `axe-core` detectó `label-content-name-mismatch` (WCAG 2.1 SC 2.5.3) en el enlace del logotipo de `Navbar`: el `aria-label` omitía el texto visible `"LSEC · Ecuador"`. | Se eliminó el `aria-label` redundante y se añadió `<span className="sr-only"> – Ir a la página de inicio</span>` junto a `<SignaLogo />` para que el nombre accesible incluya fielmente el texto visible. | `src/components/layout/Navbar.tsx` |
| **V03** | Accesibilidad (`axe-core`) | **Seria** | `axe-core` detectó `scrollable-region-focusable` (WCAG 2.0 SC 2.1.1) en el contenedor desplazable del modal (`Modal.tsx`), impidiendo a usuarios solo de teclado desplazar contenido largo. | Se agregó `tabIndex={0}`, `role="region"` y `aria-label={`Contenido de ${title}`}` al área desplazable de `Modal.tsx`. | `src/components/ui/Modal.tsx` |
| **V04** | Accesibilidad semántica | **Media** | `ProtectedRouteBlockedPage` y `NotFoundPage` renderizaban sus títulos como `<h3>` (sin `<h1>` principal en el documento). | Se agregó la propiedad `headingAs?: 'h1' | 'h2' | 'h3'` a `EmptyState` y `ErrorState` y se configuró `headingAs="h1"` en ambas páginas, logrando exactamente un `<h1>` en todas las rutas. | `src/components/ui/EmptyState.tsx`, `src/components/ui/ErrorState.tsx`, `src/pages/ProtectedRouteBlockedPage.tsx`, `src/pages/NotFoundPage.tsx` |
| **V05** | Compuerta 3.1 (`G31-02`) | **Alta** | `G31-02` figuraba como `verificado` basándose únicamente en la etiqueta `CC BY 4.0` de los metadatos de Zenodo, sin diferenciar licencia de archivos, derechos sobre muestras, compatibilidad LSEC, autorización de entrenamiento ni LOPDP. | Se cambió el estado de `G31-02` a **`verificacion_parcial`** y se incorporó el desglose explícito de las 6 dimensiones legales/técnicas en la interfaz y en la documentación. | `src/config/gate31Status.ts`, `src/features/dataset/Gate31StatusPanel.tsx`, `documentacion/18_entrega_1_1_frontend.md` |
| **V06** | Calidad visual (captura real) | **Baja** | Al inspeccionar la captura real `03_modal_privacidad.png`, los dos botones del pie del modal se apilaban en dos filas en escritorio porque el enlace izquierdo no cedía espacio suficiente. | Se ajustó el contenedor de acciones con `shrink-0` y `size="sm"` manteniendo `min-h-[44px]`, logrando alineación limpia en una sola fila en escritorio y apilado limpio en móvil. | `src/features/privacy/PrivacyModal.tsx` |

---

## 3. Evidencias Visuales Reales (10 Capturas PNG Verificadas)

Todas las capturas corresponden a la aplicación compilada ejecutándose realmente en Playwright Chromium (`http://127.0.0.1:4173`) y se encuentran almacenadas en `documentacion/evidencias/entrega_1_1/`:

| N.° | Evidencia | Viewport | Archivo |
|---:|---|---|---|
| 1 | Página de inicio en escritorio (modo claro) | 1440 × 900 px | `documentacion/evidencias/entrega_1_1/01_inicio_escritorio.png` |
| 2 | Página de inicio en móvil | 390 × 844 px | `documentacion/evidencias/entrega_1_1/02_inicio_movil.png` |
| 3 | Modal de privacidad preliminar | 1440 × 900 px | `documentacion/evidencias/entrega_1_1/03_modal_privacidad.png` |
| 4 | Página de reconocimiento (modo claro) | 1440 × 900 px | `documentacion/evidencias/entrega_1_1/04_reconocimiento_claro.png` |
| 5 | Página de reconocimiento (modo oscuro persistido) | 1440 × 900 px | `documentacion/evidencias/entrega_1_1/05_reconocimiento_oscuro.png` |
| 6 | Biblioteca de señas (estado vacío honesto) | 1440 × 900 px | `documentacion/evidencias/entrega_1_1/06_biblioteca_senas.png` |
| 7 | Modo aprendizaje | 1440 × 900 px | `documentacion/evidencias/entrega_1_1/07_modo_aprendizaje.png` |
| 8 | Inicio de sesión (pendiente Entrega 1.3) | 1440 × 900 px | `documentacion/evidencias/entrega_1_1/08_inicio_sesion.png` |
| 9 | Registro de aprendiz (pendiente Entrega 1.3) | 1440 × 900 px | `documentacion/evidencias/entrega_1_1/09_registro.png` |
| 10 | Ruta protegida bloqueada (`/admin`) | 1440 × 900 px | `documentacion/evidencias/entrega_1_1/10_ruta_protegida_bloqueada.png` |

---

## 4. Resultados de Pruebas (Diferenciados por Categoría)

| Categoría | Prueba / Verificación | Estado | Resultado real observado |
|---|---|---|---|
| **Estática / Build** | `npm run typecheck` (`tsc -b --noEmit`) | **Aprobada** | 0 errores en modo estricto (`strict: true`). |
| **Estática / Build** | `npm run lint` (`eslint .` + `jsx-a11y`) | **Aprobada** | 0 errores, 0 advertencias. |
| **Estática / Build** | `npm run format:check` (`prettier`) | **Aprobada** | 100% archivos conformes. |
| **Estática / Build** | `npm run build` (`tsc -b && vite build`) | **Aprobada** | Compilado en `2.67 s` (`index.html` 1.17 kB, CSS 36.11 kB, JS 370.24 kB). |
| **Unitarias / RTL** | `npm run test` (Vitest + React Testing Library) | **Aprobada** | **5/5 archivos · 24/24 pruebas aprobadas** en `12.41 s`. |
| **Navegador (Playwright)** | Responsive en `360×800`, `390×844`, `768×1024`, `1024×768`, `1440×900` | **Aprobada** | `scrollWidth <= innerWidth` en todos los tamaños; botones móvil ≥ 44×44 px; 0 errores de consola. |
| **Navegador (Playwright)** | Modal privacidad (directo `/reconocimiento`, Escape sin aceptar, rechazo, aceptación, foco, 0 PII) | **Aprobada** | Foco atrapado en modal; `Escape` no registra aceptación ni abre workspace; solo `signa-ai-theme` en `localStorage`. |
| **Accesibilidad automatizada** | `axe-core` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) + `prefers-reduced-motion` | **Aprobada** | **0 violaciones** en las 9 rutas, modal de privacidad, modo claro y modo oscuro; `SkipLink` verificado por teclado. |
| **Seguridad y alcance** | Instrumentación `getUserMedia`, peticiones externas y 8 rutas protegidas | **Aprobada** | 0 llamadas a cámara/micrófono; 0 peticiones a dominios externos; 8/8 rutas protegidas bloqueadas; 0 imágenes falsas de LSEC/ASL. |
| **Auditoría seguridad npm** | `npm audit` | **Aprobada con observación documentada** | 0 vulnerabilidades en producción; 3 en `devDependencies` (`vitest@3.2.7` / `tinypool` / `@vitest/mocker`), sin ejecutar `--force`. |
| **Accesibilidad manual** | Evaluación con lector de pantalla real (NVDA/VoiceOver) y usuarios sordos | **Pendiente (Fase 8)** | No se declara conformidad completa WCAG 2.2 AA basándose solo en pruebas automatizadas. |

---

## 5. Estado Actualizado de la Compuerta 3.1

- **`G31-01` (Disponibilidad datasets públicos LSEC):** Pendiente.
- **`G31-02` (Licencias, derechos sobre muestras, compatibilidad LSEC, entrenamiento y LOPDP):** **Verificación parcial** (corregido desde `verificado`; licencia CC BY 4.0 confirmada solo a nivel de metadatos en Zenodo; los otros cinco criterios siguen pendientes de auditoría directa y jurídica).
- **`G31-03` (Compatibilidad lingüística LSEC estática):** Pendiente.
- **`G31-04` (Identificación de participantes en fuentes públicas):** Pendiente.
- **`G31-05` (Validación de 25 señas preliminares por `ESP01`):** Bloqueado.
- **`G31-06` (Validación jurídica LOPDP):** Bloqueado.
- **`G31-07` (Responsable del Tratamiento):** Bloqueado.

---

## 6. Limitaciones Pendientes y Archivos Modificados

### Limitaciones pendientes (propias de entregas futuras)
- Sin backend Supabase, base de datos ni autenticación real (Entregas 1.2 y 1.3).
- Sin cámara real (`getUserMedia`), MediaPipe ni inferencia local ONNX (Fases 2, 4 y 5).
- Sin TTS ni Service Worker offline definitivo (Entregas 5.4 y Fase 7).
- Auditoría manual completa WCAG 2.2 AA con lectores de pantalla y personas sordas usuarias de LSEC planificada en Fase 8.

### Archivos creados y modificados en esta validación
- **Creados:** `playwright.config.ts`, `e2e/validation_1_1.spec.ts`, `documentacion/19_validacion_final_entrega_1_1.md` y 10 capturas en `documentacion/evidencias/entrega_1_1/`.
- **Modificados:** `package.json`, `package-lock.json`, `tsconfig.node.json`, `src/pages/RecognitionPage.tsx`, `src/pages/ProtectedRouteBlockedPage.tsx`, `src/pages/NotFoundPage.tsx`, `src/components/layout/Navbar.tsx`, `src/components/ui/Modal.tsx`, `src/components/ui/EmptyState.tsx`, `src/components/ui/ErrorState.tsx`, `src/features/privacy/PrivacyModal.tsx`, `src/config/gate31Status.ts`, `src/features/dataset/Gate31StatusPanel.tsx`, `src/tests/RecognitionAndPrivacy.test.tsx`, `documentacion/18_entrega_1_1_frontend.md`.

---

**ENTREGA 1.1 VALIDADA – LISTA PARA APROBACIÓN DEFINITIVA.**
