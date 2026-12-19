/* ===== Core helpers: DOM lookup, localStorage, number/text formatters, toast ===== */
var API = '__API__';
var MODE = 'login',
  CH = [],
  TOK = null,
  D = null,
  LV = null,
  NEWS = null,
  DONE = [false, false, false],
  SETUP = false,
  PIN1 = null,
  BUSY = false,
  liveTimer = null;
var COLS = ['#0E8A3E', '#3BE477', '#A3EFBC', '#9AA1AB', '#C3C8CF', '#E2E5E9', '#EEF0F2'];
var TT = { home: '포트폴리오', stk: '종목', ast: '자산', cal: '일정', nws: '뉴스' };
function $(i) {
  return document.getElementById(i);
}
function sget(k) {
  try {
    return localStorage.getItem(k);
  } catch (e) {
    return null;
  }
}
function sjson(k) {
  try {
    return JSON.parse(sget(k) || 'null');
  } catch (e) {
    return null;
  }
}
function sset(k, v) {
  try {
    if (v === null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch (e) {}
}
function f(n, d) {
  d = d == null ? 2 : d;
  if (n == null || !isFinite(n)) return '-';
  return Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
}
function sg(n) {
  return n > 0 ? '+' : n < 0 ? '−' : '';
}
function c(n) {
  return n > 0 ? 'up' : n < 0 ? 'dn' : '';
}
function ar(n) {
  return n > 0 ? '▲' : n < 0 ? '▼' : '';
}
function pc(n, d) {
  return n == null || !isFinite(n) ? '-' : sg(n) + Math.abs(n).toFixed(d == null ? 1 : d) + '%';
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, function (x) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x];
  });
}
function toast(m) {
  var t = $('toast');
  t.textContent = m;
  t.classList.add('on');
  clearTimeout(t._h);
  t._h = setTimeout(function () {
    t.classList.remove('on');
  }, 2600);
}
