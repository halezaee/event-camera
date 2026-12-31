// Kill switch for the old SnapQuest service worker at /event-camera/ (the app moved to /snapquest/ on 31 Dec 2026).
// Installed copies of the old app pick this worker up on their next update check: it removes the old app's caches,
// unregisters itself and sends any open window to the same place under /snapquest/.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter((k) => { const m = /^sq-v1\.0\.(\d+)$/.exec(k); return m && +m[1] <= 25; }).map((k) => caches.delete(k)));
    await self.registration.unregister();
    const cs = await self.clients.matchAll({ type: "window" });
    for (const c of cs) {
      const u = new URL(c.url);
      const rest = u.pathname.replace(/^\/event-camera\/?/, "").replace(/^(index|404)\.html$/, "");
      try { c.navigate("/snapquest/" + rest + u.search + u.hash); } catch (err) {}
    }
  })());
});
