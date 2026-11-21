// Permet de jouer sans connexion internet.
// Change le numéro de version quand tu modifies un fichier, pour forcer la mise à jour.
const CACHE = "incognito-v46";
const FILES = [
  "./",
  "index.html",
  "css/style.css",
  "js/config.js",
  "js/privacy.js",
  "js/words.js",
  "js/words-en.js",
  "js/words-es.js",
  "js/missions.js",
  "js/missions-en.js",
  "js/missions-es.js",
  "js/mimes.js",
  "js/mimes-en.js",
  "js/mimes-es.js",
  "js/app.js",
  "manifest.webmanifest",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

// Réseau d'abord (pour récupérer les nouveaux mots), cache si hors-ligne
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match("index.html")))
  );
});
