/* Lets Altair open with no signal. Its own files come from the network when there is one (so updates show on the
   next refresh) and from the copy saved on the last visit when there isn't. GitHub sync and fonts aren't touched. */
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open('altair').then(c => c.add('./'))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok){ const copy = res.clone(); e.waitUntil(caches.open('altair').then(c => c.put(r, copy))); }
    return res;
  }).catch(async () => (await caches.match(r, {ignoreSearch:true})) || (r.mode === 'navigate' && await caches.match('./')) || Response.error()));
});
