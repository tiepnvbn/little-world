/* Little World service worker. Generated from scripts/sw.template.js — do not edit public/sw.js. */
const VERSION = "__VERSION__";
const CACHE = `lw-${VERSION}`;
// Voice clips live in their own cache so app updates don't re-download them.
const VOICE_CACHE = "lw-voice";
// Voice clips recorded again under the same name (scripts/voice/retaken.json).
const RETAKEN = __RETAKEN__;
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

// Saved voice clips are kept for good, so ones that were recorded again have to
// be dropped, once. An empty cache named after the take remembers that it was done.
async function dropRetaken() {
  const mark = `voice-take-${RETAKEN.take}`;
  if (await caches.has(mark)) return;
  const cache = await caches.open(VOICE_CACHE);
  await Promise.all(Object.entries(RETAKEN.clips).flatMap(([dir, ids]) => ids.map((id) => cache.delete(`/voice/${dir}/${id}.mp3`))));
  await caches.open(mark);
}

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith("lw-") && k !== CACHE && k !== VOICE_CACHE).map((k) => caches.delete(k)));
      await dropRetaken().catch(() => {});
      await self.clients.claim();
    })(),
  );
});

// Safari asks for audio played by <audio> in byte ranges and will not play a
// plain full reply from a service worker: answer a Range request with a 206.
async function withRange(req, res) {
  const range = req.headers.get("range");
  const m = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (!m || res.status !== 200) return res;
  const buf = await res.arrayBuffer();
  const size = buf.byteLength;
  let start = m[1] === "" ? Math.max(0, size - Number(m[2])) : Number(m[1]);
  let end = m[1] !== "" && m[2] !== "" ? Math.min(Number(m[2]), size - 1) : size - 1;
  if (start >= size || start > end) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }
  const headers = new Headers(res.headers);
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  headers.set("Accept-Ranges", "bytes");
  return new Response(buf.slice(start, end + 1), { status: 206, statusText: "Partial Content", headers });
}

async function cacheFirst(req, cacheName = CACHE) {
  const key = assetKey(req.url);
  const cached = (await caches.match(key)) ?? (await caches.match(req));
  if (cached) return withRange(req, cached);
  // A Range request (an <audio> element) goes to the network as it is.
  if (req.headers.has("range")) return fetch(req);
  const res = await fetch(req);
  // The page's offline download stores voice clips itself.
  if (res.ok && !req.headers.has("x-lw-warm")) (await caches.open(cacheName)).put(key, res.clone());
  return res;
}

// Voice clips are downloaded for offline play by the page itself (see
// src/services/offline/voice-download.ts): iPhone browsers stop long service
// worker tasks, which left that download stuck.

// How long a page waits for the network before the saved copy is used. A
// phone on Wi-Fi without internet (or a weak signal) can leave a request
// hanging for half a minute, which looked like a game that never opens.
const NET_WAIT = 2500;

// After the network was too slow once, saved copies are used straight away for a while.
const SLOW_FOR = 30000;
let slowUntil = 0;
const offline = () => (self.navigator && self.navigator.onLine === false) || Date.now() < slowUntil;

// Resolves with the network reply, or null once `ms` have passed (the request goes on).
function within(promise, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => resolve(null), ms);
    promise.then(
      (r) => {
        clearTimeout(t);
        resolve(r);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      },
    );
  });
}

async function networkFirst(req, fallbackKey, event) {
  const cache = await caches.open(CACHE);
  // Pages are kept by path; RSC payloads by their exact address.
  const cached = fallbackKey ? await cache.match(fallbackKey, { ignoreSearch: true }) : await cache.match(req);
  const lastResort = async (err) => {
    if (cached) return cached;
    if (req.mode === "navigate") {
      const home = await cache.match("/");
      if (home) return home;
    }
    // An RSC payload not saved: fail now so Next.js loads the saved page instead.
    if (!fallbackKey) return Response.error();
    throw err;
  };
  // No connection at all: the saved copy, without waiting (a fresh copy is still fetched for next time).
  const skip = offline();
  const net = fetch(req).then((res) => {
    slowUntil = 0;
    if (res.ok) {
      const copy = res.clone();
      const put = cache.put(fallbackKey ?? req, copy);
      if (event) event.waitUntil(put.catch(() => {}));
    }
    return res;
  });
  net.catch(() => {});
  if (skip && (cached || !fallbackKey)) return lastResort(new Error("offline"));
  try {
    // With a saved copy, only wait a little; the reply still refreshes the copy.
    // An RSC payload not saved also gives up soon: the saved page then loads instead.
    const res = cached || !fallbackKey ? await within(net, NET_WAIT) : await net;
    if (res && (res.ok || !cached)) return res;
    if (!res) slowUntil = Date.now() + SLOW_FOR;
    return lastResort(new Error("slow"));
  } catch (err) {
    slowUntil = Date.now() + SLOW_FOR;
    return lastResort(err);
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
    event.respondWith(networkFirst(req, url.pathname, event));
    return;
  }
  if (req.headers.get("RSC") === "1" || url.searchParams.has("_rsc")) {
    // Client-side navigation payloads. If offline and not cached, Next.js
    // falls back to a full navigation, which the cached HTML then serves.
    event.respondWith(networkFirst(req, undefined, event));
    return;
  }
  event.respondWith(staleWhileRevalidate(req));
});
