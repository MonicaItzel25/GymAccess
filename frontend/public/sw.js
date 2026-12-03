// sw.js
// Service worker de GymAccess (PWA). Reglas:
//  - NUNCA se interceptan ni guardan las respuestas de la API (/api/): llevan
//    datos personales, sesión y descriptores faciales.
//  - Solo se guardan recursos estáticos de la propia aplicación (archivos con
//    huella en /assets/, imágenes, íconos y modelos de reconocimiento facial).
//  - Sin conexión, la navegación muestra una página de aviso; no se simula una
//    sesión ni datos.
// Para publicar una versión nueva de este archivo, cambia VERSION.

const VERSION = 'gymaccess-v1';
const CACHE = `${VERSION}-estaticos`;
const PAGINA_SIN_CONEXION = '/offline.html';
const PRECARGA = [
  PAGINA_SIN_CONEXION,
  '/manifest.webmanifest',
  '/favicon.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

/** Rutas estáticas que se sirven primero desde la caché. */
const ESTATICOS = ['/assets/', '/img/', '/icons/', '/modelos/'];

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECARGA)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((nombres) => Promise.all(
        nombres.filter((nombre) => nombre !== CACHE).map((nombre) => caches.delete(nombre))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (evento) => {
  const { request } = evento;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // La API siempre va a la red y nunca pasa por la caché.
  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) return;

  // Navegación: red primero; sin conexión, la página de aviso.
  if (request.mode === 'navigate') {
    evento.respondWith(
      fetch(request).catch(() => caches.match(PAGINA_SIN_CONEXION))
    );
    return;
  }

  // Recursos estáticos: caché primero y se completa desde la red.
  if (ESTATICOS.some((prefijo) => url.pathname.startsWith(prefijo)) || url.pathname === '/favicon.png') {
    evento.respondWith(
      caches.match(request).then((guardado) => {
        if (guardado) return guardado;
        return fetch(request).then((respuesta) => {
          if (respuesta.ok) {
            const copia = respuesta.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copia));
          }
          return respuesta;
        });
      })
    );
  }
});
