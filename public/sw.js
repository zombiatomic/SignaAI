/**
 * Service Worker versionado y seguro de Signa AI (PWA instalable).
 *
 * Garantías de privacidad y seguridad:
 * - Solo almacena en caché recursos estáticos del mismo origen (shell, /assets/*, /icons/*, /mediapipe/*).
 * - Nunca almacena peticiones autenticadas (Authorization), peticiones cross-origin (Supabase u otros),
 *   métodos distintos de GET, fotografías personales, fotogramas de cámara, landmarks ni credenciales.
 * - No declara funcionamiento offline completo universal; ofrece respaldo básico de shell y activos estáticos.
 */

const CACHE_VERSION = 'signa-ai-shell-v1';

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
];

function isCacheableStaticPath(pathname) {
  return (
    pathname.startsWith('/assets/') ||
    pathname.startsWith('/icons/') ||
    pathname.startsWith('/mediapipe/') ||
    pathname === '/manifest.webmanifest' ||
    pathname === '/favicon.svg'
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_VERSION).map((oldKey) => caches.delete(oldKey)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Nunca interceptar métodos distintos de GET ni solicitudes con credenciales explícitas
  if (request.method !== 'GET' || request.headers.has('authorization')) {
    return;
  }

  const url = new URL(request.url);

  // Nunca almacenar en caché recursos de otros orígenes (Supabase, APIs externas, etc.)
  if (url.origin !== self.location.origin) {
    return;
  }

  // Navegación SPA: red primero con respaldo al shell local
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches
              .open(CACHE_VERSION)
              .then((cache) => cache.put('/index.html', copy))
              .catch(() => {});
          }
          return response;
        })
        .catch(() => caches.match('/index.html')),
    );
    return;
  }

  // Activos estáticos versionados y MediaPipe local: caché primero con actualización de respaldo
  if (isCacheableStaticPath(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) {
          return cached;
        }
        return fetch(request).then((response) => {
          if (response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches
              .open(CACHE_VERSION)
              .then((cache) => cache.put(request, copy))
              .catch(() => {});
          }
          return response;
        });
      }),
    );
  }
});
