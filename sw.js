/* ==========================================================================
   CXESTY ON TOP — China-Resilient Service Worker (v5)
   - HTML / CSS / JS: Fast Network-First (1.2s timeout -> instant cache fallback)
     so deploys take effect immediately while staying resilient to CN stalls.
   - Images / Icons: Stale-While-Revalidate (instant cache hit).
   ========================================================================== */
const CACHE_NAME = "cxesty-orbital-v7";
const PRECACHE = [
  "./",
  "./assets/css/main.css?v=7",
  "./assets/js/app.js?v=7",
  "./assets/js/about-drawer.js?v=7",
  "./assets/js/space-cabin.js?v=7",
  "./assets/img/space-poster.webp",
  "./assets/img/avatar-glitch.webp",
  "./favicon.svg",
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

  const isDocOrCode =
    req.mode === "navigate" ||
    (req.headers.get("accept") || "").includes("text/html") ||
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
