/* ============================================
   K-BEAUTY SERVICE WORKER
   Cache Strategy: Cache-First for assets, Network-First for API
   ============================================ */

const CACHE_NAME = 'k-beauty-v1';
const ASSETS_TO_CACHE = [
    '/',
    '/index.html',
    '/about.html',
    '/contact.html',
    '/products.html',
    '/offers.html',
    '/css/main.min.css',
    '/js/main.min.js',
    '/images/',
];

// Install Event - Cache Assets
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('Caching app shell...');
            return cache.addAll(ASSETS_TO_CACHE).catch((err) => {
                console.log('Cache addAll error:', err);
            });
        })
    );
    self.skipWaiting();
});

// Activate Event - Clean Old Caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

// Fetch Event - Cache-First Strategy for Assets, Network-First for Others
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Cache-First for static assets
    if (request.method === 'GET') {
        if (url.pathname.match(/\.(js|css|png|jpg|jpeg|webp|svg|woff|woff2)$/)) {
            event.respondWith(
                caches.match(request).then((response) => {
                    return response || fetch(request).then((response) => {
                        return caches.open(CACHE_NAME).then((cache) => {
                            cache.put(request, response.clone());
                            return response;
                        });
                    });
                })
            );
        } else {
            // Network-First for HTML and API calls
            event.respondWith(
                fetch(request)
                    .then((response) => {
                        return caches.open(CACHE_NAME).then((cache) => {
                            cache.put(request, response.clone());
                            return response;
                        });
                    })
                    .catch(() => {
                        return caches.match(request);
                    })
            );
        }
    }
});

// Handle Messages from Client
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

console.log('✨ Service Worker Active - Offline Support Enabled!');