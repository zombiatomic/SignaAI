import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const EVIDENCE_DIR = 'documentacion/evidencias/refinamiento_visual';

const RESPONSIVE_VIEWPORTS = [
  { name: '360x800', width: 360, height: 800, isMobile: true },
  { name: '390x844', width: 390, height: 844, isMobile: true },
  { name: '768x1024', width: 768, height: 1024, isMobile: true },
  { name: '1024x768', width: 1024, height: 768, isMobile: false },
  { name: '1440x900', width: 1440, height: 900, isMobile: false },
] as const;

const PROTECTED_PATHS = [
  '/aprendiz',
  '/especialista',
  '/especialista/dataset',
  '/especialista/validacion',
  '/admin',
  '/admin/modelos',
  '/admin/metricas',
  '/admin/usuarios',
] as const;

declare global {
  interface Window {
    __SIGNA_MEDIA_CALLS__?: number;
  }
}

test.describe('Validación Final Entrega 1.1 – Playwright Chromium + axe-core', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.__SIGNA_MEDIA_CALLS__ = 0;
      const originalMedia = navigator.mediaDevices;
      const proxyMedia = {
        ...(originalMedia ?? {}),
        getUserMedia: () => {
          window.__SIGNA_MEDIA_CALLS__ = (window.__SIGNA_MEDIA_CALLS__ ?? 0) + 1;
          return Promise.reject(new Error('getUserMedia no permitido en Entrega 1.1'));
        },
      };
      Object.defineProperty(navigator, 'mediaDevices', {
        configurable: true,
        value: proxyMedia,
      });
    });
  });

  test('1. Pruebas responsive reales en 5 viewports (360 a 1440 px) sin desbordamiento horizontal', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const externalRequests: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));
    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith('http://127.0.0.1:4173') && !url.startsWith('data:')) {
        externalRequests.push(url);
      }
    });

    for (const vp of RESPONSIVE_VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      // Inicio (modo claro)
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

      const homeMetrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        bodyHeight: document.body.scrollHeight,
      }));
      expect(
        homeMetrics.scrollWidth,
        `Desbordamiento horizontal en / (${vp.name}): scrollWidth=${homeMetrics.scrollWidth} > innerWidth=${homeMetrics.innerWidth}`,
      ).toBeLessThanOrEqual(homeMetrics.innerWidth);

      // Verificación de menú móvil vs escritorio
      const mobileMenuBtn = page.getByRole('button', { name: /Abrir menú de navegación/i });
      if (vp.isMobile) {
        await expect(mobileMenuBtn).toBeVisible();
        const box = await mobileMenuBtn.boundingBox();
        expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
        expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
      } else {
        await expect(page.getByRole('navigation', { name: 'Navegación principal' })).toBeVisible();
      }

      // Modal de privacidad y vista de reconocimiento en el mismo viewport
      await page.goto('/reconocimiento');
      const dialog = page.getByRole('dialog');
      if (await dialog.isVisible()) {
        const modalMetrics = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        expect(
          modalMetrics.scrollWidth,
          `Desbordamiento en modal privacidad (${vp.name})`,
        ).toBeLessThanOrEqual(modalMetrics.innerWidth);

        await page.getByRole('button', { name: /Entiendo y continuar/i }).click();
      }

      await expect(page.getByRole('heading', { level: 2, name: /Cámara inactiva/i })).toBeVisible();
      const recMetrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(
        recMetrics.scrollWidth,
        `Desbordamiento horizontal en /reconocimiento (${vp.name})`,
      ).toBeLessThanOrEqual(recMetrics.innerWidth);
    }

    const mediaCalls = await page.evaluate(() => window.__SIGNA_MEDIA_CALLS__ ?? 0);
    expect(mediaCalls).toBe(0);
    expect(consoleErrors).toEqual([]);
    expect(externalRequests).toEqual([]);
  });

  test('2. Validación estricta del modal de privacidad (Escape, rechazo, aceptación, foco y cero PII)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/reconocimiento');

    const dialog = page.getByRole('dialog', {
      name: /Aviso de privacidad preliminar – Signa AI/i,
    });
    await expect(dialog).toBeVisible();

    // Foco inicial debe residir dentro del modal
    const focusInsideBeforeTab = await page.evaluate(() => {
      const dlg = document.querySelector('[role="dialog"]');
      return Boolean(dlg && dlg.contains(document.activeElement));
    });
    expect(focusInsideBeforeTab).toBe(true);

    // Navegación con Tab permanece dentro del modal
    await page.keyboard.press('Tab');
    const focusInsideAfterTab = await page.evaluate(() => {
      const dlg = document.querySelector('[role="dialog"]');
      return Boolean(dlg && dlg.contains(document.activeElement));
    });
    expect(focusInsideAfterTab).toBe(true);

    // Cierre mediante Escape SIN registrar aceptación ni exponer reconocimiento
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await expect(page.getByText(/Aviso de privacidad pendiente de confirmación/i)).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 2, name: /Cámara inactiva/i }),
    ).not.toBeVisible();

    const storageAfterEscape = await page.evaluate(() => ({
      session: window.sessionStorage.getItem('signa-ai-privacy-notice-draft'),
      localKeys: Object.keys(window.localStorage),
    }));
    expect(storageAfterEscape.session).toBeNull();
    expect(storageAfterEscape.localKeys).toEqual(['signa-ai-theme']);

    // Reabrir y rechazar
    await page.getByRole('button', { name: /Abrir aviso de privacidad/i }).click();
    await expect(dialog).toBeVisible();
    await page.getByRole('button', { name: /Rechazar y volver/i }).click();
    await expect(page.getByText(/Área de reconocimiento en pausa/i)).toBeVisible();

    // Reabrir y aceptar explícitamente (sin activar cámara)
    await page.getByRole('button', { name: /Volver a leer aviso de privacidad/i }).click();
    await page.getByRole('button', { name: /Entiendo y continuar/i }).click();
    await expect(dialog).not.toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Cámara inactiva/i })).toBeVisible();

    const mediaCalls = await page.evaluate(() => window.__SIGNA_MEDIA_CALLS__ ?? 0);
    expect(mediaCalls).toBe(0);
  });

  test('3. Auditoría automatizada de accesibilidad con axe-core (WCAG 2.0/2.1/2.2 A y AA) y reduced-motion', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

    // Emular prefers-reduced-motion: reduce y verificar que no haya errores
    await page.emulateMedia({ reducedMotion: 'reduce' });

    const routesToAudit = [
      '/',
      '/biblioteca',
      '/aprender',
      '/privacidad',
      '/acerca-de',
      '/login',
      '/registro',
      '/admin',
      '/ruta-inexistente-404',
    ];

    for (const route of routesToAudit) {
      await page.goto(route);
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      const results = await new AxeBuilder({ page }).withTags(tags).analyze();
      expect(
        results.violations,
        `Violaciones axe-core en ${route} (modo claro): ${JSON.stringify(results.violations, null, 2)}`,
      ).toEqual([]);
    }

    // Auditar /reconocimiento con modal abierto y aceptado en modo claro y modo oscuro
    await page.goto('/reconocimiento');
    await expect(page.getByRole('dialog')).toBeVisible();
    const modalAxe = await new AxeBuilder({ page }).withTags(tags).analyze();
    expect(
      modalAxe.violations,
      `Violaciones axe-core en Modal Privacidad: ${JSON.stringify(modalAxe.violations, null, 2)}`,
    ).toEqual([]);

    await page.getByRole('button', { name: /Entiendo y continuar/i }).click();
    const recLightAxe = await new AxeBuilder({ page }).withTags(tags).analyze();
    expect(
      recLightAxe.violations,
      `Violaciones axe-core en /reconocimiento (claro): ${JSON.stringify(recLightAxe.violations, null, 2)}`,
    ).toEqual([]);

    // Cambiar a modo oscuro y volver a auditar contraste y accesibilidad
    await page
      .getByRole('button', { name: /Cambiar a modo oscuro/i })
      .first()
      .click();
    await expect(page.locator('html')).toHaveClass(/dark/);

    const recDarkAxe = await new AxeBuilder({ page }).withTags(tags).analyze();
    expect(
      recDarkAxe.violations,
      `Violaciones axe-core en /reconocimiento (oscuro): ${JSON.stringify(recDarkAxe.violations, null, 2)}`,
    ).toEqual([]);

    await page.goto('/');
    const homeDarkAxe = await new AxeBuilder({ page }).withTags(tags).analyze();
    expect(
      homeDarkAxe.violations,
      `Violaciones axe-core en / (oscuro): ${JSON.stringify(homeDarkAxe.violations, null, 2)}`,
    ).toEqual([]);

    // Verificar SkipLink por teclado
    await page.keyboard.press('Tab');
    const focusedText = await page.evaluate(() => document.activeElement?.textContent?.trim());
    expect(focusedText).toBe('Saltar al contenido principal');
  });

  test('4. Validación de bloqueo de las 8 rutas protegidas y cero peticiones externas', async ({
    page,
  }) => {
    const externalRequests: string[] = [];
    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith('http://127.0.0.1:4173') && !url.startsWith('data:')) {
        externalRequests.push(url);
      }
    });

    for (const protectedPath of PROTECTED_PATHS) {
      await page.goto(protectedPath);
      await expect(page.getByRole('alert')).toBeVisible();
      await expect(page.getByText(/Ruta protegida bloqueada/i)).toBeVisible();
    }

    expect(externalRequests).toEqual([]);
  });

  test('5. Generación de las 10 capturas PNG reales actualizadas en documentacion/evidencias/refinamiento_visual/', async ({
    page,
  }) => {
    // 1. Página de inicio en escritorio (1440x900)
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.screenshot({ path: `${EVIDENCE_DIR}/01_inicio_escritorio.png`, fullPage: true });

    // 2. Página de inicio en móvil (390x844)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.screenshot({ path: `${EVIDENCE_DIR}/02_inicio_movil.png`, fullPage: true });

    // 3. Modal de privacidad (1440x900)
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/reconocimiento');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.screenshot({ path: `${EVIDENCE_DIR}/03_modal_privacidad.png` });

    // 4. Página de reconocimiento en modo claro (1440x900)
    await page.getByRole('button', { name: /Entiendo y continuar/i }).click();
    await expect(page.getByRole('heading', { level: 2, name: /Cámara inactiva/i })).toBeVisible();
    await page.screenshot({ path: `${EVIDENCE_DIR}/04_reconocimiento_claro.png`, fullPage: true });

    // 5. Reconocimiento en modo oscuro (1440x900) + verificar persistencia al recargar
    await page
      .getByRole('button', { name: /Cambiar a modo oscuro/i })
      .first()
      .click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.screenshot({ path: `${EVIDENCE_DIR}/05_reconocimiento_oscuro.png`, fullPage: true });

    // 6. Inicio en modo oscuro (1440x900)
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.screenshot({ path: `${EVIDENCE_DIR}/06_inicio_oscuro.png`, fullPage: true });

    // Volver a modo claro para las capturas 7-10
    await page
      .getByRole('button', { name: /Cambiar a modo claro/i })
      .first()
      .click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);

    // 7. Biblioteca de señas
    await page.goto('/biblioteca');
    await page.screenshot({ path: `${EVIDENCE_DIR}/07_biblioteca_senas.png`, fullPage: true });

    // 8. Modo aprendizaje
    await page.goto('/aprender');
    await page.screenshot({ path: `${EVIDENCE_DIR}/08_modo_aprendizaje.png`, fullPage: true });

    // 9. Inicio de sesión
    await page.goto('/login');
    await page.screenshot({ path: `${EVIDENCE_DIR}/09_inicio_sesion.png`, fullPage: true });

    // 10. Acerca de (detalles técnicos y Compuerta 3.1)
    await page.goto('/acerca-de');
    await page.screenshot({ path: `${EVIDENCE_DIR}/10_acerca_de_tecnico.png`, fullPage: true });
  });
});
