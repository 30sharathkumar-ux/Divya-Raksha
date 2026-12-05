/* Auvira service worker: makes the app installable and usable offline
 * (network first, cached copy as fallback). */
const CACHE = 'auvira-v8';
const SHELL = ['./', 'css/styles.css', 'js/detect.js', 'js/router.js', 'js/content.js', 'js/i18n.js', 'js/sms.js', 'js/share.js', 'js/speech.js', 'js/ui.js', 'js/shell.js',
  'js/voice.js',
  'js/pages/home.js',
  'js/pages/check.js',
  'js/pages/result.js',
  'js/pages/learn.js',
  'js/pages/practice.js',
  'js/pages/alerts.js',
  'js/pages/history.js',
  'js/pages/help.js',
  'js/pages/family.js',
  'js/pages/sms.js',
  'js/pages/callshield.js',
  'js/pages/about.js',
  'js/pages/mictest.js',
  'js/app.js', 'icon.svg', 'manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).pathname.includes('/api/')) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match('./')))
  );
});
