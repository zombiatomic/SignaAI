/**
 * Registra el Service Worker versionado únicamente en compilaciones de producción
 * cuando el navegador soporta la API y se ejecuta en un contexto seguro (HTTPS o localhost).
 */
export async function registerSignaServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (
    typeof window === 'undefined' ||
    typeof navigator === 'undefined' ||
    !('serviceWorker' in navigator)
  ) {
    return null;
  }

  const isLocalhost =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname === '[::1]';

  if (!window.isSecureContext && !isLocalhost) {
    return null;
  }

  try {
    return await navigator.serviceWorker.register('/sw.js', { scope: '/' });
  } catch {
    return null;
  }
}
