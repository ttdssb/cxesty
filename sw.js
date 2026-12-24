/* ==========================================================================
   CXESTY ON TOP — China-Resilient Service Worker (v5)
   - HTML / CSS / JS: Fast Network-First (1.2s timeout -> instant cache fallback)
     so deploys take effect immediately while staying resilient to CN stalls.
   - Images / Icons: Stale-While-Revalidate (instant cache hit).
   ========================================================================== */
const CACHE_NAME = "cxesty-orbital-v37";
const PRECACHE = [
  "./",
  "./assets/css/main.css?v=37",
  "./assets/css/lab.css?v=37",
  "./assets/css/plus.css?v=37",
  "./assets/css/miu.css?v=37",
  "./assets/css/miu-v5-upgrade.css?v=37",
  "./assets/css/pro.css?v=37",
  "./assets/css/boot.css?v=37",
  "./assets/css/festivals.css?v=37",
  "./assets/js/i18n.js?v=37",
  "./assets/js/app.js?v=37",
  "./assets/js/festivals.js?v=37",
  "./assets/js/bootloader.js?v=37",
  "./assets/js/about-drawer.js?v=37",
  "./assets/js/vinyl-player.js?v=37",
  "./assets/js/easter-eggs.js?v=37",
  "./assets/js/shadow-menu.js?v=37",
  "./assets/js/orbital-lab.js?v=37",
  "./assets/js/station-plus.js?v=37",
  "./assets/js/miu-companion.js?v=37",
  "./assets/js/miu-v5-upgrade.js?v=37",
  "./assets/js/orbital-arcade.js?v=37",
  "./assets/js/orbital-pro.js?v=37",
  "./assets/js/space-cabin.js?v=37",
  "./assets/data/search-index.json",
  "./assets/data/playlist.json",
  "./assets/data/github-stats.json",
  "./assets/data/now.json",
  "./assets/data/memos.json",
  "./assets/img/space-poster.webp",
  "./assets/img/avatar-glitch.webp",
  "./assets/img/miu/miu_flat.png?v=37",
  "./assets/img/miu/miu_glitch.png?v=37",
  "./assets/img/miu/miu_dissoc.png?v=37",
  "./assets/img/miu/miu_breach.png?v=37",
  "./assets/img/miu/miu_sprite.png?v=37",
  "./assets/img/miu/miu_avatar.png?v=37",
  "./favicon.png?v=37",
  "./favicon.ico?v=37",
  "./favicon.svg",
  "./manifest.webmanifest",
  "./icon-512.png?v=37",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

function fetchWithTimeout(request, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    fetch(request)
      .then((res) => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Bypass audio & HTTP Range requests so browser <audio> streaming/seeking works natively
  if (req.headers.has("range") || url.pathname.endsWith(".m4a") || url.pathname.endsWith(".mp3")) return;

  const isDocOrCode =
    req.mode === "navigate" ||
    (req.headers.get("accept") || "").includes("text/html") ||
    url.pathname.endsWith("/") ||
    url.pathname.endsWith(".html") ||
    url.pathname.endsWith(".css") ||
    url.pathname.endsWith(".js");

  // HTML, CSS, JS: Fast network race (1.2s timeout -> instant cached fallback)
  if (isDocOrCode) {
    event.respondWith(
      fetchWithTimeout(req, 1200)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(req).then((cached) => cached || (req.mode === "navigate" ? caches.match("./") : null) || fetch(req))
        )
    );
    return;
  }

  // Images & icons: Stale-While-Revalidate
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
