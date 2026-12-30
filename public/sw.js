// Service worker voor Mind Training. Maakt de site installeerbaar als app.
// Hij bewaart bewust niets, zodat je altijd de nieuwste versie van de site ziet.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
