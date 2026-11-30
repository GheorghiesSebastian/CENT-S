// Offline cache. Bump VERSION whenever you change any page so users get the update.
const VERSION = 'practice-v2';
const PAGES = ['./', 'index.html', 'maths.html', 'reasoning.html', 'physics.html',
  'chemistry.html', 'mock.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'pwa.js', 'privacy.html'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(PAGES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request).then(res => {
    // also caches Google Fonts on first online visit
    if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
    return res;
  })));
});
