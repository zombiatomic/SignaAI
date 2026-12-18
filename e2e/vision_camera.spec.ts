import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * SUITE PLAYWRIGHT E2E – PRIVACIDAD MÍNIMA, CÁMARA Y VISIÓN LOCAL CON MEDIAPIPE.
 *
 * LIMITACIÓN EXPLÍCITA:
 * Utiliza dispositivos multimedia simulados de Chromium (--use-fake-device-for-media-stream).
 * Demuestra el ciclo de vida real del navegador, permisos, carga local de WASM/.task sin CDN,
 * ausencia de micrófono y liberación de pistas; NO demuestra precisión física real de MediaPipe
 * con una mano humana (pendiente de comprobación manual con cámara física).
 */

test.use({
  permissions: ['camera'],
  launchOptions: {
    args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
  },
});

declare global {
  interface Window {
    __SIGNA_GUM_CALLS__?: Array<{ hasAudio: boolean; hasVideo: boolean }>;
    __SIGNA_ACTIVE_TRACKS__?: MediaStreamTrack[];
  }
}

test.describe('Fase 2 – Privacidad mínima, ciclo de vida de cámara y MediaPipe local', () => {
  test('1. Activa cámara solo por acción voluntaria, carga MediaPipe local sin CDN, pausa, reanuda y detiene liberando pistas', async ({
    page,
  }) => {
    const externalRequests: string[] = [];
    const localMediaPipeRequests: string[] = [];

    page.on('request', (req) => {
      const url = req.url();
      if (url.startsWith('http://127.0.0.1:4173/mediapipe/')) {
        localMediaPipeRequests.push(url);
      } else if (
        !url.startsWith('http://127.0.0.1:4173') &&
        !url.startsWith('data:') &&
        !url.startsWith('blob:')
      ) {
        externalRequests.push(url);
      }
    });

    await page.addInitScript(() => {
      window.__SIGNA_GUM_CALLS__ = [];
      window.__SIGNA_ACTIVE_TRACKS__ = [];
      if (navigator.mediaDevices?.getUserMedia) {
        const original = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
        navigator.mediaDevices.getUserMedia = async (constraints?: MediaStreamConstraints) => {
          window.__SIGNA_GUM_CALLS__?.push({
            hasAudio: Boolean(constraints?.audio),
            hasVideo: Boolean(constraints?.video),
          });
          const stream = await original(constraints);
          window.__SIGNA_ACTIVE_TRACKS__?.push(...stream.getTracks());
          return stream;
        };
      }
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/reconocimiento');

    // Modal de privacidad obligatorio y sin registro
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: /Entiendo y continuar/i }).click();

    // Aviso obligatorio visible y cero activación automática
    await expect(
      page.getByText(
        /Procesamiento de video local\. Signa AI no graba ni envía las imágenes de tu cámara\./i,
      ),
    ).toBeVisible();
    await expect(page.getByText(/Reconocimiento de señas pendiente/i)).toBeVisible();
    await expect(page.getByText(/Reconocimiento de señas pendiente/i)).toBeVisible();
    await expect(
      page.getByText(/El modelo de reconocimiento de señas todavía no está integrado\./i),
    ).toBeVisible();
    await expect(page.getByTestId('feature-extraction-status')).toContainText(
      /Cámara desactivada/i,
    );
    await expect(page.getByTestId('feature-vector-dimension')).toContainText('133 float32');

    const callsBeforeClick = await page.evaluate(() => window.__SIGNA_GUM_CALLS__ ?? []);
    expect(callsBeforeClick).toHaveLength(0);

    // Activación voluntaria de cámara
    await page.getByRole('button', { name: /^Activar cámara$/i }).click();
    await expect(page.getByText('Cámara activa', { exact: true })).toBeVisible({ timeout: 10000 });

    // Esperar a que MediaPipe inicialice (GPU o fallback CPU) desde /mediapipe/
    await expect(page.getByText(/Detector activo/i)).toBeVisible({ timeout: 20000 });

    // Confirmar solicitud exclusiva de video (audio: false) y recursos locales sin CDN
    const callsAfterStart = await page.evaluate(() => window.__SIGNA_GUM_CALLS__ ?? []);
    expect(callsAfterStart).toHaveLength(1);
    expect(callsAfterStart[0]).toEqual({ hasAudio: false, hasVideo: true });
    expect(
      localMediaPipeRequests.some((u) => u.includes('/mediapipe/models/hand_landmarker.task')),
    ).toBe(true);
    expect(localMediaPipeRequests.some((u) => u.includes('/mediapipe/wasm/'))).toBe(true);
    expect(externalRequests).toEqual([]);

    // Esperar al menos un fotograma procesado para verificar que las métricas reales se actualizan
    await expect(page.getByTestId('metric-processing-ms')).not.toHaveText('—', { timeout: 10000 });

    // Verificar accesibilidad automatizada con cámara activa
    const axeResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(axeResults.violations).toEqual([]);

    // Pausar debe liberar las pistas activas
    await page.getByRole('button', { name: /^Pausar$/i }).click();
    await expect(page.getByRole('heading', { level: 2, name: /Cámara en pausa/i })).toBeVisible();

    const allEndedAfterPause = await page.evaluate(() =>
      (window.__SIGNA_ACTIVE_TRACKS__ ?? []).every((track) => track.readyState === 'ended'),
    );
    expect(allEndedAfterPause).toBe(true);

    // Reanudar voluntariamente
    await page.getByRole('button', { name: /^Reanudar$/i }).click();
    await expect(page.getByText('Cámara activa', { exact: true })).toBeVisible({ timeout: 10000 });

    // Detener libera todas las pistas
    await page.getByRole('button', { name: /^Detener$/i }).click();
    await expect(page.getByRole('heading', { level: 2, name: /Cámara inactiva/i })).toBeVisible();

    const allEndedAfterStop = await page.evaluate(() =>
      (window.__SIGNA_ACTIVE_TRACKS__ ?? []).every((track) => track.readyState === 'ended'),
    );
    expect(allEndedAfterStop).toBe(true);

    // Ninguna solicitud externa no autorizada durante todo el ciclo
    expect(externalRequests).toEqual([]);
  });

  test('2. Muestra error accesible cuando el navegador rechaza el permiso de cámara', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'mediaDevices', {
        configurable: true,
        value: {
          getUserMedia: async () => {
            const err = new Error('Permission denied');
            err.name = 'NotAllowedError';
            throw err;
          },
          enumerateDevices: async () => [],
        },
      });
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/reconocimiento');
    await page.getByRole('button', { name: /Entiendo y continuar/i }).click();
    await page.getByRole('button', { name: /^Activar cámara$/i }).click();

    await expect(page.getByRole('alert')).toContainText(/Permiso de cámara rechazado/i);
    await expect(
      page.getByRole('button', { name: /Confirmar y agregar al mensaje/i }),
    ).toBeDisabled();

    // Comprobar ausencia de desbordamiento horizontal en móvil (390 px)
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
  });
});
