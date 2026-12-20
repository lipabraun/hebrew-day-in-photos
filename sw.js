// רשת קודם, בלי מטמון HTTP, כדי שעדכון יגיע בפתיחה רגילה.
// העותק השמור משמש רק כשאין חיבור.
const C = 'hdip-v2';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon.svg'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(C).then(c => Promise.all(ASSETS.map(u =>
      fetch(u, { cache: 'no-store' }).then(r => r.ok ? c.put(u, r) : null).catch(() => null)
    )))
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request.url, { cache: 'no-store' }).then(r => {
      if (r.ok) {
        const copy = r.clone();
        caches.open(C).then(c => c.put(e.request, copy));
      }
      return r;
    }).catch(() =>
      caches.match(e.request).then(m =>
        m || (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())
      )
    )
  );
});
