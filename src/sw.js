try {
  importScripts("version.js"); // written by the build: the git commit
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
  "bangs.json",
  "bang-names.json",
];

self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES))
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
      const hit = await c.match(e.request, { ignoreSearch: true }); // "/?q=..." hits the cached "/"
      const refresh = () =>
        fetch(e.request).then(async (r) => {
          if (r.ok) {
            const headers = new Headers(r.headers);
            headers.set("sw-fetched", Date.now());
            await c.put(
              new URL(e.request.url).pathname,
              new Response(await r.clone().blob(), {
                status: r.status,
                headers,
              }),
            );
          }
          return r;
        });
      if (!hit) return refresh();
      // files precached at install carry no stamp, so they count as stale and refresh once
      if (Date.now() - Number(hit.headers.get("sw-fetched")) > MAX_AGE)
        e.waitUntil(refresh().catch(() => {}));
      return hit;
    }),
  );
});
