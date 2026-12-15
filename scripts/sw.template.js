/* Little World service worker. Generated from scripts/sw.template.js — do not edit public/sw.js. */
const VERSION = "__VERSION__";
const CACHE = `lw-${VERSION}`;
// Voice clips live in their own cache so app updates don't re-download them.
const VOICE_CACHE = "lw-voice";
const PAGES = __PAGES__;
const STATIC = ["/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png", "/icons/apple-touch-icon.png", ...__SOUNDS__, ...__ART__];

const ASSET_RE = /\/_next\/static\/[^"'\s)\\]+/g;
// Lazily loaded chunks are referenced from other chunks as "static/chunks/x.js",
// or "static/immutable/chunks/x.js" on Vercel: match any folder under static/.
const CHUNK_RE = /static\/[A-Za-z0-9_\-./]+\.(?:js|css)/g;
// Fonts and pictures named in stylesheets, usually as "../media/x.woff2".
const CSS_URL_RE = /url\(\s*["']?([^"')\s]+)["']?\s*\)/g;

// Build files have their content hash in the name. On Vercel, Next.js adds
// "?dpl=<deployment>" to them, and only to some: the HTML has it, chunks loaded
// later by a game get it at run time, but the names found inside other chunks
// do not. Keep them under the bare path so every spelling finds the same copy.
function assetKey(u) {
  const url = new URL(u, self.location.origin);
  return url.pathname.startsWith("/_next/static/") ? url.origin + url.pathname : url.href;
}

// Runs fn over items, at most `limit` at once, so install is quick on a phone.
async function pool(items, fn, limit = 8) {
  let i = 0;
  const worker = async () => {
    while (i < items.length) await fn(items[i++]);
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await Promise.all(STATIC.map((u) => cache.add(new Request(u, { cache: "reload" })).catch(() => {})));
      const assets = new Set();
      await pool(PAGES, async (page) => {
        try {
          const res = await fetch(page, { cache: "reload" });
          if (!res.ok) return;
          const html = await res.clone().text();
          await cache.put(page, res);
          for (const m of html.matchAll(ASSET_RE)) assets.add(m[0].split("?")[0]);
        } catch {
          /* offline during install: runtime caching will fill in */
        }
      });
      // Crawl JS chunks for lazily loaded chunks (games are code-split), and
      // stylesheets for the fonts they point to.
      const queue = [...assets].filter((u) => /\.(?:js|css)$/.test(u));
      const add = (next) => {
        if (assets.has(next)) return;
        assets.add(next);
        if (/\.(?:js|css)$/.test(next)) queue.push(next);
      };
      const crawl = async (u) => {
        try {
          const res = await fetch(u);
          if (!res.ok) return;
          const text = await res.clone().text();
          await cache.put(assetKey(u), res);
          if (u.endsWith(".css")) {
            for (const m of text.matchAll(CSS_URL_RE)) {
              const next = new URL(m[1], new URL(u, self.location.origin));
              if (next.origin === self.location.origin && next.pathname.startsWith("/_next/static/")) add(next.pathname);
            }
          } else {
            for (const m of text.matchAll(CHUNK_RE)) add(`/_next/${m[0]}`);
          }
        } catch {
          /* ignore */
        }
      };
      // A few at a time, picking up chunks found along the way.
      while (queue.length && assets.size < 1000) await pool(queue.splice(0), crawl);
      await pool([...assets], async (u) => {
        if (!(await cache.match(assetKey(u)))) await cache.add(assetKey(u)).catch(() => {});
      });
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith("lw-") && k !== CACHE && k !== VOICE_CACHE).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

async function cacheFirst(req, cacheName = CACHE) {
  const key = assetKey(req.url);
  const cached = (await caches.match(key)) ?? (await caches.match(req));
  if (cached) return cached;
  const res = await fetch(req);
  if (res.ok) (await caches.open(cacheName)).put(key, res.clone());
  return res;
}

// The page asks us to download the chosen voice for offline play and to drop
// clips that are no longer used (old phrases or a replaced speaker).
async function warmVoice({ urls, keep }, client) {
  const report = (done, total, finished = false) => client?.postMessage({ type: "voice-progress", done, total, finished });
  const cache = await caches.open(VOICE_CACHE);
  const keepSet = new Set(keep);
  for (const req of await cache.keys()) {
    if (!keepSet.has(new URL(req.url).pathname)) await cache.delete(req);
  }
  const have = new Set((await cache.keys()).map((r) => new URL(r.url).pathname));
  const missing = urls.filter((u) => !have.has(u));
  // Progress counts every clip of the chosen voice, so a half-finished download resumes where it stopped.
  const total = urls.length;
  let done = total - missing.length;
  report(done, total);
  for (let i = 0; i < missing.length; i += 6) {
    const ok = await Promise.all(missing.slice(i, i + 6).map((u) => cache.add(u).then(() => true, () => false)));
    done += ok.filter(Boolean).length;
    if (i % 60 === 0) report(done, total);
  }
  // Fewer than total means some clips failed (offline); the page asks again next time.
  report(done, total, true);
}

self.addEventListener("message", (event) => {
  const data = event.data;
  if (data && data.type === "warm-voice" && Array.isArray(data.urls) && Array.isArray(data.keep)) {
    event.waitUntil(warmVoice(data, event.source));
  }
});

async function networkFirst(req, fallbackKey) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(fallbackKey ?? req, res.clone());
    return res;
  } catch (err) {
    const cached = (await cache.match(fallbackKey ?? req, { ignoreSearch: true })) ?? (await cache.match(req));
    if (cached) return cached;
    if (req.mode === "navigate") {
      const home = await cache.match("/");
      if (home) return home;
    }
    throw err;
  }
}

async function staleWhileRevalidate(req) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(req);
  const network = fetch(req)
    .then((res) => {
      if (res.ok) cache.put(req, res.clone());
      return res;
    })
    .catch(() => cached);
  return cached ?? network;
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Always asked of the network: it says whether a newer app is out.
  if (url.pathname === "/version.json") return;

  if (url.pathname.startsWith("/voice/")) {
    event.respondWith(cacheFirst(req, VOICE_CACHE));
    return;
  }
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/") || url.pathname.startsWith("/art/") || url.pathname.startsWith("/sounds/")) {
    event.respondWith(cacheFirst(req));
    return;
  }
  if (req.mode === "navigate") {
    // Cache by path so "/games/x?y" still works offline.
    event.respondWith(networkFirst(req, url.pathname));
    return;
  }
  if (req.headers.get("RSC") === "1" || url.searchParams.has("_rsc")) {
    // Client-side navigation payloads. If offline and not cached, Next.js
    // falls back to a full navigation, which the cached HTML then serves.
    event.respondWith(networkFirst(req));
    return;
  }
  event.respondWith(staleWhileRevalidate(req));
});
