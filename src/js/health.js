/* ===== Fundamentals / health cards for holdings and watchlist ===== */
/* 건강 */
var HK = 'w';
function bn(v) {
  if (v == null) return '-';
  return v >= 1e6
    ? '$' + (v / 1e6).toFixed(2) + 'T'
    : v >= 1e3
      ? '$' + (v / 1e3).toFixed(1) + 'B'
      : '$' + v.toFixed(0) + 'M';
}
var HSEG = 'hold',
  WH = sjson('lime_wh'),
  whbusy = 0;
function hCard(h, x, dd, sub) {
  var ch = x.chg || {};
  function cv(k) {
    return ch[k] != null
      ? '<span class="chg ' +
          (ch[k] < 0 ? 'dn' : 'up') +
          '">' +
          (ch[k] < 0 ? '↓' : '↑') +
          Math.abs(ch[k]).toFixed(0) +
          '%</span>'
      : '';
  }
  var s =
    '<div class="hc"><div class="hh">' +
    lgo(h) +
    '<div class="nm"><b>' +
    h.t +
    '</b><span>' +
    sub +
    '</span></div></div>' +
    '<div class="mg"><div><small>PER</small><b>' +
    (x.pe ? x.pe.toFixed(1) + '배' : x.eps != null && x.eps < 0 ? '적자' : '-') +
    '</b>' +
    cv('pe') +
    '</div><div><small>EPS (주당순이익)</small><b class="' +
    (x.eps < 0 ? 'dn' : '') +
    '">' +
    (x.eps != null ? (x.eps < 0 ? '−' : '') + '$' + Math.abs(x.eps).toFixed(2) : '-') +
    '</b></div><div><small>PSR</small><b>' +
    (x.ps ? x.ps.toFixed(1) + '배' : '-') +
    '</b>' +
    cv('ps') +
    '</div>' +
    '<div><small>매출 (최근 1년)</small><b>' +
    bn(x.rev) +
    '</b></div><div><small>매출 성장률</small><b class="' +
    c(x.revG) +
    '">' +
    (x.revG != null ? pc(x.revG) : '-') +
    '</b></div><div><small>영업이익률</small><b class="' +
    (x.opm < 0 ? 'dn' : '') +
    '">' +
    (x.opm != null ? x.opm.toFixed(1) + '%' : '-') +
    '</b></div></div>';
  if (x.sur && x.sur.length) {
    var hit = x.sur.filter(function (e) {
      return e.s != null && e.s >= 0;
    }).length;
    s +=
      '<div class="sub2"><span>실적 서프라이즈 (최근 ' +
      x.sur.length +
      '분기)</span><span class="dots">' +
      x.sur
        .map(function (e) {
          return (
            '<i' +
            (e.s != null && e.s >= 0 ? '' : ' class="m"') +
            ' title="' +
            esc(e.q) +
            ' ' +
            pc(e.s) +
            '"></i>'
          );
        })
        .join('') +
      '</span><span class="abl">' +
      hit +
      '/' +
      x.sur.length +
      ' 비트</span></div>';
  }
  if (x.rec) {
    var r = x.rec,
      tt = r.b + r.h + r.s || 1;
    s +=
      '<div class="sub2"><span>애널리스트 ' +
      tt +
      '명</span><span class="ab"><span style="flex:' +
      (r.b || 0.01) +
      ';background:var(--charcoal)"></span><span style="flex:' +
      (r.h || 0.01) +
      ';background:#C3C8CF"></span><span style="flex:' +
      (r.s || 0.01) +
      ';background:#7C8591"></span></span><span class="abl">매수 ' +
      Math.round((r.b / tt) * 100) +
      '%</span></div>';
  }
  if (x.tp && x.tp.mean && h.p) {
    var t = x.tp,
      up = (t.mean / h.p - 1) * 100,
      rg = t.hi - t.lo || 1,
      cp = Math.max(0, Math.min(100, ((h.p - t.lo) / rg) * 100)),
      mp = ((t.mean - t.lo) / rg) * 100;
    s +=
      '<div class="tpw"><div class="r1"><span>목표주가 (평균)</span><span><b>$' +
      f(t.mean) +
      '</b><em class="' +
      c(up) +
      '">' +
      pc(up) +
      '</em></span></div><div class="tpb"><span class="mn" style="left:' +
      mp.toFixed(1) +
      '%"></span><span class="cu" style="left:' +
      cp.toFixed(1) +
      '%"></span></div><div class="r2"><span>최저 $' +
      f(t.lo, 0) +
      '</span><span>최고 $' +
      f(t.hi, 0) +
      '</span></div></div>';
  }
  s +=
    '<div class="hm">시총 ' +
    bn(x.mc) +
    (x.h52 && h.p
      ? ' · 52주 고점 $' + f(x.h52) + ' 대비 <b class="dn">' + dd.toFixed(1) + '%</b>'
      : '') +
    (ch.since ? ' · 화살표는 ' + ch.since + ' 대비' : '') +
    '</div></div>';
  return s;
}
function hSort(A) {
  if (HK === 'pe')
    A.sort(function (p, q) {
      return (p.x.pe || 1e9) - (q.x.pe || 1e9);
    });
  else if (HK === 'dd')
    A.sort(function (p, q) {
      return p.dd - q.dd;
    });
  return A;
}
function renderHealth() {
  if (HSEG === 'watch') return renderHealthW();
  var HL = D.health || {};
  var E = M.H.filter(function (h) {
    return h.earn && h.earn.dd >= 0;
  }).sort(function (a, b) {
    return a.earn.dd - b.earn.dd;
  });
  $('ern').innerHTML = E.length
    ? E.map(function (h) {
        var e = h.earn;
        return (
          '<div class="ec"><span class="d">' +
          (e.dd === 0 ? 'D-DAY' : 'D-' + e.dd) +
          '</span><b>' +
          h.t +
          '</b><span>' +
          e.d +
          (e.eps != null ? '<br>예상 EPS $' + f(e.eps) : '') +
          '</span></div>'
        );
      }).join('')
    : '<div class="empty" style="padding:8px 0">150일 안에 예정된 발표가 없어요</div>';
  var A = hSort(
    M.H.map(function (h) {
      var x = HL[h.t] || {};
      return { h: h, x: x, dd: x.h52 ? (h.p / x.h52 - 1) * 100 : 0 };
    })
  );
  $('hList').innerHTML = A.map(function (o) {
    return hCard(o.h, o.x, o.dd, '비중 ' + (o.h.w * 100).toFixed(1) + '%');
  }).join('');
}
function renderHealthW() {
  var L = WL || [];
  if (!L.length) {
    $('hList').innerHTML = WL
      ? '<p class="empty">아직 관심종목이 없어요<br>종목 탭 → 관심에서 담을 수 있어요</p>'
      : '<div class="sk"><i style="width:40%"></i><i style="width:80%;height:14px"></i></div>';
    return;
  }
  var A = hSort(
    L.map(function (w) {
      var x = (WH && WH[w.t]) || null;
      return {
        h: { t: w.t, logo: w.logo, p: w.p },
        x: x,
        w: w,
        dd: x && x.h52 && w.p ? (w.p / x.h52 - 1) * 100 : 0
      };
    })
  );
  $('hList').innerHTML = A.map(function (o) {
    var sub = esc(o.w.memo || o.w.n || '') + (o.w.ed ? ' · 실적 ' + esc(o.w.ed) : '');
    if (!o.x)
      return (
        '<div class="hc"><div class="hh">' +
        lgo(o.h) +
        '<div class="nm"><b>' +
        o.h.t +
        '</b><span>' +
        sub +
        '</span></div></div><div class="mg"><div><small>PER</small><i class="sk2"></i></div><div><small>EPS</small><i class="sk2"></i></div><div><small>PSR</small><i class="sk2"></i></div></div></div>'
      );
    return hCard(o.h, o.x, o.dd, sub);
  }).join('');
}
function loadWH() {
  if (!WL) loadWatch();
  if (whbusy) return;
  whbusy = 1;
  api('wh')
    .then(function (j) {
      whbusy = 0;
      if (!j.ok) return;
      WH = Object.assign(WH || {}, j.d.h || {});
      sset('lime_wh', JSON.stringify(WH));
      if (HSEG === 'watch') renderHealth();
      if (j.d.more) setTimeout(loadWH, 61000);
    })
    .catch(function () {
      whbusy = 0;
    });
}
$('hseg').onclick = function (e) {
  var b = e.target.closest('button');
  if (!b) return;
  HSEG = b.dataset.v;
  [].forEach.call(this.children, function (x) {
    x.classList.toggle('on', x === b);
  });
  $('hch').children[0].textContent = HSEG === 'watch' ? '담은순' : '비중순';
  if (D) renderHealth();
  if (HSEG === 'watch') loadWH();
};
$('hch').onclick = function (e) {
  var b = e.target.closest('.chip');
  if (!b) return;
  [].forEach.call(this.children, function (x) {
    x.classList.toggle('on', x === b);
  });
  HK = b.dataset.k;
  renderHealth();
};
