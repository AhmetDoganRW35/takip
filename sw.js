/* Rainwater Saha Paneli — Service Worker
   Uygulamanın telefona kurulabilmesini ve çevrimdışı açılabilmesini sağlar. */

const CACHE_ADI = "rainwater-saha-v7";
const DOSYALAR = [
  "./",
  "./index.html"
];

// kurulumda ana dosyaları önbelleğe al
self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE_ADI).then(c => c.addAll(DOSYALAR)).catch(()=>{})
  );
  self.skipWaiting();
});

// eski önbellekleri temizle
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(anahtarlar =>
      Promise.all(anahtarlar.filter(k => k !== CACHE_ADI).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// istekleri karşıla: önce ağ, olmazsa önbellek (harita/adres için ağ şart)
self.addEventListener("fetch", e => {
  const url = e.request.url;
  // harita karoları, adres servisi, kütüphaneler: her zaman ağdan (önbelleğe alma)
  if (url.includes("tile") || url.includes("nominatim") || url.includes("unpkg") ||
      url.includes("cartocdn") || url.includes("openstreetmap") || url.includes("osrm")) {
    return; // tarayıcı normal şekilde ağdan alsın
  }
  // uygulama dosyaları: önce ağdan dene, olmazsa önbellekten ver (çevrimdışı açılış)
  e.respondWith(
    fetch(e.request).then(yanit => {
      const kopya = yanit.clone();
      caches.open(CACHE_ADI).then(c => c.put(e.request, kopya)).catch(()=>{});
      return yanit;
    }).catch(() => caches.match(e.request))
  );
});
