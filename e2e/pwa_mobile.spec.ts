import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/**
 * SUITE PLAYWRIGHT E2E – PWA INSTALABLE Y ADAPTACIÓN MÓVIL (PROMPT 14).
 *
 * LIMITACIÓN EXPLÍCITA:
 * Ejecuta pruebas reales en Chromium sobre viewports móviles (360, 390, 414 y 430 px) con
 * dispositivo de cámara simulado (--use-fake-device-for-media-stream). Verifica manifiesto,
 * iconos PNG, Service Worker, activos MediaPipe, ausencia de desbordamiento horizontal,
 * objetivos táctiles y liberación de cámara al salir; NO sustituye la instalación ni la prueba
 * física en teléfonos reales Android e iOS sobre HTTPS.
 */

const MOBILE_VIEWPORTS = [
  { name: '360x800', width: 360, height: 800 },
  { name: '390x844', width: 390, height: 844 },
  { name: '414x896', width: 414, height: 896 },
  { name: '430x932', width: 430, height: 932 },
] as const;

const EVIDENCE_DIR = resolve(process.cwd(), 'documentacion/evidencias/pwa_movil');

test.use({
  permissions: ['camera'],
  launchOptions: {
    args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
  },
});

declare global {
  interface Window {
    __SIGNA_MOBILE_TRACKS__?: MediaStreamTrack[];
    __SIGNA_MOBILE_GUM__?: Array<{ hasAudio: boolean; hasVideo: boolean }>;
  }
}

test.describe('PROMPT 14 – PWA móvil, recursos estáticos y liberación de cámara', () => {
  test('1. Sirve manifest.webmanifest, iconos PNG, Service Worker y activos locales MediaPipe', async ({
    page,
    request,
  }) => {
    const manifestRes = await request.get('/manifest.webmanifest');
    expect(manifestRes.status()).toBe(200);
    const manifest = (await manifestRes.json()) as {
      display: string;
      icons: Array<{ src: string; sizes: string; type: string }>;
    };
    expect(manifest.display).toBe('standalone');
    expect(manifest.icons.some((i) => i.src === '/icons/icon-192.png')).toBe(true);
    expect(manifest.icons.some((i) => i.src === '/icons/icon-512.png')).toBe(true);

    for (const assetPath of [
      '/icons/icon-192.png',
      '/icons/icon-512.png',
      '/icons/icon-512-maskable.png',
      '/icons/apple-touch-icon.png',
      '/sw.js',
      '/mediapipe/models/hand_landmarker.task',
      '/mediapipe/wasm/vision_wasm_internal.wasm',
    ]) {
      const res = await request.get(assetPath);
      expect(res.status(), `Fallo al servir ${assetPath}`).toBe(200);
    }

    // Registro real del Service Worker en compilación de producción (vite preview)
    await page.goto('/');
    const swRegistered = await page.evaluate(async () => {
      if (!('serviceWorker' in navigator)) return false;
      const reg = await navigator.serviceWorker.ready;
      return Boolean(reg.active);
    });
    expect(swRegistered).toBe(true);
  });

  test('2. Valida diseño móvil sin desbordamiento en 360, 390, 414 y 430 px, accesibilidad, cámara y captura evidencias', async ({
    page,
  }) => {
    mkdirSync(EVIDENCE_DIR, { recursive: true });

    await page.addInitScript(() => {
      window.__SIGNA_MOBILE_TRACKS__ = [];
      window.__SIGNA_MOBILE_GUM__ = [];
      if (navigator.mediaDevices?.getUserMedia) {
        const original = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
        navigator.mediaDevices.getUserMedia = async (constraints?: MediaStreamConstraints) => {
          window.__SIGNA_MOBILE_GUM__?.push({
            hasAudio: Boolean(constraints?.audio),
            hasVideo: Boolean(constraints?.video),
          });
          const stream = await original(constraints);
          window.__SIGNA_MOBILE_TRACKS__?.push(...stream.getTracks());
          return stream;
        };
      }
    });

    for (const vp of MOBILE_VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      await page.goto('/', { waitUntil: 'networkidle' });
      const homeOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(homeOverflow, `Desbordamiento en / (${vp.name})`).toBe(false);

      if (vp.width === 360) {
        await page.screenshot({
          path: resolve(EVIDENCE_DIR, '01_inicio_360px.png'),
          fullPage: true,
        });
      }

      await page.goto('/reconocimiento', { waitUntil: 'networkidle' });
      const dialog = page.getByRole('dialog');
      if (await dialog.isVisible()) {
        await page.getByRole('button', { name: /Entiendo y continuar/i }).click();
      }

      const recOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(recOverflow, `Desbordamiento en /reconocimiento (${vp.name})`).toBe(false);

      // Objetivo táctil >= 44 px en Activar cámara
      const startBtn = page.getByRole('button', { name: /^Activar cámara$/i });
      const box = await startBtn.boundingBox();
      expect(box?.height ?? 0, `Botón pequeño en ${vp.name}`).toBeGreaterThanOrEqual(44);

      if (vp.width === 390) {
        await page.screenshot({
          path: resolve(EVIDENCE_DIR, '02_reconocimiento_390px_vertical.png'),
          fullPage: true,
        });

        // Menú móvil desplegado
        await page.getByRole('button', { name: /Abrir menú de navegación/i }).click();
        await page.screenshot({
          path: resolve(EVIDENCE_DIR, '04_menu_movil_390px.png'),
        });
        await page.getByRole('button', { name: /Cerrar menú de navegación/i }).click();

        // Accesibilidad WCAG 2.2 AA en viewport móvil 390 px
        const axeResults = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(axeResults.violations).toEqual([]);
      }

      if (vp.width === 430) {
        await page.getByRole('button', { name: /Cambiar a modo oscuro/i }).click();
        await page.waitForTimeout(150);
        await page.screenshot({
          path: resolve(EVIDENCE_DIR, '03_reconocimiento_430px_oscuro.png'),
          fullPage: true,
        });
        await page.getByRole('button', { name: /Cambiar a modo claro/i }).click();
      }
    }

    // Cámara permanece apagada hasta acción voluntaria; luego se activa (audio: false) y se libera al salir
    const callsBefore = await page.evaluate(() => window.__SIGNA_MOBILE_GUM__ ?? []);
    expect(callsBefore).toHaveLength(0);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: /^Activar cámara$/i }).click();
    await expect(page.getByText('Cámara activa', { exact: true })).toBeVisible({ timeout: 10000 });

    const callsAfter = await page.evaluate(() => window.__SIGNA_MOBILE_GUM__ ?? []);
    expect(callsAfter).toHaveLength(1);
    expect(callsAfter[0]).toEqual({ hasAudio: false, hasVideo: true });

    // Al navegar fuera de /reconocimiento hacia /biblioteca, se liberan todas las pistas de cámara
    await page.getByRole('button', { name: /Abrir menú de navegación/i }).click();
    await page
      .locator('#mobile-navigation-drawer')
      .getByRole('link', { name: /Biblioteca/i })
      .click();
    await expect(page).toHaveURL(/\/biblioteca/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await expect
      .poll(async () =>
        page.evaluate(() => {
          const tracks = window.__SIGNA_MOBILE_TRACKS__ ?? [];
          return tracks.length > 0 && tracks.every((track) => track.readyState === 'ended');
        }),
      )
      .toBe(true);
  });
});
