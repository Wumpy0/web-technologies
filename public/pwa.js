// Лабораторная работа №6. Регистрация service worker (подключается на всех страницах)

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("/sw.js")
            .then((registration) => {
                console.log("Service worker зарегистрирован, scope:", registration.scope);
            })
            .catch((error) => {
                console.error("Не удалось зарегистрировать service worker:", error);
            });
    });
} else {
    console.warn("Браузер не поддерживает service worker, офлайн-режим недоступен");
}
