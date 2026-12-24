/**
 * Keeps a copy of the whole game on the phone, so it opens without internet.
 * The build fills in VERSION and FILES (see vite.config.ts). Saves are not stored here, so an update never touches them.
 */
const VERSION = "my22sds3";
const FILES = ["./","assets/index-2aXB2aVH.js","assets/main-Diz5HuuJ.js","assets/index-B5QhhM_E.css","manifest.webmanifest","icon.svg","icon-192.png","icon-512.png","icon-maskable-512.png","apple-touch-icon.png"];
const PREFIX = 'walk-the-flock-';
const CACHE = PREFIX + VERSION;

self.addEventListener('install', (event) => {
  // "reload" skips the browser's own older copies, so a new version is never a mix of old and new files.
  const fresh = FILES.map((file) => new Request(file, { cache: 'reload' }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(fresh)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  const tidy = caches.keys().then((names) => Promise.all(names.filter((n) => n.startsWith(PREFIX) && n !== CACHE).map((n) => caches.delete(n))));
  event.waitUntil(tidy.then(() => self.clients.claim()).then(refreshHidden));
});

/** Copies of the old game left open out of sight get the new one now, so none goes on saving in the old way. One being looked at is left alone. */
async function refreshHidden() {
  const open = await self.clients.matchAll({ type: 'window' });
  // Not waited for: their pages come through here, which only starts once this has finished.
  for (const copy of open) if (copy.visibilityState === 'hidden') copy.navigate(copy.url).catch(() => null);
}

/** The newest page if the internet answers quickly, or else the copy on the phone. */
async function page(request) {
  const saved = await (await caches.open(CACHE)).match('./');
  if (!saved) return fetch(request);
  const tooSlow = new Promise((resolve) => setTimeout(() => resolve(saved), 3000));
  const online = fetch(request).then((answer) => (answer.ok ? answer : saved)).catch(() => saved);
  return Promise.race([online, tooSlow]);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') event.respondWith(page(request));
  else event.respondWith(caches.open(CACHE).then((cache) => cache.match(request)).then((saved) => saved ?? fetch(request)));
});
