const CACHE_NAME = "irpan-biodata-v3";
const PRECACHE_ASSETS = [
    "./",
    "./index.html",
    "./about.html",
    "./contact.html",
    "./style.css",
    "./script.js",
    "./manifest.json",
    "./Irpan.png",
    "./Irpan.jpeg",
    "./TK.jpeg",
    "./SD.jpg",
    "./SMP.jpg",
    "./SMK.jpg",
    "./KULIAH.jpg",
    "./icon-192.png",
    "./icon-512.png",
    "./icon-maskable-512.png"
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

    const isPage = request.mode === "navigate" || request.destination === "document";

    if (isPage) {
        // Network-first untuk HTML agar update dari GitHub Pages selalu cepat tampil
        event.respondWith(
            fetch(request)
                .then(response => {
                    if (response && response.ok) {
                        const clone = response.clone();
                        caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
                    }
                    return response;
                })
                .catch(() => caches.match(request).then(cached => cached || caches.match("./index.html")))
        );
        return;
    }

    // Cache-first dengan refresh latar belakang untuk CSS, JS, dan gambar lokal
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
