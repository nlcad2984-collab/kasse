// Speichert die App auf dem Gerät, damit sie auch ohne Internet startet.
// Nach einer Änderung an der App: Versionsnummer erhöhen (v1 -> v2).
const NAME = 'schaschlik-v2';
const DATEIEN = ['./', 'index.html', 'manifest.webmanifest',
                 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(NAME).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Erst aus dem Speicher laden, im Hintergrund auffrischen
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(NAME).then(async cache => {
    const treffer = await cache.match(e.request, { ignoreSearch: true });
    const netz = fetch(e.request).then(r => {
      if (r && r.ok) cache.put(e.request, r.clone());
      return r;
    }).catch(() => null);
    return treffer || (await netz) || cache.match('index.html');
  }));
});
