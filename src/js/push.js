/* ===== Web push subscription and service worker registration ===== */
/* 알림 */
var VAPID = '__VAPID__';
function b64u(s) {
  var p = '='.repeat((4 - (s.length % 4)) % 4),
    b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')),
    a = new Uint8Array(b.length);
  for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  return a;
}
function pushState() {
  var t = $('pushT');
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    t.textContent = '알림 (홈 화면 앱에서만 가능)';
    return;
  }
  if (
    typeof Notification !== 'undefined' &&
    Notification.permission === 'granted' &&
    sget('lime_push') === '1'
  )
    t.textContent = '알림 켜짐, 눌러서 테스트';
  else t.textContent = '알림 켜기';
}
function pushOn() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    toast('아이폰 홈 화면에 추가한 라임 앱에서 켤 수 있어요');
    return;
  }
  if (Notification.permission === 'granted' && sget('lime_push') === '1') {
    api('ptest')
      .then(function (j) {
        toast(Array.isArray(j.r) ? '테스트 알림을 보냈어요' : '알림 서버 설정이 아직 안 됐어요');
      })
      .catch(function () {});
    return;
  }
  Notification.requestPermission()
    .then(function (p) {
      if (p !== 'granted') {
        toast('알림이 허용되지 않았어요 · 설정 앱에서 바꿀 수 있어요');
        throw new Error('deny');
      }
      return navigator.serviceWorker.register('sw.js').then(function () {
        return navigator.serviceWorker.ready;
      });
    })
    .then(function (reg) {
      return reg.pushManager.getSubscription().then(function (s) {
        return (
          s ||
          reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID) })
        );
      });
    })
    .then(function (sub) {
      return post({ a: 'psub', sub: sub.toJSON() });
    })
    .then(function (j) {
      if (j.ok) {
        sset('lime_push', '1');
        pushState();
        toast('알림을 켰어요. 한 번 더 누르면 테스트 알림이 와요');
      } else toast(j.err || '알림을 켜지 못했어요');
    })
    .catch(function (e) {
      if (e.message !== 'deny' && e.message !== 'auth') toast('알림을 켜지 못했어요');
    });
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
