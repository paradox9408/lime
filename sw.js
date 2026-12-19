// 라임 서비스워커 — 알림만 담당 (오프라인 캐시 없음)
// /api/macro 와 index.html 은 가로채지 않는다. 예전 캐시가 남아 있으면 지운다.
var SWV = 'lime-sw-3';
self.addEventListener('install', function () {
  self.skipWaiting();
});
self.addEventListener('activate', function (e) {
  e.waitUntil(
    Promise.all([
      self.clients.claim(),
      caches.keys().then(function (ks) {
        return Promise.all(
          ks.map(function (k) {
            return caches.delete(k);
          })
        );
      })
    ])
  );
});
self.addEventListener('push', function (e) {
  var d = {};
  try {
    d = e.data ? e.data.json() : {};
  } catch (x) {
    d = { body: e.data && e.data.text() };
  }
  e.waitUntil(
    self.registration.showNotification(d.title || '라임', {
      body: d.body || '',
      icon: 'icon-192.png',
      badge: 'icon-192.png',
      tag: d.tag || undefined,
      data: { url: d.url || './' }
    })
  );
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
      for (var i = 0; i < cs.length; i++) {
        if ('focus' in cs[i]) {
          cs[i].navigate(url).catch(function () {});
          return cs[i].focus();
        }
      }
      return self.clients.openWindow(url);
    })
  );
});
