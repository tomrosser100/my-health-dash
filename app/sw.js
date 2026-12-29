// Bump the version for each release. Open tabs keep their complete old
// version until they close and the new worker can activate.
const prefix = `my-health-dash:${self.registration.scope}:`;
const cacheName = prefix + '3';
const assets = [
  'index.html', 'styles.css', 'main.js', 'anatomy.js', 'config.js',
  'diary.js', 'exchange.js', 'nutrition.js', 'time.js', 'view.js',
  'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png',
];

self.addEventListener('install', event => {
  // A failed download must leave the previous release available offline.
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(assets.map(path => new Request(path, { cache: 'reload', redirect: 'error' })))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(names => Promise.all(
    names.filter(name => name.startsWith(prefix) && name !== cacheName)
      .map(name => caches.delete(name))
  )));
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const path = request.url.slice(self.registration.scope.length).split('?')[0] || 'index.html';
  if (!assets.includes(path)) return;
  event.respondWith(caches.match(path, { cacheName }).then(response => response || fetch(request)));
});
