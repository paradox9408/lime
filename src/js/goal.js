/* ===== Target-asset goal card and editor ===== */
/* 목표 자산 */
var GR = +(sget('lime_gr') || 0) || null;
function penSum() {
  var t = 0;
  (D.pen || []).forEach(function (a) {
    t += a.cash;
    a.items.forEach(function (x) {
      t += x.q * (x.p || x.avg);
    });
  });
  return t;
}
function fvAt(pv, pmt, i, n) {
  var g = Math.pow(1 + i, n);
  return pv * g + (i ? (pmt * (g - 1)) / i : pmt * n);
}
function ymTxt(n) {
  var d = new Date();
  d.setMonth(d.getMonth() + n);
  return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월';
}
function goal(m) {
  var w = $('goalW'),
    g = D.goal;
  if (!g) {
    w.innerHTML =
      '<button class="gnone" onclick="goalOpen()"><span><svg class="si" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg></span><div><b>목표 자산을 정해보세요</b><small>언제까지 얼마 모을지 정하면 진행률과 예상 도달 시점을 보여줘요</small></div><em>›</em></button>';
    return;
  }
  var r = (GR || g.r || 8) / 100,
    i = Math.pow(1 + r, 1 / 12) - 1,
    cur = m.tv * m.fx + (g.pen ? penSum() : 0) + savTot(),
    p = cur / g.amt,
    now = new Date(),
    y = +g.dt.slice(0, 4),
    mo = +g.dt.slice(5, 7),
    left = (y - now.getFullYear()) * 12 + (mo - 1 - now.getMonth());
  var mon = (g.mon || 0) * 1e4,
    n = null;
  for (var k = 0; k <= 600; k++) {
    if (fvAt(cur, mon, i, k) >= g.amt) {
      n = k;
      break;
    }
  }
  var need =
    left > 0 ? ((g.amt - cur * Math.pow(1 + i, left)) * i) / (Math.pow(1 + i, left) - 1) : null;
  var h =
    '<div class="sh"><h2>목표 자산</h2><span class="idx">/0.2</span><button class="gedit" onclick="goalOpen()">수정</button></div>' +
    '<div class="gtop"><b>' +
    won(cur) +
    '</b><span>/ ' +
    won(g.amt) +
    '</span><em>' +
    (p * 100).toFixed(1) +
    '%</em></div>' +
    '<div class="gbar"><i style="width:' +
    Math.min(100, p * 100).toFixed(1) +
    '%"></i>' +
    [25, 50, 75]
      .map(function (q) {
        return '<s style="left:' + q + '%"></s>';
      })
      .join('') +
    '</div>' +
    '<div class="gsub"><span>목표 ' +
    y +
    '.' +
    ('0' + mo).slice(-2) +
    (left > 0 ? ' · ' + left + '개월 남음' : ' · 기한 지남') +
    '<button class="glk" onclick="goalOpen()">수정</button></span><span>' +
    gMix(m, g) +
    '</span></div>';
  h += '<div class="gcalc">';
  if (p >= 1) h += '<p>' + IC('trophy', 15) + '목표를 달성했어요! 새 목표를 정해보세요</p>';
  else {
    if (mon > 0)
      h +=
        '<p>매달 <b>' +
        f(g.mon, 0) +
        '만 원</b> 넣으면 <b>' +
        (n === null ? '50년 이상' : ymTxt(n)) +
        '</b> 도달' +
        (n !== null && left > 0
          ? ' <em class="' +
            (n <= left ? 'up' : 'dn') +
            '">' +
            (n <= left ? '목표보다 ' + (left - n) + '개월 빨라요' : n - left + '개월 늦어요') +
            '</em>'
          : '') +
        '</p>';
    if (need !== null)
      h +=
        '<p>기한에 맞추려면 매달 <b>' +
        (need <= 0
          ? '추가 투자 없이도 가능'
          : '약 ' + Math.ceil(need / 1e4).toLocaleString() + '만 원') +
        '</b></p>';
  }
  h +=
    '<div class="grc">' +
    [5, 8, 12]
      .map(function (x) {
        return (
          '<button class="' +
          (Math.round(r * 100) === x ? 'on' : '') +
          '" onclick="GR=' +
          x +
          ";sset('lime_gr','" +
          x +
          '\');goal(M)">연 ' +
          x +
          '%</button>'
        );
      })
      .join('') +
    '<span>가정 수익률</span></div></div>';
  w.innerHTML = h;
}
function goalOpen() {
  var g = D.goal || {};
  $('gA').value = fw(g.amt);
  $('gD').value = g.dt || new Date().getFullYear() + 5 + '-12';
  $('gM').value = fw((g.mon || 0) * 1e4);
  gpSel(String(g.pen !== false));
  $('md7').classList.add('on');
}
function gpSel(v) {
  [].forEach.call($('gP').children, function (x) {
    x.classList.toggle('on', x.dataset.v === v);
  });
  $('gP').dataset.v = v;
}
$('gP').onclick = function (e) {
  var b = e.target.closest('button');
  if (b) gpSel(b.dataset.v);
};
function goalGo() {
  var b = $('gGo'),
    a = wv($('gA').value);
  if (!(a > 0)) {
    toast('목표 금액을 넣어주세요');
    return;
  }
  b.disabled = true;
  post({
    a: 'goalset',
    amt: a,
    dt: $('gD').value,
    mon: wv($('gM').value) / 1e4,
    pen: $('gP').dataset.v,
    r: GR || 8
  })
    .then(function (j) {
      b.disabled = false;
      if (j.ok) {
        $('md7').classList.remove('on');
        toast(j.msg);
        reloadAll(true);
      } else toast(j.err || '저장 실패');
    })
    .catch(function (e) {
      b.disabled = false;
      if (e.message !== 'auth') toast('저장하지 못했어요');
    });
}
