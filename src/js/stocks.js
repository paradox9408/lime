/* ===== Holdings list, row expand, mini chart ===== */
/* 종목 */
var SK = 'val',
  OPEN = {};
function lgo(h) {
  var t = esc(h.t),
    sm = h.t.length > 3 ? ' style="font-size:10.5px"' : '';
  return h.logo
    ? '<div class="lg im"><img src="' +
        esc(h.logo) +
        '" alt="" onerror="this.parentNode.classList.remove(\'im\');this.parentNode.innerHTML=\'<span' +
        (sm ? ' style=&quot;font-size:10.5px&quot;' : '') +
        '>' +
        t +
        '</span>\'"></div>'
    : '<div class="lg"><span' + sm + '>' + t + '</span></div>';
}
function renderStocks() {
  var H = M.H.slice(),
    top = H.slice(0, 3),
    etc = H.slice(3),
    d = top.map(function (h) {
      return [h.t, h.w * 100];
    });
  if (etc.length)
    d.push([
      '기타 ' + etc.length + '종목',
      etc.reduce(function (a, h) {
        return a + h.w;
      }, 0) * 100
    ]);
  $('wq').innerHTML =
    '<div class="wbar">' +
    d
      .map(function (g, i) {
        return '<span style="flex:' + g[1] + ';background:' + COLS[i] + '"></span>';
      })
      .join('') +
    '</div><ul>' +
    d
      .map(function (g, i) {
        return (
          '<li><i style="background:' +
          COLS[i] +
          '"></i>' +
          g[0] +
          ' <b>' +
          g[1].toFixed(1) +
          '%</b></li>'
        );
      })
      .join('') +
    '</ul>';
  H.sort(function (a, b) {
    return b[SK] - a[SK];
  });
  $('allList').innerHTML = H.map(function (h) {
    return (
      '<div class="row" onclick="tg(\'' +
      h.t +
      '\')">' +
      lgo(h) +
      '<div class="nm"><b>' +
      h.t +
      '</b><span>' +
      f(h.q, h.q % 1 ? 2 : 0) +
      '주 · <em class="' +
      c(h.dc) +
      '" style="font-style:normal;font-weight:600">오늘 ' +
      pc(h.dc) +
      '</em></span></div><div class="rt"><b class="amt">$' +
      f(h.val) +
      '</b><span class="' +
      c(h.pl) +
      '"><i class="amt">' +
      sg(h.pl) +
      '$' +
      f(Math.abs(h.pl)) +
      '</i> (' +
      pc(h.ret * 100) +
      ')</span></div></div>' +
      det(h)
    );
  }).join('');
}
function tg(t) {
  OPEN[t] = !OPEN[t];
  var e = $('d_' + t);
  if (e) e.classList.toggle('on', OPEN[t]);
}
function det(h) {
  var z = h.z,
    body =
      '<div class="kv"><div><small>현재가</small><b>$' +
      f(h.p) +
      '</b></div><div><small>평단</small><b>$' +
      f(h.avg) +
      '</b></div><div><small>비중</small><b>' +
      (h.w * 100).toFixed(1) +
      '%</b></div></div>' +
      mini(h);
  if (z && z.s1 && z.r1 && z.s1[0] && z.r1[1]) {
    var lo = z.s1[0],
      hi = z.r1[1],
      pos = Math.max(0, Math.min(1, (h.p - lo) / (hi - lo))) * 100;
    body +=
      '<div class="rng"><div class="ll"><span>1차 지지 ' +
      f(z.s1[0]) +
      '~' +
      f(z.s1[1]) +
      '</span><span>1차 저항 ' +
      f(z.r1[0]) +
      '~' +
      f(z.r1[1]) +
      '</span></div><div class="t"><div class="f" style="width:' +
      pos.toFixed(1) +
      '%"></div><div class="d" style="left:' +
      pos.toFixed(1) +
      '%"></div></div><div class="ll"><span>지지까지 ' +
      pc((z.s1[1] / h.p - 1) * 100) +
      '</span><span>저항까지 ' +
      pc((z.r1[0] / h.p - 1) * 100) +
      '</span></div></div>';
  }
  if (h.role) body += '<span class="tag">' + esc(h.role) + '</span>';
  if (h.hist && h.hist.length)
    body +=
      '<p class="fl" style="margin-top:14px">잔고 변동</p><ul class="mv">' +
      h.hist
        .slice(0, 6)
        .map(function (r) {
          return (
            '<li><span>' +
            r[0].slice(5).replace('-', '/') +
            (r[4] ? ' · ' + esc(r[4]) : '') +
            '</span><b>' +
            (r[1] === '매수' ? '+' : '−') +
            f(r[2], r[2] % 1 ? 2 : 0) +
            '주 · $' +
            f(r[3]) +
            '</b></li>'
          );
        })
        .join('') +
      '</ul>';
  return '<div class="det' + (OPEN[h.t] ? ' on' : '') + '" id="d_' + h.t + '">' + body + '</div>';
}
function mini(h) {
  var v = (h.px || []).slice();
  if (v.length < 5) return '';
  v[v.length - 1] = h.p;
  var z = h.z || {},
    W = 300,
    Hh = 96,
    ex = [];
  if (z.s1 && z.s1[0]) ex.push(z.s1[0]);
  if (z.r1 && z.r1[1]) ex.push(z.r1[1]);
  var lo = Math.min.apply(0, v.concat(ex)),
    hi = Math.max.apply(0, v.concat(ex)),
    avgIn = h.avg >= lo * 0.9 && h.avg <= hi * 1.1;
  if (avgIn) {
    lo = Math.min(lo, h.avg);
    hi = Math.max(hi, h.avg);
  }
  var pd = (hi - lo) * 0.06 || 1;
  lo -= pd;
  hi += pd;
  function Y(p) {
    return (1 - (p - lo) / (hi - lo)) * Hh;
  }
  function X(i) {
    return (i / (v.length - 1)) * W;
  }
  var d = v
    .map(function (p, i) {
      return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p).toFixed(1);
    })
    .join('');
  function band(a, b, col) {
    if (!a || !b) return '';
    var y1 = Y(b),
      y2 = Y(a);
    return (
      '<rect x="0" y="' +
      y1.toFixed(1) +
      '" width="' +
      W +
      '" height="' +
      Math.max(2, y2 - y1).toFixed(1) +
      '" fill="' +
      col +
      '"/>'
    );
  }
  var svg =
    '<svg class="mc" viewBox="0 0 ' +
    W +
    ' ' +
    Hh +
    '" preserveAspectRatio="none">' +
    band(z.r1 && z.r1[0], z.r1 && z.r1[1], 'rgba(240,68,82,.16)') +
    band(z.s1 && z.s1[0], z.s1 && z.s1[1], 'rgba(59,228,119,.28)') +
    (avgIn
      ? '<line x1="0" x2="' +
        W +
        '" y1="' +
        Y(h.avg).toFixed(1) +
        '" y2="' +
        Y(h.avg).toFixed(1) +
        '" stroke="var(--mu)" stroke-dasharray="4 4" stroke-width="1" vector-effect="non-scaling-stroke"/>'
      : '') +
    '<path d="' +
    d +
    '" fill="none" stroke="var(--tx)" stroke-width="1.8" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><circle cx="' +
    W +
    '" cy="' +
    Y(v[v.length - 1]).toFixed(1) +
    '" r="3.5" fill="var(--charcoal)"/></svg>';
  return (
    '<div class="mcw"><div class="mch"><span>최근 3개월</span><span class="mcl"><i style="background:rgba(59,228,119,.5)"></i>지지 <i style="background:rgba(240,68,82,.35)"></i>저항' +
    (avgIn ? ' <i class="ds"></i>평단' : '') +
    '</span></div>' +
    svg +
    (avgIn
      ? ''
      : '<div class="mcn">내 평단 $' +
        f(h.avg) +
        ' · 3개월 가격대보다 ' +
        (h.avg < lo ? '아래' : '위') +
        '에 있어요</div>') +
    '</div>'
  );
}
$('sch').onclick = function (e) {
  var b = e.target.closest('.chip');
  if (!b) return;
  [].forEach.call(this.children, function (x) {
    x.classList.toggle('on', x === b);
  });
  SK = b.dataset.k;
  renderStocks();
};
