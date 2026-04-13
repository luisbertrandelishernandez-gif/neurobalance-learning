// === Service Worker - NeuroBalance Learning PWA ===
const CACHE_NAME = 'neurobalance-v1';
const ASSETS = [
  '/neurobalance-learning/',
  '/neurobalance-learning/index.html',
  '/neurobalance-learning/style.css',
  '/neurobalance-learning/app.js',
  '/neurobalance-learning/modules/srs.js',
  '/neurobalance-learning/modules/curso.js',
  '/neurobalance-learning/modules/casos.js',
  '/neurobalance-learning/modules/biblioteca.js',
  '/neurobalance-learning/modules/progreso.js',
  '/neurobalance-learning/data/curso.json',
  '/neurobalance-learning/data/tests_preguntas.json',
  '/neurobalance-learning/data/casos_generados.json',
  '/neurobalance-learning/data/patrones_fichas.json',
  '/neurobalance-learning/data/biblioteca_papers.json',
  '/neurobalance-learning/manifest.json',
  '/neurobalance-learning/assets/icon-192.png',
  '/neurobalance-learning/assets/icon-512.png'
];

// Instalación: cachear assets estáticos
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
      .catch(err => {
        console.warn('SW: error cacheando algunos assets:', err);
        return self.skipWaiting();
      })
  );
});

// Activación: limpiar caches antiguas
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// Fetch: cache first para assets, network first para APIs externas
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Network first para APIs externas (Drive, etc.)
  if (url.hostname !== self.location.hostname) {
    event.respondWith(
      fetch(event.request)
        .catch(() => caches.match(event.request))
        .then(response => response || new Response('Offline - contenido no disponible', {
          status: 503,
          headers: { 'Content-Type': 'text/plain' }
        }))
    );
    return;
  }

  // Cache first para assets locales
  event.respondWith(
    caches.match(event.request)
      .then(cached => {
        if (cached) return cached;
        return fetch(event.request)
          .then(response => {
            if (response.ok) {
              const clone = response.clone();
              caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
            }
            return response;
          })
          .catch(() => {
            // Fallback offline para navegación
            if (event.request.mode === 'navigate') {
              return caches.match('/neurobalance-learning/index.html');
            }
            return new Response('Offline', { status: 503 });
          });
      })
  );
});