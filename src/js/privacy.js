/* ===== Home amount privacy toggle + Share-Safe Mode ===== */
var PRIV = sget('lime_priv') === '1';
var SHARE = sget('lime_share') === '1';
var SHARE_TAB = null,
  SHARE_SEG = null;
function applyPriv() {
  $('ph').classList.toggle('priv', PRIV);
  var e = $('eye');
  if (e)
    e.innerHTML = PRIV
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A10 10 0 0 1 12 5c5 0 9 4.5 10 7a12 12 0 0 1-2.5 3.6M6.6 6.6A12 12 0 0 0 2 12c1 2.5 5 7 10 7 1.6 0 3.1-.4 4.4-1.1"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
}
function togPriv(e) {
  if (e) e.stopPropagation();
  PRIV = !PRIV;
  sset('lime_priv', PRIV ? '1' : '0');
  applyPriv();
  if (M) renderHome();
  toast(PRIV ? '홈 카드를 접었어요' : '홈 카드를 펼쳤어요');
}
function shareSafe() {
  return !!SHARE;
}
function tabOrd() {
  return SHARE ? ['stk', 'cal'] : ['home', 'stk', 'ast', 'cal', 'nws'];
}
function shareTabOk(p) {
  return !SHARE || p === 'stk' || p === 'cal';
}
function applyShareSeg() {
  if (!SHARE) {
    $('stkH').style.display = SEG === 'hold' ? '' : 'none';
    $('stkW').style.display = SEG === 'watch' ? '' : 'none';
    $('stkD').style.display = SEG === 'disc' ? '' : 'none';
    $('stkH2').style.display = SEG === 'hlt' ? '' : 'none';
    [].forEach.call($('seg').children, function (x) {
      x.classList.toggle('on', x.dataset.v === SEG);
    });
    return;
  }
  SEG = 'disc';
  [].forEach.call($('seg').children, function (x) {
    x.classList.toggle('on', x.dataset.v === 'disc');
  });
  $('stkH').style.display = 'none';
  $('stkW').style.display = 'none';
  $('stkD').style.display = '';
  $('stkH2').style.display = 'none';
  if (TOK && typeof loadDX === 'function') loadDX();
}
function applyShare() {
  var ph = $('ph');
  ph.classList.toggle('share', SHARE);
  var bar = $('shareBar'),
    foot = $('shareFoot'),
    st = $('shareSt'),
    btn = $('shareBtn');
  if (bar) bar.hidden = !SHARE;
  if (foot) foot.hidden = !SHARE;
  if (st) st.textContent = SHARE ? '켜짐' : '꺼짐';
  if (btn) {
    btn.classList.toggle('on', SHARE);
    btn.setAttribute('aria-pressed', SHARE ? 'true' : 'false');
  }
  applyShareSeg();
  if (SHARE) {
    var cur = document.querySelector('.pg.on');
    var p = cur ? cur.id.slice(2) : 'stk';
    if (!shareTabOk(p)) go('stk');
    else if (p === 'stk') applyShareSeg();
    if (DX) renderDX();
    if (CAL) renderCal();
  }
}
function togShare(e) {
  if (e) e.stopPropagation();
  var cur = document.querySelector('.pg.on');
  if (!SHARE && cur) SHARE_TAB = cur.id.slice(2);
  if (!SHARE && typeof SEG !== 'undefined') SHARE_SEG = SEG;
  SHARE = !SHARE;
  sset('lime_share', SHARE ? '1' : '0');
  applyShare();
  if (SHARE) {
    toast('공유 안심 모드를 켰어요');
    if ($('p_stk').classList.contains('on') || !shareTabOk((cur && cur.id.slice(2)) || 'home'))
      go('stk');
    else if (CAL) renderCal();
  } else {
    toast('공유 안심 모드를 껐어요');
    SEG = SHARE_SEG || 'hold';
    applyShareSeg();
    if (D) render();
    if (DX) renderDX();
    if (CAL) renderCal();
    if (NEWS) renderNews();
    if (SHARE_TAB && TT[SHARE_TAB]) go(SHARE_TAB);
    SHARE_TAB = null;
    SHARE_SEG = null;
  }
}
