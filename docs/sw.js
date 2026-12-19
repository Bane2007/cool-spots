// Raise this number with every change to the site, or returning visitors keep the old version.
const CACHE = "coolspots-v4";
const SHELL = [
  "./", "index.html", "hall.html", "evidence.html", "css/site.css", "manifest.webmanifest", "icons/icon.svg",
  "js/i18n.js", "js/data.js", "js/map.js", "js/relay.js", "js/charts.js", "js/app.js", "js/app-evidence.js", "js/hall.js", "css/hall.css", "css/evidence.css", "js/vendor/qrcode.js",
  "data/meta.json", "data/water.bin", "data/eras.bin", "data/summers.bin", "data/replay2025.bin", "data/series.json", "data/claims.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((file) => new Request(file, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  // Hall messages are live, so only our own files and the fonts may come from the cache.
  const ours = url.origin === self.location.origin || /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (event.request.method !== "GET" || !ours || url.pathname.endsWith(".mp4")) return;
  event.respondWith(
    caches.match(event.request).then((hit) => hit || fetch(event.request).then((reply) => {
      if (reply.ok || reply.type === "opaque") {
        const copy = reply.clone();
        caches.open(CACHE).then((c) => c.put(event.request, copy));
      }
      return reply;
    }))
  );
});
