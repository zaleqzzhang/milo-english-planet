const CACHE_VERSION = "milo-english-v6";
const INDEX_URL = new URL("./index.html", self.registration.scope).href;
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./manifest.webmanifest",
  "./assets/icon.svg",
  "./assets/favicon.ico",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./js/app.js",
  "./js/core.js",
  "./js/chat.js",
  "./js/data.js",
  "./js/icons.js",
  "./public/images/hero-milo.webp",
  "./public/images/mascot-avatar.webp",
  "./public/images/scene-hello.webp",
  "./public/images/scene-picnic.webp",
  "./public/images/scene-zoo.webp",
  "./public/images/scene-routine.webp",
  "./public/images/scene-weather.webp",
  "./public/images/scene-party.webp",
  "./public/audio/welcome.mp3",
  "./public/audio/welcome-cn.mp3",
  "./public/audio/chat-open.mp3",
  "./public/audio/reward.mp3",
  "./public/audio/phonics-blend.mp3",
  "./public/audio/phonics-cat.mp3",
  "./public/audio/phonics-map.mp3",
  "./public/audio/phonics-bed.mp3",
  "./public/audio/phonics-sun.mp3",
  "./public/audio/phonics-fish.mp3",
  "./public/audio/u1-greet.mp3",
  "./public/audio/u1-feelings.mp3",
  "./public/audio/u2-fruit.mp3",
  "./public/audio/u2-yum.mp3",
  "./public/audio/u3-animals.mp3",
  "./public/audio/u3-see.mp3",
  "./public/audio/u4-routine.mp3",
  "./public/audio/u4-routine-sentence.mp3",
  "./public/audio/u5-weather.mp3",
  "./public/audio/u5-weather-sentence.mp3",
  "./public/audio/u6-party.mp3",
  "./public/audio/u6-party-sentence.mp3",
  "./public/audio/d-greet-1.mp3",
  "./public/audio/d-greet-2.mp3",
  "./public/audio/d-greet-3.mp3",
  "./public/audio/d-greet-4.mp3",
  "./public/audio/d-picnic-1.mp3",
  "./public/audio/d-picnic-2.mp3",
  "./public/audio/d-picnic-3.mp3",
  "./public/audio/d-picnic-4.mp3",
  "./public/audio/d-zoo-1.mp3",
  "./public/audio/d-zoo-2.mp3",
  "./public/audio/d-zoo-3.mp3",
  "./public/audio/d-zoo-4.mp3",
  "./public/audio/d-party-1.mp3",
  "./public/audio/d-party-2.mp3",
  "./public/audio/d-party-3.mp3",
  "./public/audio/d-party-4.mp3"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => Promise.allSettled(CORE_ASSETS.map((asset) => cache.add(asset))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(INDEX_URL, copy));
          return response;
        })
        .catch(() => caches.match(INDEX_URL).then((cached) => cached || caches.match("./")))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
