/* ===== App bootstrap: restore session, first paint, live loop ===== */
/* 시작 */
(function () {
  TOK = sget('lime_t');
  var Q = {};
  location.search
    .slice(1)
    .split('&')
    .forEach(function (x) {
      var k = x.split('=');
      if (k[0]) Q[k[0]] = decodeURIComponent(k[1] || '');
    });
  var t = Q.tab;
  if (t && TT[t]) go(t);
  var hidAt = 0;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) hidAt = Date.now();
    else if (hidAt && Date.now() - hidAt > 10 * 60e3) {
      go(typeof shareSafe === 'function' && shareSafe() ? 'stk' : 'home');
      [].forEach.call(document.querySelectorAll('.md.on'), function (m) {
        m.classList.remove('on');
      });
    }
  });
  if (!TOK) {
    showOb();
    return;
  }
  $('ob').classList.add('off');
  applyPriv();
  applyShare();
  var c = sget('lime_d');
  if (c) {
    try {
      D = JSON.parse(c);
      DONE = (D.plan && D.plan.done) || DONE;
      render();
      setStt((D.asOf || '') + ' 기준', true);
    } catch (e) {}
  }
  if (!splash()) showQuote(pickQuote());
  reloadAll(false);
  startLive();
  rptCard();
  if (Q.r) {
    history.replaceState(null, '', location.pathname);
    openRpt(Q.r);
  }
  if (Q.badge) {
    history.replaceState(null, '', location.pathname);
    setTimeout(openBadges, 1500);
  }
})();
