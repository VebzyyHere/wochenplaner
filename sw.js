/* Wochenplaner — Service Worker

   Zweck: die App startet vom Homescreen auch ohne Netz.

   Bewusst **network-first** für die Seite selbst. Die naheliegende Variante
   (cache-first) ist schneller, aber sie zeigt nach einer Veröffentlichung
   tagelang die alte Fassung — genau der Fehler, der in diesem Projekt schon
   zu „die Seite sieht alt aus" geführt hat. Hier gilt: gibt es Netz, kommt
   die frische Datei; gibt es keins, kommt die letzte gespeicherte.

   Fremde Adressen wie Supabase und Open-Meteo werden nie angefasst.
   Ein zwischengespeicherter Plan wäre schlimmer als kein Plan.
*/

const V = "wp-v1.86";
const SCHALE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png"
];
const appDateien = new Set(SCHALE.map(pfad => new URL(pfad, self.registration.scope).href));

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(V)
      .then(c => Promise.allSettled(SCHALE.map(u => c.add(new Request(u, { cache: "reload" })))))
  );
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const namen = await caches.keys();
    // Andere Projekte auf derselben GitHub-Pages-Domain teilen diesen Speicher.
    await Promise.all(namen.filter(n => /^wp-v\d+\.\d+$/.test(n) && n !== V).map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

// Die App darf das Warten abkürzen, wenn der Nutzer „Jetzt laden" tippt.
self.addEventListener("message", e => {
  if (e.data === "uebernehmen") self.skipWaiting();
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // Auch Planlinks und die Beispielwoche verwenden dieselbe HTML-Datei.
  url.search = "";
  url.hash = "";
  if (!appDateien.has(url.href)) return;

  e.respondWith((async () => {
    try {
      const frisch = await fetch(req);
      if (frisch && frisch.ok) {
        const c = await caches.open(V);
        await c.put(url.href, frisch.clone()).catch(() => {});
      }
      return frisch;
    } catch (err) {
      const c = await caches.open(V);
      const treffer = await c.match(url.href);
      if (treffer) return treffer;
      if (req.mode === "navigate") {
        const seite = await c.match("./index.html");
        if (seite) return seite;
      }
      throw err;
    }
  })());
});
