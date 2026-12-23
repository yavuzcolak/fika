// Fika Uygulamalar - service worker
// Bu dosyada bir değişiklik yaptığında SURUM numarasını artır.
const SURUM = 'fika-v10';
const KABUK = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SURUM).then(c => c.addAll(KABUK)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== SURUM).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Sadece kendi dosyalarımızı önbelleğe al; Google istekleri doğrudan ağa gitsin
  if (url.origin !== self.location.origin || e.request.method !== 'GET') return;

  // Önce ağ, olmazsa önbellek (güncellemeler hemen gelsin, çevrimdışı da açılsın)
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const kopya = res.clone();
        caches.open(SURUM).then(c => c.put(e.request, kopya));
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
