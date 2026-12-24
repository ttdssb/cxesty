/* ==========================================================================
   CXESTY ON TOP — China-Resilient Service Worker (v41)
   - Slim PRECACHE (<= 700 KB): core shell, 6 eager CSS, critical boot JS & icons
   - Versioned static assets (?v=N): Cache-First (caches lazy modules on first use)
   - HTML navigations & unversioned JSON: Fast Network-First w/ AbortController
     (2000ms HTML / 1500ms JSON, zero duplicate retry fetch, clean offline fallback)
   - Unversioned images / manifest: Stale-While-Revalidate (with waitUntil)
   - REDLINE: Always bypasses .m4a / .mp3 and HTTP Range requests natively!
   ========================================================================== */
const CACHE_NAME = "cxesty-orbital-v41";
const PRECACHE = [
  "./",
  "./manifest.webmanifest",
  "./favicon.png?v=41",
  "./icon-192.png?v=41",
  "./assets/css/main.css?v=41",
  "./assets/css/plus.css?v=41",
  "./assets/css/miu.css?v=41",
  "./assets/css/miu-v5-upgrade.css?v=41",
  "./assets/css/boot.css?v=41",
  "./assets/css/festivals.css?v=41",
  "./assets/js/core.js?v=41",
  "./assets/js/bootloader.js?v=41",
  "./assets/js/i18n.js?v=41",
  "./assets/js/station-plus.js?v=41",
  "./assets/js/app.js?v=41",
  "./assets/img/avatar-glitch.webp",
  "./assets/img/miu/miu_flat.png?v=41",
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
      .catch(() => {})
  );
});

function safeCachePut(event, req, res) {
  if (!res || !res.ok) return;
  try {
    const copy = res.clone();
    event.waitUntil(
      caches
        .open(CACHE_NAME)
        .then((cache) => cache.put(req, copy))
        .catch(() => {})
    );
  } catch (_) {}
}

function fetchWithAbortTimeout(req, ms) {
  if (typeof AbortController !== "function") {
    return fetch(req.url, { credentials: "same-origin", redirect: "follow" });
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  return fetch(req.url, {
    credentials: "same-origin",
    redirect: "follow",
    signal: ctrl.signal,
  }).finally(() => clearTimeout(timer));
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // REDLINE: Bypass audio & HTTP Range requests so browser <audio> streaming/seeking works natively
  if (req.headers.has("range") || url.pathname.endsWith(".m4a") || url.pathname.endsWith(".mp3")) return;

  // 1. Versioned static assets (?v=N): Cache-First (also caches lazy modules on first open)
  if (url.searchParams.has("v")) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          safeCachePut(event, req, res);
          return res;
        });
      })
    );
    return;
  }

  const isHtmlNav =
    req.mode === "navigate" ||
    (req.headers.get("accept") || "").includes("text/html") ||
    url.pathname.endsWith("/") ||
    url.pathname.endsWith(".html");
  const isDataJson = url.pathname.includes("/assets/data/") && url.pathname.endsWith(".json");

  // 2. HTML navigations & unversioned JSON: Fast Network-First w/ real AbortController timeout
  if (isHtmlNav || isDataJson) {
    const timeoutMs = isDataJson ? 1500 : 2000;
    event.respondWith(
      fetchWithAbortTimeout(req, timeoutMs)
        .then((res) => {
          safeCachePut(event, req, res);
          return res;
        })
        .catch(() =>
          caches.match(req).then((cached) => {
            if (cached) return cached;
            if (isHtmlNav) {
              return caches.match("./").then(
                (home) =>
                  home ||
                  new Response("Offline", {
                    status: 503,
                    statusText: "Offline",
                    headers: { "Content-Type": "text/plain; charset=utf-8" },
                  })
              );
            }
            return new Response("{}", {
              status: 503,
              statusText: "Offline",
              headers: { "Content-Type": "application/json; charset=utf-8" },
            });
          })
        )
    );
    return;
  }

  // 3. Unversioned images, icons & manifest: Stale-While-Revalidate (with waitUntil)
  event.respondWith(
    caches.match(req).then((cached) => {
      const revalidate = fetch(req)
        .then((res) => {
          safeCachePut(event, req, res);
          return res;
        })
        .catch(() => cached);
      if (cached) {
        event.waitUntil(revalidate);
        return cached;
      }
      return revalidate;
    })
  );
});
