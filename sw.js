const CACHE_VERSION = 'v20260630-1324';
const CACHE_NAME = `english-lessons-${CACHE_VERSION}`;
const SCOPE = '/english/';

const FILES_TO_CACHE = [
  SCOPE,
  `${SCOPE}index.html`,
  `${SCOPE}manifest.json`,
  `${SCOPE}icon.svg`,
  `${SCOPE}icon-192.png`,
  `${SCOPE}icon-512.png`,
  `${SCOPE}icon-180.png`,
  `${SCOPE}lessons/birthday.html`,
  `${SCOPE}lessons/classroom.html`,
  `${SCOPE}lessons/schoolbag.html`,
  `${SCOPE}lessons/verbs.html`,
  `${SCOPE}lessons/numbers.html`,
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return Promise.allSettled(
        FILES_TO_CACHE.map(url =>
          cache.add(url).catch(err => {
            console.warn('[SW] Pre-cache failed for', url, err.message);
          })
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;

      return fetch(event.request).then(response => {
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }

        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, clone);
        });

        return response;
      });
    })
  );
});
