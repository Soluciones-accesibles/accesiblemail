// Accesiblemail: permite instalar la app y abrirla aunque falle la conexión.
// Solo guarda los archivos propios de la app. Nunca guarda correos, contactos ni datos de la sesión.
const VERSION = "accesiblemail-1";
const ARCHIVOS = ["./", "manifest.webmanifest", "icono-192.png", "icono-512.png"];
self.addEventListener("install", ev => ev.waitUntil(
  caches.open(VERSION).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, {cache: "reload"})))).then(() => self.skipWaiting())));
self.addEventListener("activate", ev => ev.waitUntil(
  caches.keys().then(l => Promise.all(l.filter(n => n.startsWith("accesiblemail-") && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", ev => {
  const p = ev.request, u = new URL(p.url);
  if (p.method !== "GET" || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  if (p.mode === "navigate"){
    // Primero la versión publicada, para tener siempre la última; la guardada solo sirve sin conexión.
    // La dirección con la que vuelve Microsoft trae un código de entrada: esa no se guarda.
    ev.respondWith(fetch(p.url, {cache: "no-cache", credentials: "same-origin"}).then(r => {
      if (r.ok && !u.search && u.href === self.registration.scope){ const copia = r.clone(); ev.waitUntil(caches.open(VERSION).then(c => c.put("./", copia))); }
      return r;
    }).catch(() => caches.match("./")));
    return;
  }
  ev.respondWith(fetch(p).catch(() => caches.match(p).then(r => r || Response.error())));
});
