// Poxit Pro offline support.
// The quote tool page is fetched fresh whenever there is signal; the phone keeps a copy so the
// tool still opens with no reception. If the signal is too slow and the saved copy is shown,
// the fresh page is saved in the background and the tool shows "New version ready, tap to update".
// Only the quote tool itself is handled here: the CRM, the sheet and Google are never touched.
const CACHE = 'poxit-pro-v1';
const SHELL = [
  './', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'vendor/html2canvas-1.4.1.min.js', 'vendor/jspdf-2.5.1.umd.min.js',
  'fonts/PxMont-400.ttf', 'fonts/PxMont-600.ttf', 'fonts/PxMont-700.ttf', 'fonts/PxMont-800.ttf',
  'fonts/PxOpen-400.ttf', 'fonts/PxOpen-400i.ttf', 'fonts/PxOpen-600.ttf', 'fonts/PxOpen-700.ttf'
];
const PAGE_WAIT_MS = 4000;

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    // one missing file must not stop the rest being saved
    return Promise.all(SHELL.map(function (u) { return c.add(new Request(u, { cache: 'reload' })).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('poxit-pro-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

const scopePath = new URL(self.registration.scope).pathname;            // e.g. /poxit-pro/
function isToolPage(url) {
  const p = url.pathname;
  return p === scopePath || p === scopePath + 'index.html' || p === scopePath + 'draft.html';
}
function isToolAsset(url) {
  const rest = url.pathname.slice(scopePath.length);
  return /^(vendor|fonts)\//.test(rest) || /^(manifest\.json|icon-192\.png|icon-512\.png|apple-touch-icon\.png)$/.test(rest);
}
function tellPages(msg) {
  self.clients.matchAll({ type: 'window' }).then(function (list) { list.forEach(function (c) { c.postMessage(msg); }); });
}

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.indexOf(scopePath) !== 0) return;
  if (url.pathname.indexOf(scopePath + 'crm/') === 0) return;

  if (req.mode === 'navigate' && isToolPage(url)) {
    // fresh first; the saved copy if there's no signal or it's too slow
    const key = url.pathname.endsWith('draft.html') ? 'draft.html' : 'index.html';
    const fresh = fetch(req, { cache: 'no-store' }).then(function (res) {
      if (!res || !res.ok) return res;
      const copy = res.clone();
      return caches.open(CACHE).then(function (c) { return c.put(key, copy); }).then(function () { return res; });
    });
    let servedSaved = false;
    const timer = new Promise(function (resolve) { setTimeout(resolve, PAGE_WAIT_MS); });
    e.respondWith(Promise.race([fresh.catch(function () { return null; }), timer.then(function () { return null; })]).then(function (res) {
      if (res && res.ok) return res;
      return caches.open(CACHE).then(function (c) { return c.match(key); }).then(function (saved) {
        if (saved) { servedSaved = true; return saved; }
        return fresh;              // nothing saved yet: wait for the network
      });
    }));
    // keep going in the background so the fresh copy is saved, then offer it
    e.waitUntil(fresh.then(function (res) { if (servedSaved && res && res.ok) tellPages({ type: 'poxit-update-ready' }); }).catch(function () {}));
    return;
  }

  if (isToolAsset(url)) {
    // libraries, fonts and icons rarely change: saved copy first, refreshed when online
    e.respondWith(caches.open(CACHE).then(function (cache) {
      return cache.match(req, { ignoreSearch: true }).then(function (saved) {
        const fresh = fetch(req).then(function (res) { if (res && res.ok) cache.put(req, res.clone()); return res; }).catch(function () { return saved; });
        return saved || fresh;
      });
    }));
  }
});
