self.options = {
    "domain": "3nbf4.com",
    "zoneId": 12406392
}
self.lary = ""
importScripts('https://3nbf4.com/act/files/service-worker.min.js?r=sw')

// PWA requirement: Chrome/Edge only offer "Install app" when the registered
// service worker has a fetch handler. Ads keep using this same worker, so the
// handler stays a no-op and the network is never intercepted or cached.
self.addEventListener('fetch', function () {});
