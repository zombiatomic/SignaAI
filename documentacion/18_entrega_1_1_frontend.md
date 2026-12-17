# 18. Documentación de Entrega 1.1 – Fundaciones Frontend e Identidad Visual

**Proyecto:** Signa AI – Sistema inteligente de reconocimiento de la Lengua de Señas Ecuatoriana mediante visión artificial y aprendizaje automático para facilitar la comunicación inclusiva.  
**Eslogan:** *Conectando personas, eliminando barreras.*  
**Fase:** Fase 1 – Fundaciones del sistema · **Entrega 1.1**  
**Fecha de elaboración:** 15 de diciembre de 2026  
**Estado:** **VALIDADA – LISTA PARA APROBACIÓN DEFINITIVA.** Todas las verificaciones automatizadas (TypeScript, ESLint, Prettier, 24 pruebas Vitest, compilación de producción, 5 suites Playwright Chromium + `axe-core` sobre los 5 viewports responsivos y 10 capturas PNG reales) fueron ejecutadas y aprobadas tras corregir 5 hallazgos reales detectados en la validación final (ver [19_validacion_final_entrega_1_1.md](19_validacion_final_entrega_1_1.md)).

---

## 1. Objetivo de la Entrega

Construir las fundaciones del frontend de **Signa AI** mediante una arquitectura modular, responsiva, tipada en modo estricto y orientada a accesibilidad (**WCAG 2.2 Nivel AA** como objetivo técnico), dejando la base preparada para integrar progresivamente Supabase (Entregas 1.2–1.3), visión artificial con MediaPipe (Fase 2), dataset híbrido (Fase 3), inferencia local ONNX Runtime Web (Fases 4–5), módulos educativos (Fase 6) y operación offline PWA (Fase 7).

En estricto cumplimiento de las restricciones de la Entrega 1.1:
- No se solicita acceso real a la cámara ni se invoca `getUserMedia`.
- No se instalan ni integran MediaPipe, ONNX Runtime Web, TensorFlow, Dexie ni Supabase.
- No se simulan predicciones, porcentajes de confianza, registros ni inicios de sesión.
- No se descargan datasets ni se entrenan modelos.

---

## 2. Requisitos Implementados en Entrega 1.1

Se distingue con total rigor entre **implementación completa en Entrega 1.1**, **base visual/parcial preparada** y **elementos pendientes de entregas posteriores**:

| Código | Alcance cubierto en Entrega 1.1 | Estado real |
|---|---|---|
| **RF01** | Modal visual accesible del aviso de privacidad preliminar antes de acceder a `/reconocimiento` (desplazable, foco atrapado, aceptación/rechazo, enlace a `/privacidad`, sin auto-activación de cámara). Registro jurídico definitivo queda para Entrega 1.3. | **Parcial (base visual)** |
| **RF02** | Acceso libre sin registro a todas las rutas públicas (`/`, `/reconocimiento`, `/biblioteca`, `/aprender`, `/privacidad`, `/acerca-de`). | **Parcial (navegación pública)** |
| **RF10 / RF11** | Estructura visual de `RecognitionResult` y `ConfidenceIndicator` sin datos inventados, incluyendo declaración explícita del estado de señas desconocidas/inciertas y carácter orientativo. | **Parcial (interfaz sin modelo)** |
| **RF12 / RF14** | Constructor manual de mensajes (`MessageComposer`) con edición de texto local, conteo de palabras/caracteres, copia al portapapeles con confirmación accesible, vista visual en pantalla grande y limpieza. Inserción desde señas y TTS quedan para Fase 5. | **Parcial (operaciones locales activas)** |
| **RF16 / RF17** | Estructuras visuales iniciales de Biblioteca (`/biblioteca`, con búsqueda/filtros y estado vacío honesto sin imágenes inventadas ni ASL) y Modo aprendizaje (`/aprender`). | **Parcial (interfaz inicial)** |
| **RF19 / RF20 / RF21** | Pantallas visuales de `/login` y `/registro` claramente marcadas como pendientes (sin simular auth) y bloqueo incondicional de las 8 rutas protegidas mediante `ProtectedRouteGuard`. | **Parcial (bloqueo frontend; Auth/RLS en 1.3)** |
| **RF30** | Preparación inicial PWA: `manifest.webmanifest`, favicon e iconos SVG originales (`192×192`, `512×512`), `theme-color` y metadatos. Service Worker y modo offline quedan para Fase 7. | **Parcial (manifiesto y metadatos)** |
| **RNF10 / RNF11 / RNF12** | Tokens WCAG 2.2 AA con contraste ajustado, modo claro/oscuro persistido, enlace de salto, foco visible, `aria-live`, `useFocusTrap`, controles ≥ 44 px, respeto a `prefers-reduced-motion` y no dependencia exclusiva de color ni sonido. *(Conformidad formal WCAG 2.2 AA se evaluará en Fase 8).* | **Base implementada (evaluación formal en Fase 8)** |
| **RNF15 / RNF19** | Diseño *mobile-first* con breakpoints responsivos y arquitectura modular desacoplada con TypeScript `strict: true`, ESLint (`jsx-a11y`), Prettier y Vitest. | **Implementado (verificación visual en navegador real pendiente de depuración Chrome)** |

---

## 3. Arquitectura Frontend

La estructura sigue la arquitectura modular aprobada de siete subsistemas, implementando el **Subsistema 1 (Frontend accesible)** y dejando fronteras limpias para los subsistemas futuros sin archivos vacíos ni servicios falsos:

- **`src/styles/`**: Tokens de diseño CSS (`tokens.css`) y capa base Tailwind v4 (`index.css`).
- **`src/components/ui/`**: Librería base tipada y accesible de 12 componentes genéricos.
- **`src/components/layout/`**: Estructura semántica (`AppLayout`, `Navbar`, `Footer`, `Sidebar`, `PageHeader`).
- **`src/components/accessibility/`**: Primitivas dedicadas (`SkipLink`, `LiveRegion`, `VisuallyHidden`).
- **`src/features/`**: Módulos por dominio (`recognition`, `privacy`, `library`, `learning`, `auth`, `dataset`, `models`).
- **`src/pages/` y `src/routes/`**: Separación entre vistas de ruta y enrutamiento con `ProtectedRouteGuard`.
- **`src/context/` y `src/hooks/`**: Gestión desacoplada de tema claro/oscuro (`ThemeProvider`, `useTheme`), borrador de aviso de privacidad (`PrivacyNoticeProvider`, `usePrivacyNotice`), persistencia (`useLocalStorage`) y atrapado de foco (`useFocusTrap`).
- **`src/config/`, `src/types/`, `src/utils/`, `src/services/`**: Configuración centralizada (incluyendo estado de Compuerta 3.1), tipos estrictos, utilidades puras y servicio local de portapapeles (`clipboard.ts`).

---

## 4. Entorno y Versiones Exactas de Dependencias

- **Node.js:** `v26.13.0`
- **npm:** `11.20.0`
- **Git:** `2.56.0.windows.2`

### Dependencias de producción
| Paquete | Versión instalada |
|---|---|
| `react` | `19.3.1` |
| `react-dom` | `19.3.1` |
| `react-router-dom` | `7.18.7` |
| `lucide-react` | `0.475.0` |

### Dependencias de desarrollo
| Paquete | Versión instalada |
|---|---|
| `vite` | `6.4.6` |
| `@vitejs/plugin-react` | `4.7.0` |
| `typescript` | `5.7.3` |
| `tailwindcss` | `4.3.5` |
| `@tailwindcss/vite` | `4.3.5` |
| `vitest` | `3.2.7` |
| `jsdom` | `26.1.0` |
| `@testing-library/react` | `16.3.3` |
| `@testing-library/jest-dom` | `6.9.1` |
| `@testing-library/user-event` | `14.6.15` |
| `eslint` | `9.39.5` |
| `@eslint/js` | `9.39.5` |
| `typescript-eslint` | `8.76.0` |
| `eslint-plugin-jsx-a11y` | `6.10.2` |
| `eslint-plugin-react-hooks` | `5.2.0` |
| `eslint-plugin-react-refresh` | `0.4.26` |
| `eslint-config-prettier` | `10.2.0` |
| `prettier` | `3.10.3` |
| `globals` | `15.15.0` |
| `@playwright/test` | `1.66.0` |
| `@axe-core/playwright` | `4.14.1` |

*(Confirmado: cero dependencias de MediaPipe, ONNX Runtime Web, TensorFlow, Dexie o Supabase instaladas en esta entrega).*

---

## 5. Estructura de Archivos Creados

```text
SignaAI/
├── .gitignore
├── .prettierrc / .prettierignore
├── eslint.config.js
├── index.html
├── package.json / package-lock.json
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── vite.config.ts / vitest.config.ts
├── documentacion/ (01–18)
├── public/
│   ├── favicon.svg
│   ├── manifest.webmanifest
│   └── icons/ (icon-192.svg, icon-512.svg)
└── src/
    ├── App.tsx / main.tsx / vite-env.d.ts
    ├── assets/ (SignaLogo.tsx)
    ├── components/
    │   ├── accessibility/ (LiveRegion.tsx, SkipLink.tsx, VisuallyHidden.tsx)
    │   ├── layout/ (AppLayout.tsx, Footer.tsx, Navbar.tsx, PageHeader.tsx, Sidebar.tsx)
    │   └── ui/ (Alert, Badge, Button, Card, EmptyState, ErrorState, Input, Modal, ProgressBar, Select, Spinner, ThemeToggle, index.ts)
    ├── config/ (appConfig.ts, gate31Status.ts, routes.ts)
    ├── context/ (PrivacyNoticeContext.tsx, privacyNoticeContextInstance.ts, ThemeContext.tsx, themeContextInstance.ts)
    ├── features/
    │   ├── auth/ (AuthPendingNotice.tsx)
    │   ├── dataset/ (Gate31StatusPanel.tsx)
    │   ├── learning/ (LearningModeOverview.tsx)
    │   ├── library/ (LibraryPendingOverview.tsx)
    │   ├── models/ (PlannedPipelineSummary.tsx)
    │   ├── privacy/ (PrivacyModal.tsx, PrivacyNoticeContent.tsx)
    │   └── recognition/ (CameraPlaceholder.tsx, ConfidenceIndicator.tsx, MessageComposer.tsx, RecognitionResult.tsx)
    ├── hooks/ (useFocusTrap.ts, useLocalStorage.ts, usePrivacyNotice.ts, useTheme.ts)
    ├── pages/ (AboutPage, HomePage, LearningPage, LibraryPage, LoginPage, NotFoundPage, PrivacyPage, ProtectedRouteBlockedPage, RecognitionPage, RegisterPage)
    ├── routes/ (AppRoutes.tsx, ProtectedRouteGuard.tsx)
    ├── services/ (clipboard.ts)
    ├── styles/ (index.css, tokens.css)
    ├── tests/ (setup.ts, testUtils.tsx, HomePage.test.tsx, RoutingAndSecurity.test.tsx, RecognitionAndPrivacy.test.tsx, ThemeAndAccessibility.test.tsx, ComponentsAndPages.test.tsx)
    ├── types/ (navigation.ts, privacy.ts, recognition.ts, theme.ts)
    └── utils/ (cn.ts, text.ts)
```

---

## 6. Componentes Implementados

- **20 componentes reutilizables exigidos:** `Button`, `Input`, `Select`, `Card`, `Modal`, `Badge`, `Alert`, `Spinner`, `EmptyState`, `ErrorState`, `PageHeader`, `Navbar`, `Footer`, `Sidebar`, `ThemeToggle`, `ProgressBar`, `CameraPlaceholder`, `ConfidenceIndicator`, `RecognitionResult`, `MessageComposer`.
- **Componentes complementarios de accesibilidad, marca y dominio:** `SignaLogo`, `AppLayout`, `SkipLink`, `LiveRegion`, `VisuallyHidden`, `PrivacyModal`, `PrivacyNoticeContent`, `AuthPendingNotice`, `LibraryPendingOverview`, `LearningModeOverview`, `Gate31StatusPanel`, `PlannedPipelineSummary`.

---

## 7. Rutas Implementadas

- **Rutas públicas (8):** `/`, `/reconocimiento`, `/biblioteca`, `/aprender`, `/privacidad`, `/acerca-de`, `/login`, `/registro`.
- **Rutas protegidas bloqueadas estrictamente (8):** `/aprendiz`, `/especialista`, `/especialista/dataset`, `/especialista/validacion`, `/admin`, `/admin/modelos`, `/admin/metricas`, `/admin/usuarios`.
- **Fallback:** `*` → `NotFoundPage` (Error 404 accesible).

---

## 8. Decisiones de Diseño e Identidad Visual

1. **Verificación y ajuste de contraste WCAG 2.2 AA:** Se adoptó la paleta propuesta (`#6D28D9`, `#4F46E5`, `#0F172A`, `#F8FAFC`, `#FFFFFF`, `#16A34A`, `#D97706`, `#DC2626`) definiendo tokens diferenciados para texto en modo claro (`#15803D` para éxito, `#92400E` para advertencia, `#B91C1C` para error) y tonos claros de alto contraste en modo oscuro (`#DDD6FE`, `#86EFAC`, `#FDE68A`, `#FECACA`) para asegurar ≥ 4.5:1 sobre superficies claras y oscuras.
2. **Identificador visual original:** Logotipo geométrico en SVG puro (`SignaLogo.tsx` y `public/favicon.svg`) representando una mano abierta con nodos de referencia y onda de comunicación inclusiva.
3. **Persistencia de tema:** Preferencia claro/oscuro almacenada localmente en `localStorage` (`signa-ai-theme`) respetando `prefers-color-scheme` en primera visita.
4. **Tipografía local-first:** Pila `'Inter', system-ui, ...` sin peticiones externas obligatorias a CDN para respetar privacidad y preparar futura operación offline.

---

## 9. Evidencias de Pruebas (Diferenciadas por Tipo)

### 9.1 Análisis estático y compilación (Ejecutados – Aprobados)
- `npm run typecheck` (`tsc -b --noEmit`): **Aprobado (0 errores)** en modo estricto (`strict: true`).
- `npm run lint` (`eslint .` con `eslint-plugin-jsx-a11y`): **Aprobado (0 errores, 0 advertencias)**.
- `npm run format:check` (`prettier --check .`): **Aprobado (100% archivos formateados)**.
- `npm run build` (`tsc -b && vite build`): **Aprobado en 2.98 s** (`dist/index.html` 1.17 kB, CSS 36.05 kB, JS 368.43 kB).

### 9.2 Pruebas unitarias e integración automatizadas (`npm run test` – Vitest + React Testing Library)
**Resultado real ejecutado:** **5 archivos de prueba aprobados / 24 pruebas aprobadas / 0 fallos** (duración: `12.41 s`), incluyendo la verificación específica de cierre con `Escape` del modal de privacidad sin registrar aceptación ni exponer el reconocimiento.

### 9.3 Pruebas automatizadas de navegador y accesibilidad (`npm run test:e2e` – Playwright Chromium + `axe-core`)
**Resultado real ejecutado:** **5/5 suites aprobadas / 0 fallos** (duración: `8.6 s`) sobre instancia independiente de Chromium (`Chrome for Testing 160.0.8195.19`) sirviendo la compilación de producción (`vite preview` en `http://127.0.0.1:4173`):
- **Responsive (5 viewports):** `360×800`, `390×844`, `768×1024`, `1024×768` y `1440×900 px` con `scrollWidth <= innerWidth` (0 desbordamiento horizontal), menú móvil ≥ 44×44 px y 0 errores de consola.
- **Accesibilidad automatizada (`axe-core` WCAG 2.0/2.1/2.2 A y AA + `prefers-reduced-motion: reduce`):** **0 violaciones** en todas las rutas públicas, modal de privacidad, modo claro/oscuro, ruta protegida bloqueada y 404 (tras corregir 2 violaciones reales `label-content-name-mismatch` y `scrollable-region-focusable`). *(Nota: las pruebas automatizadas no sustituyen la auditoría manual completa con lectores de pantalla planificada en Fase 8).*
- **Privacidad y seguridad:** 0 llamadas a `getUserMedia`, 0 peticiones de red externas, bloqueo de las 8 rutas protegidas y 0 datos personales almacenados.
- **Evidencias visuales reales:** 10 capturas PNG guardadas en `documentacion/evidencias/entrega_1_1/`.

---

## 10. Estado de la Compuerta Temprana 3.1 (Revisado)

| ID | Aspecto | Estado actual |
|---|---|---|
| `G31-01` | Disponibilidad de datasets públicos LSEC | **Pendiente** (inspección directa de Zenodo diferida hasta autorización) |
| `G31-02` | Licencias de uso, derechos sobre muestras y restricciones legales | **Verificación parcial** (CC BY 4.0 solo confirmada en metadatos Zenodo; pendientes: archivo `LICENSE`, derechos de firmantes, compatibilidad LSEC estática, autorización de entrenamiento y revisión LOPDP; diccionarios CONADIS/FENASEC estrictamente referencia educativa) |
| `G31-03` | Compatibilidad lingüística (LSEC estática) | **Pendiente** |
| `G31-04` | Identificación de participantes en fuentes públicas | **Pendiente** (aplica `RN16` si no existe ID de firmante) |
| `G31-05` | Validación del vocabulario preliminar (25 señas) por `ESP01` | **Bloqueado** (requiere especialista acreditado) |
| `G31-06` | Validación jurídica LOPDP (Ecuador) | **Bloqueado** (aviso de privacidad en borrador) |
| `G31-07` | Responsable del Tratamiento | **Bloqueado** (definición institucional pendiente) |

---

## 11. Limitaciones y Riesgos Pendientes

1. Sin backend Supabase, sin base de datos ni autenticación real (planificados para Entregas 1.2 y 1.3).
2. Sin cámara real, MediaPipe ni inferencia ONNX (Fases 2, 4 y 5).
3. Sin Service Worker ni operación offline validada (Fase 7).
4. Sin evaluación manual completa de accesibilidad WCAG 2.2 AA con lectores de pantalla ni validación visual automatizada en Chrome por bloqueo de `DevToolsActivePort`.
5. `npm audit` reportó 3 vulnerabilidades en dependencias transitivas de desarrollo durante `npm install` (ninguna expuesta en el bundle de producción React/Router/Lucide); conviene revisarlas con `npm audit` al estabilizar el entorno en Entrega 1.2.

---

## 12. Instrucciones de Ejecución Local

```bash
npm install
npm run dev
```

Abrir en el navegador: `http://localhost:5173/`

Comandos de verificación:
- `npm run typecheck` – Verificación estricta de TypeScript.
- `npm run lint` – Análisis estático ESLint + `jsx-a11y`.
- `npm run format:check` – Verificación de formato Prettier.
- `npm run test` – Suite unitaria e integración (Vitest + Testing Library).
- `npm run build` – Compilación de producción en `dist/`.
