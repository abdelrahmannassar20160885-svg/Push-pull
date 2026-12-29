// Offline support: keeps the app and its fonts cached so it opens with no signal in the gym.
const C = "pp-v11";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" }))).then(() => { c.add(new Request("photos.js", { cache: "reload" })).catch(() => {}); }))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => {
    const net = fetch(e.request).then(res => {
      if (res && (res.ok || res.type === "opaque")) { const copy = res.clone(); caches.open(C).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => hit || (e.request.mode === "navigate" ? caches.match("index.html") : undefined));
    return hit || net;
  }));
});

// Rest-timer notification: buttons and tap-to-open.
self.addEventListener("notificationclick", e => {
  const a = e.action;
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    const c = cs[0];
    if (a === "add15" || a === "skip") { if (c) c.postMessage({ restAction: a }); return; }
    if (c && "focus" in c) return c.focus();
    return self.clients.openWindow("./");
  }));
});
