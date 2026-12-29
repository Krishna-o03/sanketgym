const CACHE_NAME = 'sanketgym-vercel-v2.6.1';
const ASSETS = [
  '/',
  '/index.html',
  '/styles.css',
  '/anatomy.js',
  '/diagram.js',
  '/exercises.js',
  '/extras.js',
  '/app.js',
  '/diet-photos.js', '/diet-catalog.js', '/diet.js', '/power-features.js',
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
    event.respondWith(fetch(request).catch(() => new Response(JSON.stringify({ offline: true }), {
      headers: { 'Content-Type': 'application/json' },
      status: 503
    })));
    return;
  }
  event.respondWith(
    fetch(request).then((res) => {
      if (res.ok && res.type === 'basic') {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
      }
      return res;
    }).catch(() => caches.match(request).then((c) => c || caches.match('/index.html')))
  );
});
