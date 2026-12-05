/* Divya Raksha service worker: makes the app installable and usable offline
 * (network first, cached copy as fallback). */
const CACHE = 'auvira-v8';
const SHELL = [
  './',
  'css/styles.css',
  'js/detect.js',
  'js/reports.js',
  'js/router.js',
  'js/content.js',
  'js/storage.js',
  'js/i18n.js',
  'js/sms.js',
  'js/share.js',
  'js/speech.js',
  'js/ui.js',
  'js/view.js',
  'js/shell.js',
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
  'js/app.js',
  'icon.svg',
  'manifest.webmanifest',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('auvira-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.includes('/api/')) return;
  if (url.search) {
    if (req.mode === 'navigate') e.respondWith(fetch(url.origin + url.pathname).catch(() => caches.match('./')));
    return;
  }
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (!res.ok) return res;
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match('./')))
  );
});
