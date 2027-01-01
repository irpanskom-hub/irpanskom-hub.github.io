const CACHE_NAME = "irpan-biodata-v15";
const PRECACHE_ASSETS = [
    "./",
    "./index.html",
    "./about.html",
    "./contact.html",
    "./style.css",
    "./script.js",
    "./theme-init.js",
    "./manifest.json",
    "./Irpan.png",
    "./Irpan.jpeg",
    "./scorpio-3d.webp",
    "./TK.jpg",
    "./SD.jpg",
    "./SMP.jpg",
    "./SMK.jpg",
    "./KULIAH.jpg",
    "./sertifikat-webinar.jpg",
    "./sertifikat-diklat.jpg",
    "./sertifikat-dialog.jpg",
    "./sertifikat-pkkmb.jpg",
    "./icon-192.png?v=3",
    "./icon-512.png?v=3",
    "./icon-maskable-512.png?v=3"
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(PRECACHE_ASSETS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", event => {
    const request = event.request;
    if (request.method !== "GET") return;

    const url = new URL(request.url);
    // Hanya cache file lokal (jangan mengganggu embed Spotify, font, atau API eksternal)
    if (url.origin !== self.location.origin) return;

    const isFreshAsset =
        request.mode === "navigate" ||
        request.destination === "document" ||
        request.destination === "style" ||
        request.destination === "script" ||
        url.pathname.endsWith(".html") ||
        url.pathname.endsWith(".css") ||
        url.pathname.endsWith(".js") ||
        url.pathname.endsWith("manifest.json");

    if (isFreshAsset) {
        // Network-first untuk HTML, CSS, JS & manifest agar setiap update langsung tampil
        event.respondWith(
            fetch(request, { cache: "no-store" })
                .then(response => {
                    if (response && response.ok) {
                        const clone = response.clone();
                        caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
                    }
                    return response;
                })
                .catch(() => caches.match(request).then(cached => cached || (request.mode === "navigate" ? caches.match("./index.html") : undefined)))
        );
        return;
    }

    // Cache-first dengan refresh latar belakang untuk gambar & ikon lokal
    event.respondWith(
        caches.match(request).then(cached => {
            const networkFetch = fetch(request)
                .then(response => {
                    if (response && response.ok) {
                        const clone = response.clone();
                        caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
                    }
                    return response;
                })
                .catch(() => cached);
            return cached || networkFetch;
        })
    );
});
