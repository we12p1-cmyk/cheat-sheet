// Service worker: lets the installed app open without a connection.
// Network first, so every update you push shows up right away; the saved copy is only used offline.
// Saves this site's own files plus the map libraries, fonts and public district/city boundary data it loads,
// so the whole map can open offline. Nothing is ever sent anywhere; this is just a local copy on the device.
const CACHE = "assembly-map-v1";
const OUTSIDE_OK = /(^|\.)(jsdelivr\.net|cloudflare\.com|googleapis\.com|gstatic\.com|arcgis\.com|data\.ca\.gov|census\.gov|unpkg\.com)$/;
const CORE = ["./", "./index.html", "./data.json", "./settings.json", "./manifest.webmanifest", "./icons/icon-192.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  if (url.origin !== self.location.origin && !OUTSIDE_OK.test(url.hostname)) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match("./index.html")))
  );
});
