/* King Bee Ai service worker: fast repeat visits and courses that work at the apiary with no signal.
   Pages: network first (always fresh when online), cached copy when offline.
   Scripts and data files: network first too, so new code never mixes with old.
   Pictures: served from cache at once, refreshed in the background.
   Never cached: videos, other sites (Supabase, maps, address search), anything but GET.
   To switch it off for everyone, replace this file with: self.addEventListener("install",()=>self.skipWaiting());
   self.addEventListener("activate",()=>self.registration.unregister()); */
const VERSION = "kb-2026-12-16";
const CORE = ["./", "index.html", "living-hive.js", "swarm-sos.js", "hive-fit.js", "finder.js", "cart.js", "course.js", "account.js", "manifest.webmanifest", "icon.svg"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const skip = req => req.method !== "GET" || new URL(req.url).origin !== location.origin || /\.(mp4|webm|mov)(\?|$)/.test(req.url) || req.headers.has("range");

self.addEventListener("fetch", e => {
  const req = e.request;
  if (skip(req)) return;
  // Pages, scripts and data: network first so a new release is never mixed with old code.
  if (req.mode === "navigate" || /^(script|style|)$/.test(req.destination) && !/\.(svg|png|jpe?g|webp)(\?|$)/.test(req.url)) {
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); if (res.ok) caches.open(VERSION).then(c => c.put(req, copy)); return res; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === "navigate" ? caches.match("index.html") : Response.error()))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});

// "Save the courses for offline": the page sends the course URLs; we cache each page and its pictures.
self.addEventListener("message", e => {
  if (!e.data || e.data.type !== "save-courses") return;
  const urls = e.data.urls || [], port = e.ports[0];
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    let done = 0;
    for (const u of urls) {
      try {
        const res = await fetch(u); if (!res.ok) throw 0;
        const html = await res.clone().text(); await c.put(u, res);
        const baseM = html.match(/<base href="([^"]*)"/), baseUrl = new URL(baseM ? baseM[1] : "./", new URL(u, location.href));
        const pics = [...html.matchAll(/(?:src|poster)="([^"]+\.(?:svg|png|jpe?g|webp|vtt|js))"/g)].map(m => new URL(m[1], baseUrl).href)
          .filter(h => h.startsWith(location.origin));
        await Promise.all(pics.map(p => c.match(p).then(h => h || fetch(p).then(r => r.ok && c.put(p, r)).catch(() => 0))));
      } catch (err) { /* skip this one, keep going */ }
      done++; port && port.postMessage({ done, total: urls.length });
    }
  })());
});
