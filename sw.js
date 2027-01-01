const CACHE_NAME = 'sanketgym-vercel-v2.8.2';
const ASSETS = [
  '/',
  '/index.html',
  '/styles.css',
  '/anatomy.js',
  '/diagram.js',
  '/diagram-indian-gym.js',
  '/exercises.js',
  '/exercises-indian-gym.js',
  '/extras.js',
  '/app.js',
  '/diet-photos.js',
  '/diet-catalog.js',
  '/diet.js',
  '/power-features.js',
  '/extra-settings.js',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png'
];


self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});


self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});


self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;


  if (request.url.includes('/api/')) {
    event.respondWith(
      fetch(request).catch(() => new Response(JSON.stringify({ offline: true }), {
        headers: { 'Content-Type': 'application/json' },
        status: 503
      }))
    );
    return;
  }


  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(request).then((cached) => {
        const networkFetch = fetch(request).then((res) => {
          if (res && res.ok && res.type === 'basic') {
            cache.put(request, res.clone());
          }
          return res;
        }).catch(() => cached || cache.match('/index.html'));
        return cached || networkFetch;
      })
    )
  );
});
