// Garde les pages sur l'appareil : réseau d'abord, copie locale si hors connexion
const CACHE = 'mpouck-v70';
const FILES = ['./', 'index.html', 'pages/blog.html', 'pages/contact.html', 'pages/a-propos.html', 'pages/confidentialite.html', 'pages/conditions.html', 'articles/le-pouvoir-des-bonnes-habitudes.html',
  'articles/la-revolte.html', 'css/style.css', 'css/pages.css', 'css/article.css',
  'js/articles.js', 'js/images.js', 'js/stats.js', 'js/main.js', 'js/avis.js', 'js/contact.js', 'js/blog.js', 'js/choix.js', 'js/article.js', 'js/search.js', 'js/menu.js', 'js/confort.js', 'js/analytics.js', 'js/track.js', 'js/profil.js', 'js/lecteurs.js', 'js/mes.js',
  'img/logo-stylo.webp', 'img/hero0.jpg', 'img/auteur.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
// Les images sont gardées à part : une fois téléchargées, elles sont lues sur l'appareil
const IMAGES = 'mpouck-images';
self.addEventListener('activate', e => e.waitUntil((async () => {
  const anciens = (await caches.keys()).filter(k => k.startsWith('mpouck-v') && k !== CACHE);
  await Promise.all(anciens.map(k => caches.delete(k)));
  // À chaque nouvelle version du site, les images du site sont retéléchargées
  const c = await caches.open(IMAGES);
  await Promise.all((await c.keys()).filter(r => new URL(r.url).origin === location.origin).map(r => c.delete(r)));
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.hostname.endsWith('supabase.co') || url.pathname.includes('admin')) return;
  if (e.request.destination === 'image') {
    e.respondWith(caches.open(IMAGES).then(async c => {
      const garde = await c.match(e.request);
      if (garde) return garde;
      try {
        const r = await fetch(e.request);
        if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()).catch(() => {});
        return r;
      } catch (err) { return (await caches.match(e.request, { ignoreSearch: true })) || Response.error(); }
    }));
    return;
  }
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
