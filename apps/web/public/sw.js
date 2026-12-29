// Yalnızca bağlantı yokken gösterilecek sayfayı saklar. Kişisel veri ve API yanıtı saklanmaz.
const CACHE = 'hayalhanem-1';
const OFFLINE = '/cevrimdisi.html';

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll([OFFLINE, '/dunya/gece-dik.webp']))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  if (e.request.mode === 'navigate')
    e.respondWith(fetch(e.request).catch(() => caches.match(OFFLINE)));
  else if (e.request.url.endsWith('/dunya/gece-dik.webp'))
    e.respondWith(caches.match(e.request).then((r) => r ?? fetch(e.request)));
});
self.addEventListener('push', (e) => {
  const { title, body, path, tag } = e.data.json();
  e.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag,
      lang: 'tr',
      icon: '/icons/icon-192x192.png',
      data: path,
    }),
  );
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL(e.notification.data, self.location.origin).href;
  e.waitUntil(
    self.clients
      .matchAll({ type: 'window' })
      .then(
        (open) =>
          open.find((c) => c.url === url)?.focus() ?? self.clients.openWindow(url),
      ),
  );
});
