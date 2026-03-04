/// <reference lib="webworker" />

const CACHE_NAME = 'police-kothay-v1';
const TILE_CACHE_NAME = 'police-kothay-tiles-v1';
const MAX_TILE_CACHE = 500;

// Core app shell files to pre-cache
const APP_SHELL = [
    '/',
    '/index.html',
    '/icon-192.png',
    '/icon-512.png',
    '/manifest.json',
];

// ─── Install: pre-cache app shell ────────────────────────────
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('[SW] Pre-caching app shell');
            return cache.addAll(APP_SHELL);
        })
    );
    // Activate immediately
    self.skipWaiting();
});

// ─── Activate: clean old caches ──────────────────────────────
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames
                    .filter((name) => name !== CACHE_NAME && name !== TILE_CACHE_NAME)
                    .map((name) => {
                        console.log('[SW] Deleting old cache:', name);
                        return caches.delete(name);
                    })
            );
        })
    );
    // Take control of all clients immediately
    self.clients.claim();
});

// ─── Fetch: network-first for API, cache-first for assets ────
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip non-GET requests
    if (request.method !== 'GET') return;

    // Skip chrome-extension and other non-http(s) schemes
    if (!url.protocol.startsWith('http')) return;

    // ── Map tiles: cache-first with limit ──────────────────
    if (url.hostname.includes('tile.openstreetmap.org')) {
        event.respondWith(
            caches.open(TILE_CACHE_NAME).then(async (cache) => {
                const cached = await cache.match(request);
                if (cached) return cached;

                try {
                    const response = await fetch(request);
                    if (response.ok) {
                        // Limit tile cache size
                        const keys = await cache.keys();
                        if (keys.length >= MAX_TILE_CACHE) {
                            // Remove oldest 50 tiles
                            const toDelete = keys.slice(0, 50);
                            await Promise.all(toDelete.map((key) => cache.delete(key)));
                        }
                        cache.put(request, response.clone());
                    }
                    return response;
                } catch {
                    // If offline, return nothing for tiles
                    return new Response('', { status: 408, statusText: 'Offline' });
                }
            })
        );
        return;
    }

    // ── Supabase API: network-only ─────────────────────────
    if (url.hostname.includes('supabase')) {
        return; // Let the browser handle API calls normally
    }

    // ── Google Fonts: cache-first ──────────────────────────
    if (url.hostname.includes('fonts.googleapis.com') || url.hostname.includes('fonts.gstatic.com')) {
        event.respondWith(
            caches.open(CACHE_NAME).then(async (cache) => {
                const cached = await cache.match(request);
                if (cached) return cached;

                try {
                    const response = await fetch(request);
                    if (response.ok) {
                        cache.put(request, response.clone());
                    }
                    return response;
                } catch {
                    return cached || new Response('', { status: 408 });
                }
            })
        );
        return;
    }

    // ── App shell assets: stale-while-revalidate ───────────
    if (url.origin === self.location.origin) {
        event.respondWith(
            caches.open(CACHE_NAME).then(async (cache) => {
                const cached = await cache.match(request);

                const fetchPromise = fetch(request)
                    .then((response) => {
                        if (response.ok) {
                            cache.put(request, response.clone());
                        }
                        return response;
                    })
                    .catch(() => cached);

                return cached || fetchPromise;
            })
        );
        return;
    }
});

// ─── Background sync (future enhancement) ───────────────────
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});
