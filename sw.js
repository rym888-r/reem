// Network first, cached copy when offline
const CACHE = "reem-v3";
const FILES = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "badge.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone();
    if (r.ok) caches.open(CACHE).then(c => c.put(e.request, copy));
    return r;
  }).catch(() => caches.match(e.request)));
});

self.addEventListener("periodicsync", e => e.waitUntil((async () => {
  const r = await (await caches.open("reem-data")).match("state");
  if (!r) return;
  const day = new Date().toLocaleDateString("en-CA"), now = new Date().toTimeString().slice(0,5);
  const due = (await r.json()).filter(t => t.doneOn !== day && t.time <= now);
  if (due.length) await self.registration.showNotification("لسا في مهام ما أنجزتيها يا ريم",
    { body: due.map(t => t.name).join("، "), icon: "icon-192.png", badge: "badge.png", tag: "reem" });
})()));
self.addEventListener("notificationclick", e => { e.notification.close(); e.waitUntil(clients.openWindow("./")); });
