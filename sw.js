/* sw.js — per aprire Master Plan anche senza rete.
   Prima prova la rete (così vedi sempre la versione nuova); se non c'è, usa l'ultima copia salvata.
   I dati non passano di qui: stanno in localStorage e si sincronizzano da soli (dati.js).
   Qui arrivano anche le notifiche push (le manda la funzione masterplan-notifiche). */
const CASSA = "masterplan-v36";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  const nostro = u.origin === location.origin || u.host === "cdn.jsdelivr.net" || u.host.endsWith("fonts.googleapis.com") || u.host.endsWith("fonts.gstatic.com");
  if (!nostro) return;   // Supabase e il resto: sempre e solo rete
  e.respondWith(fetch(r).then(risp => {
    if (risp.ok) { const c = risp.clone(); caches.open(CASSA).then(k => k.put(r, c)); }
    return risp;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then(c => c || Response.error())));
});

self.addEventListener("push", e => {
  const d = e.data ? e.data.json() : {};
  e.waitUntil(self.registration.showNotification(d.titolo || "Master Plan", {
    body: d.testo || "", icon: "icona-192.png", badge: "icona-192.png", tag: d.tag || "masterplan", data: { url: d.url || "./" },
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || "./", self.registration.scope).href;
  e.waitUntil((async () => {
    const finestre = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const f of finestre) { if ("focus" in f) return f.focus(); }
    return self.clients.openWindow(url);
  })());
});
