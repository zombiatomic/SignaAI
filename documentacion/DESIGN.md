# Sistema de Diseño Visual y Accesibilidad (`DESIGN.md`) – Signa AI

**Proyecto:** Signa AI · *Conectando personas, eliminando barreras.*  
**Línea base documentada:** Commit `ae98759` (Entrega 1.1 validada + Refinamiento visual aprobado).  
**Relación con Fase 0:** Documenta el sistema visual **realmente implementado** en `src/styles/tokens.css`, `src/styles/index.css` y `src/components/`. Registra la evolución oficial desde la propuesta preliminar de [12_diseno_ux_ui_accesibilidad.md](12_diseno_ux_ui_accesibilidad.md) (`#5B21B6`/`#1D4ED8` y rutas conceptuales) hacia la paleta aprobada en Entrega 1.1 (`#6D28D9`/`#4F46E5`, modo claro/oscuro persistido y rutas oficiales en `src/config/routes.ts`).

---

## 1. Identidad Visual y Logotipo

- **Logotipo original (`src/assets/SignaLogo.tsx` y `public/favicon.svg`):** Emblema geométrico SVG propio con gradiente lineal de violeta (`#6D28D9`) a índigo (`#4F46E5`), silueta estilizada de mano abierta con tres nodos de referencia y onda de comunicación inclusiva. Incluye wordmark **Signa AI** y subtítulo `LSEC · Ecuador`.
- **Ilustración conceptual del Hero (`src/assets/HandLandmarksIllustration.tsx`):** SVG puro + CSS con 21 nodos de referencia conectados en violeta/índigo sobre fondo oscuro `slate-950`, con leyenda explícita de carácter conceptual (*no representa una seña LSEC validada ni detección activa*).
- **Iconografía:** Librería uniforme **Lucide React** (`lucide-react@0.475.0`), siempre marcada `aria-hidden="true"` cuando acompaña texto o con etiqueta accesible cuando actúa sola.

---

## 2. Paleta de Colores y Tokens (`src/styles/tokens.css`)

Los tonos de texto sobre superficies claras y oscuras fueron ajustados para garantizar relación de contraste **≥ 4.5:1** en texto normal y **≥ 3:1** en componentes gráficos:

| Rol | Token CSS | Modo Claro | Modo Oscuro (`.dark`) | Uso principal |
|---|---|---|---|---|
| **Violeta principal** | `--signa-primary` | `#6D28D9` | `#7C3AED` | Botones primarios, acentos de marca, foco. |
| **Texto primario de marca** | `--signa-primary-text` | `#5B21B6` | `#DDD6FE` | Enlaces, pestañas activas, badges de marca. |
| **Índigo secundario** | `--signa-secondary` | `#4F46E5` | `#6366F1` | Acciones secundarias, énfasis educativo. |
| **Fondo general** | `--signa-bg` | `#F8FAFC` | `#0F172A` | Fondo base de página. |
| **Superficie / Tarjeta** | `--signa-surface` | `#FFFFFF` | `#1E293B` | Tarjetas, modales, barra de navegación. |
| **Superficie atenuada** | `--signa-surface-muted` | `#F1F5F9` | `#162033` | Fondos secundarios, pies de modal, estados vacíos. |
| **Texto principal** | `--signa-text-primary` | `#0F172A` | `#F8FAFC` | Encabezados y cuerpo principal. |
| **Texto secundario / atenuado** | `--signa-text-secondary` / `-muted` | `#334155` / `#475569` | `#E2E8F0` / `#CBD5E1` | Descripciones, etiquetas auxiliares. |
| **Éxito (Verde)** | `--signa-success-base` / `-text` | `#16A34A` / `#15803D` | `#22C55E` / `#86EFAC` | Confirmaciones, aviso revisado. |
| **Advertencia (Ámbar)** | `--signa-warning-base` / `-text` | `#D97706` / `#92400E` | `#F59E0B` / `#FDE68A` | Borrador jurídico, señas inciertas, funciones próximas. |
| **Error (Rojo)** | `--signa-error-base` / `-text` | `#DC2626` / `#B91C1C` | `#EF4444` / `#FECACA` | Errores de validación, rutas protegidas bloqueadas. |
| **Anillo de foco** | `--signa-focus-ring` | `#6D28D9` | `#C4B5FD` | `outline: 3px solid` con `outline-offset: 2px`. |

---

## 3. Tipografía, Espaciados, Radios y Movimiento

- **Tipografía (`--signa-font-sans`):** `'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif` (sin dependencia obligatoria de CDN externo, preparado para uso offline). Monoespaciada (`--signa-font-mono`) para códigos e indicadores técnicos en `/acerca-de`.
- **Jerarquía:** Exactamente un `<h1>` por vista (`text-2xl` a `text-5xl`), encabezados `<h2>` y `<h3>` ordenados semánticamente, interlineado base `1.6`.
- **Controles táctiles (`--signa-touch-target`):** Altura/anchura mínima **`44×44 px`** (`min-h-[44px]`) en botones, entradas, selectores, enlaces de acción y botón de menú móvil (superando el mínimo de `24×24 px` de WCAG 2.2 AA).
- **Radios y sombras:** `--signa-radius-sm` (`0.375rem`), `md` (`0.625rem`), `lg` (`1rem`), `full` (`9999px`) y sombras diferenciadas para modo claro y modo oscuro.
- **Movimiento reducido:** Bloque `@media (prefers-reduced-motion: reduce)` en `src/styles/index.css` que desactiva animaciones (`signa-animate-pulse-soft`, `signa-animate-float`) y transiciones prolongadas.

---

## 4. Modo Claro y Modo Oscuro

- **Gestión (`ThemeProvider` + `useTheme` + `ThemeToggle`):** Persistencia local en `localStorage` bajo la clave `signa-ai-theme` con detección inicial de `prefers-color-scheme: dark`.
- **Prevención de FOUC:** Script síncrono mínimo en `<head>` de `index.html` que aplica la clase `.dark` antes del primer pintado, eliminando destellos al recargar en modo oscuro.

---

## 5. Catálogo de Componentes Implementados

- **UI Base (`src/components/ui/`):** `Button` (variantes `primary`, `secondary`, `outline`, `ghost`, `danger`; tamaños `sm`, `md`, `lg`; `isLoading`), `Input` (`aria-invalid`, `aria-describedby`, alerta de error), `Select`, `Card` (con soporte opcional `interactive`), `Modal` (`useFocusTrap`, cierre `Escape`, región desplazable enfocable `tabIndex={0}`), `Badge`, `Alert`, `Spinner`, `EmptyState` (`headingAs`), `ErrorState` (`headingAs`), `ProgressBar` (`role="progressbar"`), `ThemeToggle`.
- **Layout (`src/components/layout/`):** `AppLayout`, `Navbar` (navegación escritorio + cajón móvil accesible `aria-expanded`), `Footer`, `Sidebar`, `PageHeader`.
- **Accesibilidad (`src/components/accessibility/`):** `SkipLink` (`#main-content`), `LiveRegion` (`aria-live`), `VisuallyHidden`.
- **Dominio (`src/features/`):** `CameraPlaceholder`, `ConfidenceIndicator`, `RecognitionResult`, `MessageComposer`, `PrivacyModal`, `PrivacyNoticeContent`, `AuthPendingNotice`, `LibraryPendingOverview`, `LearningModeOverview`, `Gate31StatusPanel`, `PlannedPipelineSummary`.

---

## 6. Diseño Responsive y Estados de Interfaz

- **Viewports verificados en Playwright Chromium (`scrollWidth <= innerWidth`):** `360×800`, `390×844`, `768×1024`, `1024×768` y `1440×900 px`.
- **Adaptación clave:** Hero de 2 columnas (`7/5`) en `lg+` y vertical en móvil/tableta; módulo de reconocimiento `7/5` (cámara + resultado) en `lg+` y columna única en móvil; navegación horizontal en `lg+` y cajón móvil con botón ≥ 44 px en `< 1024 px`.
- **Estados cubiertos en diseño:**
  - *Carga:* `Spinner` accesible con `role="status"` y texto `sr-only`; `Button isLoading` con `aria-busy`.
  - *Error:* `ErrorState` (`role="alert"`) y `Alert variant="error"` (usado en rutas protegidas bloqueadas y fallos de portapapeles).
  - *Vacío:* `EmptyState` (usado en biblioteca pendiente de validación `ESP01`, modo aprendizaje, aviso de privacidad rechazado/pendiente y 404).
  - *Desconexión (preparado para Fase 7):* Insignias semánticas (`Badge` + texto + ícono) sin depender solo del color; operación offline aún no activa.
  - *Cámara y reconocimiento:* Estados visuales explícitos `Cámara desactivada`, `Cámara inactiva`, `Sin detección activa`, `Seña desconocida o incierta` y `Nivel de confianza (Sin análisis activo / No disponible aún)`, con controles futuros deshabilitados y sin predicciones simuladas.

---

## 7. Accesibilidad (Objetivo WCAG 2.2 Nivel AA)

- **Verificado automáticamente (`axe-core` en Playwright):** 0 violaciones en reglas `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` en las rutas públicas, modal de privacidad, modo claro/oscuro, ruta bloqueada y 404; `eslint-plugin-jsx-a11y` con 0 errores.
- **Pendiente de verificación manual (Fase 8):** Pruebas completas con lectores de pantalla (NVDA/VoiceOver), navegación auditada por usuarios reales y evaluación de usabilidad con personas sordas usuarias de LSEC. **No se declara conformidad definitiva WCAG 2.2 AA todavía.**
