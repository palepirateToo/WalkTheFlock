/** Does nothing, on purpose. Without it, the game's own offline worker looks after this page and can show the game here when the internet is slow. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
