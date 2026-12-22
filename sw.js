/* Manjericão PWA — service worker */
const VERSION = 'manjericao-v1.0.2';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/css/styles.css',
  './assets/js/data.js',
  './assets/js/app.js',
  './assets/fonts/fraunces-latin.woff2',
  './assets/fonts/fraunces-italic-latin.woff2',
  './assets/fonts/jakarta-latin.woff2',
  './assets/icons/icon.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-192.png',
  './assets/icons/icon-maskable-512.png',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/favicon-32.png',
  './assets/img/pizza-margherita.webp',
  './assets/img/pizza-diavola.webp',
  './assets/img/pizza-bosque.webp',
  './assets/img/pizza-horta.webp',
  './assets/img/massa-ravioli.webp',
  './assets/img/massa-funghi.webp',
  './assets/img/massa-arrabbiata.webp',
  './assets/img/massa-nonna.webp',
  './assets/img/massa-vongole.webp',
  './assets/img/entrada-bruschetta.webp',
  './assets/img/entrada-focaccia.webp',
  './assets/img/salada-horta.webp',
  './assets/img/salada-citrica.webp',
  './assets/img/doce-tiramisu.webp',
  './assets/img/doce-brownie.webp',
  './assets/img/doce-pannacotta.webp',
  './assets/img/bebida-spritz.webp',
  './assets/img/bebida-cha.webp',
  './assets/img/bebida-limonada.webp',
  './assets/img/bebida-cafe.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navegações: rede primeiro, com o app shell como reserva offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Recursos estáticos: cache primeiro, atualizando em segundo plano.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(VERSION).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
