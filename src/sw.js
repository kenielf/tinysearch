// NOTE: version.js only exists after a build
try {
  importScripts("version.js");
} catch {}
const CACHE = `tinysearch-${self.VERSION ?? "dev"}`;
const FILES = [
  "./",
  "index.html",
  "init.js",
  "style.css",
  "redirect.js",
  "home.js",
  "bang.js",
  "clock.js",
  "telemetry.js",
  "bangs.json",
  "bang-names.json",
];

self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) =>
        c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))),
      )
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((ks) =>
        Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  ),
);
const MAX_AGE = 24 * 3600e3;

self.addEventListener("fetch", (e) => {
  if (
    e.request.method !== "GET" ||
    new URL(e.request.url).origin !== location.origin
  )
    return;
  e.respondWith(
    caches.open(CACHE).then(async (c) => {
      // NOTE: "/?q=..." hits the cached "/"
      const hit = await c.match(e.request, { ignoreSearch: true });
      const refresh = () => {
        const start = performance.now();
        return fetch(e.request, { cache: "no-cache" }).then(async (r) => {
          if (r.ok) {
            const body = await r.clone().blob();
            const headers = new Headers(r.headers);
            headers.set("sw-fetched", Date.now());
            headers.set("sw-took", performance.now() - start);
            await c.put(
              new URL(e.request.url).pathname,
              new Response(body, {
                status: r.status,
                headers,
              }),
            );
          }
          return r;
        });
      };
      if (!hit) return refresh();
      // NOTE: files precached at install carry no stamp, so they refresh once
      if (Date.now() - Number(hit.headers.get("sw-fetched")) > MAX_AGE)
        e.waitUntil(refresh().catch(() => {}));
      return hit;
    }),
  );
});
