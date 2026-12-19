/* ===== Bottom tab navigation ===== */
/* 탭 */
function go(p) {
  if (typeof shareSafe === 'function' && shareSafe() && !shareTabOk(p)) p = 'stk';
  [].forEach.call(document.querySelectorAll('.pg'), function (x) {
    x.classList.toggle('on', x.id === 'p_' + p);
  });
  [].forEach.call(document.querySelectorAll('#tb button, #sn button'), function (b) {
    b.classList.toggle('on', b.dataset.p === p);
  });
  $('ttl').textContent = TT[p];
  $('sc').scrollTop = 0;
  sset('lime_tab', p);
  if (p === 'nws' && TOK) loadNews();
  if (p === 'cal' && TOK) loadCal();
  if (p === 'stk' && typeof shareSafe === 'function' && shareSafe()) applyShareSeg();
  else {
    if (p === 'stk' && SEG === 'watch' && TOK) loadWatch();
    if (p === 'stk' && SEG === 'disc' && TOK) loadDX();
    if (p === 'stk' && SEG === 'hlt' && HSEG === 'watch' && TOK) loadWH();
  }
}
function bindNav(id) {
  var n = $(id);
  if (!n) return;
  n.onclick = function (e) {
    var b = e.target.closest('button');
    if (b) go(b.dataset.p);
  };
}
bindNav('tb');
bindNav('sn');
