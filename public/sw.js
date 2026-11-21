// Лабораторная работа №6. Service worker: кеширование статики и работа офлайн

// При изменении файлов сайта версию нужно увеличить, чтобы браузер загрузил новый кеш
const CACHE_NAME = "lab6-static-v1";

// Статика, которая кешируется при установке
const STATIC_ASSETS = [
    "/",
    "/about",
    "/style.css",
    "/main.js",
    "/pwa.js",
    "/script.js",
    "/manifest.json",
    "/assets/img/avatar.jpg",
    "/assets/img/awards/football.svg",
    "/assets/img/awards/gto.svg",
    "/assets/img/awards/marathon.svg",
    "/assets/img/awards/swimming.svg",
    "/assets/icons/medal-bronze.svg",
    "/assets/icons/medal-finisher.svg",
    "/assets/icons/medal-gold.svg",
    "/assets/icons/medal-placeholder.svg",
    "/assets/icons/medal-silver.svg",
    "/assets/icons/strava.svg",
    "/assets/icons/telegram.svg",
    "/assets/icons/vk.svg",
    "/assets/icons/pwa/icon-192.png",
    "/assets/icons/pwa/icon-512.png"
];

// Установка: сохранение статики в кеш
self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(STATIC_ASSETS))
            .then(() => self.skipWaiting())
    );
});

// Активация: удаление кешей старых версий
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(
                keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

// Запросы: сначала кеш, затем сеть
self.addEventListener("fetch", (event) => {
    const request = event.request;
    const url = new URL(request.url);

    if (request.method !== "GET" || url.origin !== self.location.origin) {
        return;
    }

    // Ответы API не кешируются: каждое число должно быть новым
    if (url.pathname.startsWith("/api/")) {
        return;
    }

    event.respondWith(
        caches.match(request).then((cached) => {
            if (cached) {
                return cached;
            }

            return fetch(request)
                .then((response) => {
                    if (response.ok) {
                        const copy = response.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
                    }
                    return response;
                })
                .catch(() => {
                    // Офлайн и страницы нет в кеше: открывается главная
                    if (request.mode === "navigate") {
                        return caches.match("/");
                    }
                    return Response.error();
                });
        })
    );
});
