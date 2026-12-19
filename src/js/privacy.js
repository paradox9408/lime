/* ===== Home amount privacy toggle ===== */
var PRIV = sget('lime_priv') === '1';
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
