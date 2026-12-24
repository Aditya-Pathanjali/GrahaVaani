// Astromihira service worker: only shows the Today page alerts and opens the site when one is tapped.
// It caches nothing and does no background work.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const tabs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const open = tabs.find((c) => new URL(c.url).pathname === '/today');
    if (open) return open.focus();
    return self.clients.openWindow('/today');
  })());
});
