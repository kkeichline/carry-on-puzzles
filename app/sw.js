/* Offline support: save the whole app on first visit, then always open from the saved copy.
   __VERSION__ is replaced with the commit id when the site is deployed, which triggers an update. */
const CACHE = 'carry-on-puzzles:__VERSION__';
const FILES = ['./', 'app.css', 'app.js', 'art.js', 'sudoku.js', 'safe.js', 'puns.js', 'quip.js', 'nono.js', 'seats.js', 'liars.js', 'bins.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('carry-on-puzzles:') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => (await c.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true })) || fetch(r)));
});
