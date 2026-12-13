/* Hors-ligne : cache des fichiers de l'appli (réseau d'abord, cache en secours) */
const C = 'forme-v12';
const FILES = ['./', 'index.html', 'css/app.css?v=12', 'js/figure.js?v=12', 'js/exercises.js?v=12', 'js/seed.js?v=12', 'js/core.js?v=12', 'js/train.js?v=12', 'js/run.js?v=12', 'js/food.js?v=12', 'js/misc.js?v=12', 'js/coach.js?v=12', 'js/savoir.js?v=12', 'js/board.js?v=12', 'js/plus.js?v=12', 'rappels.ics', 'coach/LIGNE.md', 'js/theme.js?v=12', 'js/boot.js?v=12', 'img/hero.jpg', 'coach/SKILL.md', 'img/icon-180.png', 'img/icon-192.png', 'manifest.webmanifest'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { const cp = r.clone(); caches.open(C).then((c) => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request).then((r) => r || caches.match('index.html'))));
});
