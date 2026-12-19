/* ===== Holdings model and top-level render / home hero ===== */
/* ---------- 계산 ---------- */
function model() {
  var q = (LV && LV.q) || {},
    H = D.hold.map(function (h) {
      var L = q[h.t],
        p = L ? L.c : h.p,
        dp,
        d;
      if (L) {
        dp = L.dp;
        d = L.d;
      } else if (h.prev) {
        d = h.p - h.prev;
        dp = (d / h.prev) * 100;
      } else {
        d = 0;
        dp = 0;
      }
      var val = h.q * p,
        pl = val - h.cost;
      return Object.assign({}, h, {
        p: p,
        dc: dp || 0,
        dd: d || 0,
        val: val,
        pl: pl,
        ret: h.cost ? pl / h.cost : 0,
        day: h.q * (d || 0)
      });
    });
  var tv = H.reduce(function (a, h) {
      return a + h.val;
    }, 0),
    tc = H.reduce(function (a, h) {
      return a + h.cost;
    }, 0),
    day = H.reduce(function (a, h) {
      return a + h.day;
    }, 0);
  H.forEach(function (h) {
    h.w = tv ? h.val / tv : 0;
  });
  H.sort(function (a, b) {
    return b.val - a.val;
  });
  var fx = (LV && LV.fx) || D.fx,
    idx = (LV && LV.idx) || D.idx || {};
  return {
    H: H,
    tv: tv,
    tc: tc,
    pl: tv - tc,
    ret: tc ? (tv - tc) / tc : 0,
    day: day,
    dayP: tv - day ? (day / (tv - day)) * 100 : 0,
    fx: fx,
    idx: idx
  };
}

/* ---------- 렌더 ---------- */
var M = null;
function render() {
  if (!D) return;
  M = model();
  if (typeof shareSafe === 'function' && shareSafe()) {
    if (DX) renderDX();
    if (CAL) renderCal();
    return;
  }
  renderHome();
  renderStocks();
  renderHealth();
  if (NEWS) renderNews();
  if (!wpre) {
    wpre = 1;
    setTimeout(function () {
      loadWatch();
      if (HSEG === 'watch') loadWH();
    }, 600);
  }
}
function renderHome() {
  var m = M;
  $('hV').textContent = '$' + f(m.tv);
  $('hK').textContent = '약 ' + Math.round((m.tv * m.fx) / 1e4).toLocaleString() + '만 원';
  $('hC').innerHTML = '<b>' + pc(m.ret * 100) + '</b><span>오늘 ' + pc(m.dayP) + '</span>';
  $('hL').textContent = PRIV ? '총 수익률' : '총 평가금액';
  var hp = $('hP');
  hp.innerHTML =
    '수익 ' +
    (m.pl >= 0 ? '▲' : '▼') +
    ' <span class="amt">$' +
    f(Math.abs(m.pl), 0) +
    '</span>&nbsp;' +
    pc(m.ret * 100);
  hp.className = 'pill ' + (m.pl >= 0 ? 'pu' : 'pd');
  var ms = LV && LV.ms,
    sl = !ms
      ? ''
      : ms.s === 'regular'
        ? '정규장 · 실시간'
        : ms.s === 'pre-market'
          ? '프리장 · 전일 종가 기준'
          : ms.s === 'post-market'
            ? '애프터 · 정규장 종가 기준'
            : ms.hol
              ? '휴장 · ' + ms.hol
              : '장 마감 · 종가 기준';
  $('hD').innerHTML =
    (ms && ms.s === 'regular' ? '오늘' : '전일') +
    ' <b class="' +
    (m.day >= 0 ? 'tu' : 'td') +
    '">' +
    ar(m.day) +
    ' <span class="amt">$' +
    f(Math.abs(m.day), 0) +
    '</span>&nbsp;' +
    pc(m.dayP) +
    '</b>' +
    (sl ? '<span class="ses' + (ms.s === 'regular' ? ' on' : '') + '">' + sl + '</span>' : '');
  heat();
  accounts(m);
  goal(m);
  ygCard();
  savCard();
  budCard();
  badgeCard();
  spark(m);
  var x = m.idx;
  function ix(id, o, dg) {
    $(id).textContent = o && o.p ? f(o.p, dg) : '-';
    var e = $(id + 'c');
    if (o && o.cp != null) {
      e.className = c(o.cp);
      e.textContent = ar(o.cp) + ' ' + Math.abs(o.cp * 100).toFixed(1) + '%';
    }
  }
  ix('iN', x.ndx, 0);
  ix('iS', x.spx, 0);
  ix('iV', x.vix, 1);
  if (x.vix && x.vix.p) {
    var v = x.vix.p,
      md = v < 15 ? '평온' : v < 20 ? '보통' : v < 30 ? '불안' : '공포';
    $('iV').innerHTML = f(v, 1) + ' <span class="mood">' + md + '</span>';
  }
  $('iF').textContent = f(m.fx, 1);
  plan();
  ruleCard();
  weights();
}
