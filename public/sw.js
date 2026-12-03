// MultiWork service worker.
//
// Only there so the site can be installed as an app: Chrome and Edge require
// a service worker with a fetch handler. It never caches documents and never
// loads third-party ad scripts.
self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', function () {});
