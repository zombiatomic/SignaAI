# 31. Adaptación PWA Móvil y Preparación para Despliegue Web en Vercel

**Proyecto:** Signa AI – *Conectando personas, eliminando barreras.*  
**Repositorio GitHub:** https://github.com/zombiatomic/SignaAI  
**Línea base:** Commit `bd92d12`  
**Fecha:** `2026-12-19`  
**Alcance:** Completar instalabilidad PWA para Android e iOS, optimizar la experiencia de cámara en pantallas móviles verticales (`360–430 px`) y configurar el despliegue HTTPS mediante Vercel *(conservando intactos el clasificador geométrico `A, E, I, O, U, L`, el contrato `signa_lsec_features_v2` de `132 float32`, MediaPipe local, Supabase y la Compuerta Temprana 3.1 **BLOQUEADA**)*.

---

## 1. Diagnóstico Inicial (Estado Previo en `bd92d12`)

- **Ya existente:** `public/manifest.webmanifest` básico con `display: "standalone"`, `index.html` con meta `apple-mobile-web-app-capable`, diseño responsive Tailwind CSS, `cameraController.ts` con verificación de contexto seguro HTTPS y `audio: false`, y activos locales de MediaPipe en `public/mediapipe/`.
- **Brechas detectadas y corregidas:**
  1. El manifiesto solo listaba iconos SVG y `apple-touch-icon` apuntaba a un SVG (Android Chrome e iOS Safari requieren iconos **PNG** para instalación confiable).
  2. No existía Service Worker versionado ni botón/guía de instalación PWA (`beforeinstallprompt` para Android/Chromium e instrucciones manuales para iOS Safari).
  3. El visor de cámara usaba `aspect-video` (16:9) también en pantallas verticales pequeñas y `startCamera()` no priorizaba `facingMode: { ideal: 'user' }` (cámara frontal) al abrir por primera vez.
  4. Faltaba `vercel.json` para navegación directa a rutas SPA (`/reconocimiento`, `/biblioteca`, etc.) y cabeceras MIME explícitas de `.wasm`, `.task` y `manifest.webmanifest`.

---

## 2. Cambios Implementados

### 2.1 Instalación PWA (Android e iOS)
- **Iconos PNG generados fielmente desde `public/favicon.svg`:**
  - `public/icons/icon-192.png` (`192×192`, `purpose: "any"`)
  - `public/icons/icon-512.png` (`512×512`, `purpose: "any"`)
  - `public/icons/icon-512-maskable.png` (`512×512`, fondo completo violeta-índigo con zona segura, `purpose: "maskable"`)
  - `public/icons/apple-touch-icon.png` (`180×180`, compatible con pantalla de inicio de iOS Safari)
- **Manifiesto y HTML:** actualizados [`public/manifest.webmanifest`](../public/manifest.webmanifest) (`id: "/"`, `display: "standalone"`, PNGs + respaldo SVG) e [`index.html`](../index.html) (`viewport-fit=cover`, `mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style`, `apple-touch-icon` PNG).
- **Instalación contextual:** creados [`usePwaInstall.ts`](../src/hooks/usePwaInstall.ts) y [`PwaInstallButton.tsx`](../src/components/pwa/PwaInstallButton.tsx) integrados discretamente en [`Navbar.tsx`](../src/components/layout/Navbar.tsx) (dispara `beforeinstallprompt` en Android/Chromium; abre modal accesible paso a paso en iOS Safari; se oculta automáticamente en modo `standalone`).
- **Service Worker versionado y seguro:** creados [`public/sw.js`](../public/sw.js) (`signa-ai-shell-v1`) y [`src/services/pwa.ts`](../src/services/pwa.ts) registrado en [`src/main.tsx`](../src/main.tsx) solo en producción (`import.meta.env.PROD`). Solo almacena en caché el shell estático y `/assets/*`, `/icons/*`, `/mediapipe/*` del mismo origen; **nunca** guarda peticiones cross-origin (Supabase), cabeceras `Authorization`, métodos no-GET, fotogramas, imágenes personales, landmarks ni credenciales. *(No se declara funcionamiento offline completo universal sin comprobación física).*

### 2.2 Adaptación Móvil
- **Cámara frontal priorizada y respaldo seguro:** [`useCameraController.ts`](../src/hooks/useCameraController.ts) solicita `{ video: { facingMode: { ideal: 'user' } }, audio: false }` en la activación inicial, manteniendo el respaldo automático a `{ video: true, audio: false }` ante `OverconstrainedError` y la conmutación frontal/trasera (`switchCamera`) cuando existen múltiples cámaras.
- **Liberación reforzada:** se agregó escucha del evento `pagehide` junto a `visibilitychange` y desmontaje del componente para garantizar la detención de pistas de cámara al salir del reconocimiento en navegadores móviles iOS/Android.
- **Visor vertical en móvil:** [`CameraVisionPanel.tsx`](../src/features/recognition/CameraVisionPanel.tsx) aplica `aspect-[3/4] max-h-[60vh] sm:aspect-video sm:max-h-none` y botones táctiles `>= 44 px` sin rediseñar la interfaz.

### 2.3 Configuración de Despliegue en Vercel
- Creado [`vercel.json`](../vercel.json) (`framework: "vite"`, `buildCommand: "npm run build"`, `outputDirectory: "dist"`), reescritura SPA excluyendo explícitamente `/assets/`, `/mediapipe/`, `/icons/`, `/favicon.svg`, `/manifest.webmanifest` y `/sw.js`, cabeceras MIME `application/wasm` para `.wasm` y `application/octet-stream` para `.task`, `no-cache` para `/sw.js` y `Permissions-Policy: camera=(self), microphone=()`.
- Funciona íntegramente sin configurar variables de entorno de Supabase.

---

## 3. Verificación Automatizada vs. Comprobación Física Pendiente

### 3.1 Pruebas automatizadas ejecutadas *(sintéticas y Chromium simulado)*
- `npm run typecheck`: **0 errores**.
- `npm run lint`: **0 errores y 0 advertencias**.
- `npm run format:check`: **100 % conforme**.
- `npm run test` (Vitest `4.1.12`): **`80/80` pruebas aprobadas** en `12/12` archivos (incluyendo `6` nuevas pruebas en [`PwaAndMobile.test.tsx`](../src/tests/PwaAndMobile.test.tsx)).
- `npm run build`: **compilación exitosa** (`dist/`, `0` nuevas dependencias).
- `npm run test:e2e` (Playwright Chromium + `@axe-core/playwright`): **`9/9` pruebas aprobadas** (incluyendo `2` nuevas pruebas en [`pwa_mobile.spec.ts`](../e2e/pwa_mobile.spec.ts): HTTP `200` de manifiesto/iconos PNG/`sw.js`/WASM/`.task`, registro real de Service Worker, `0` desbordamiento horizontal en **`360`, `390`, `414` y `430 px`**, botones `>= 44 px`, `0` violaciones WCAG 2.2 AA en móvil y liberación de pistas de cámara al navegar fuera de `/reconocimiento`).
- Evidencias visuales móviles guardadas en `documentacion/evidencias/pwa_movil/`: `01_inicio_360px.png`, `02_reconocimiento_390px_vertical.png`, `03_reconocimiento_430px_oscuro.png` y `04_menu_movil_390px.png`.

### 3.2 Comprobaciones pendientes en teléfonos físicos *(NO sustituidas por pruebas automatizadas)*
- Instalación real desde Android Chrome/Edge y desde iOS Safari sobre HTTPS (`https://*.vercel.app`).
- Comportamiento real de cámara frontal/trasera, FPS reales de MediaPipe y voces de `speechSynthesis` en hardware móvil físico.
- Comprobación real de apertura en modo `standalone` y reconexión/comportamiento sin red.
