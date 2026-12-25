var C = 'ppe-v10';
var FILES = ['./', 'index.html', 'app.js', 'plan.json', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'vendor/exifr.js', 'vendor/piexif.js', 'vendor/xlsx.full.min.js', 'vendor/jszip.min.js', 'vendor/jspdf.umd.min.js', 'vendor/stripjpeg.js', 'vendor/heic2any.min.js'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || fetch(e.request); }));
});
