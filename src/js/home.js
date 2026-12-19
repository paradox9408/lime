/* ===== Badges, sector heatmap, sparkline, buy-plan, weights ===== */
/* 뱃지 */
function bdate(s) {
  var p = s.split('-');
  return p[0] + '.' + p[1] + '.' + p[2];
}
function openBadges() {
  var B = D && D.badge;
  $('md8').classList.add('on');
  if (!B) {
    $('bgrid').innerHTML = '<p class="empty">뱃지 정보를 불러오는 중이에요</p>';
    return;
  }
  var got = B.got || {},
    L = B.list.slice(),
    seen = {};
  try {
    JSON.parse(sget('lime_bseen') || '[]').forEach(function (x) {
      seen[x] = 1;
    });
  } catch (e) {}
  var E = L.filter(function (b) {
      return got[b.id];
    }).sort(function (a, b) {
      return got[b.id] < got[a.id] ? -1 : 1;
    }),
    N = L.filter(function (b) {
      return !got[b.id];
    }).sort(function (a, b) {
      return b.prog - a.prog;
    });
  $('bSub').textContent =
    E.length + '개 획득 · 다음 뱃지까지 ' + (N[0] ? Math.round(N[0].prog * 100) + '%' : '-');
  $('bgrid').innerHTML =
    E.map(function (b) {
      return (
        '<div class="bd on' +
        (seen[b.id] ? '' : ' nw') +
        '"><i>' +
        b.ic +
        '</i><b>' +
        esc(b.nm) +
        '</b><small>' +
        bdate(got[b.id]) +
        '</small></div>'
      );
    }).join('') +
    N.map(function (b) {
      return (
        '<div class="bd"><i>' +
        b.ic +
        '</i><b>' +
        esc(b.nm) +
        '</b><div class="bp"><s style="width:' +
        Math.round(b.prog * 100) +
        '%"></s></div><small>' +
        esc(b.note) +
        '</small></div>'
      );
    }).join('');
  sset('lime_bseen', JSON.stringify(Object.keys(got)));
  $('bcard').style.display = 'none';
}
function badgeCard() {
  var B = D && D.badge;
  if (!B) return;
  var got = B.got || {},
    seen = {};
  try {
    (JSON.parse(sget('lime_bseen') || 'null') || Object.keys(got)).forEach(function (x) {
      seen[x] = 1;
    });
  } catch (e) {}
  if (sget('lime_bseen') === null) {
    sset('lime_bseen', JSON.stringify(Object.keys(got)));
    return;
  }
  var now = Date.now(),
    nw = B.list.filter(function (b) {
      return got[b.id] && !seen[b.id] && now - new Date(got[b.id]).getTime() < 8 * 864e5;
    });
  if (!nw.length) {
    $('bcard').style.display = 'none';
    return;
  }
  $('bcT').textContent =
    '새 뱃지: ' +
    nw
      .map(function (b) {
        return b.ic + ' ' + b.nm;
      })
      .join(', ');
  $('bcard').style.display = '';
}
function heat() {
  var a = (LV && LV.sec) || [],
    w = $('heat');
  if (!a.length) {
    w.parentNode.style.display = 'none';
    return;
  }
  w.parentNode.style.display = '';
  a = a.slice().sort(function (x, y) {
    return y[2] - x[2];
  });
  w.innerHTML = a
    .map(function (x) {
      var d = x[2],
        k = Math.min(Math.abs(d) / 3, 1),
        al = (0.12 + k * 0.78).toFixed(2),
        bg = d >= 0 ? 'rgba(240,68,82,' + al + ')' : 'rgba(49,130,246,' + al + ')';
      return (
        '<div class="ht' +
        (k > 0.5 ? ' dk' : '') +
        '" style="background:' +
        bg +
        '"><b>' +
        x[1] +
        '</b><span>' +
        (d > 0 ? '+' : '') +
        d.toFixed(2) +
        '%</span><small>' +
        x[0] +
        '</small></div>'
      );
    })
    .join('');
}
var SPM = 'v';
$('spm').onclick = function (e) {
  var b = e.target.closest('button');
  if (!b) return;
  SPM = b.dataset.v;
  [].forEach.call(this.children, function (x) {
    x.classList.toggle('on', x === b);
  });
  spark(M);
};
function sparkCmp() {
  var C = D.cmp,
    bn = C && C[SPM],
    nm = SPM === 'q' ? 'QQQ' : 'SPY';
  var svg = $('spks'),
    W = 300,
    H = 64;
  if (!C || !bn || C.me.length < 2) {
    svg.innerHTML = '';
    $('spA').textContent = '';
    $('spB').textContent = '';
    $('spM').textContent = nm + ' 비교 데이터를 준비 중이에요';
    return;
  }
  var me = C.me,
    all = me.concat(
      bn.filter(function (x) {
        return x != null;
      })
    ),
    mn = Math.min.apply(0, all.concat([0])),
    mx = Math.max.apply(0, all.concat([0])),
    rg = mx - mn || 1;
  function Y(v) {
    return 6 + (1 - (v - mn) / rg) * (H - 12);
  }
  function X(i) {
    return (i / (me.length - 1)) * W;
  }
  function pth(a) {
    var d = '',
      st = false;
    a.forEach(function (v, i) {
      if (v == null) return;
      d += (st ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1);
      st = true;
    });
    return d;
  }
  svg.innerHTML =
    '<line x1="0" x2="' +
    W +
    '" y1="' +
    Y(0).toFixed(1) +
    '" y2="' +
    Y(0).toFixed(1) +
    '" stroke="currentColor" stroke-opacity=".25" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/><path d="' +
    pth(bn) +
    '" fill="none" stroke="#aaaaaa" stroke-width="2.2" stroke-dasharray="5 4" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="' +
    pth(me) +
    '" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><line id="xh" y1="0" y2="' +
    H +
    '" stroke="currentColor" stroke-opacity=".6" stroke-width="1" vector-effect="non-scaling-stroke" opacity="0"/><circle id="dot" r="4" fill="currentColor" opacity="0"/>';
  var L = me.length - 1,
    bl = null;
  for (var k = L; k >= 0; k--)
    if (bn[k] != null) {
      bl = bn[k];
      break;
    }
  $('spA').textContent = C.dt[0];
  $('spB').textContent = C.dt[L];
  $('spM').innerHTML =
    '나 <b>' +
    pc(me[L], 1) +
    '</b> · ' +
    nm +
    ' ' +
    (bl != null ? pc(bl, 1) : '-') +
    (bl != null
      ? ' · ' +
        (me[L] >= bl ? '<b>' + f(me[L] - bl, 1) + '%p 앞섬</b>' : f(bl - me[L], 1) + '%p 뒤짐')
      : '');
  var box = $('spk'),
    tip = $('tip'),
    xh = $('xh'),
    dot = $('dot');
  box.onmousemove =
    box.ontouchmove =
    box.ontouchstart =
      function (ev) {
        var r = box.getBoundingClientRect(),
          cx = ev.touches ? ev.touches[0].clientX : ev.clientX,
          i = Math.round(Math.max(0, Math.min(1, (cx - r.left) / r.width)) * L);
        xh.setAttribute('x1', X(i));
        xh.setAttribute('x2', X(i));
        xh.setAttribute('opacity', 1);
        dot.setAttribute('cx', X(i));
        dot.setAttribute('cy', Y(me[i]));
        dot.setAttribute('opacity', 1);
        tip.innerHTML =
          '<span>' +
          C.dt[i] +
          '</span>나 ' +
          pc(me[i], 1) +
          ' · ' +
          nm +
          ' ' +
          (bn[i] != null ? pc(bn[i], 1) : '-');
        tip.style.left = Math.max(18, Math.min(82, (X(i) / W) * 100)) + '%';
        tip.style.opacity = 1;
      };
  box.onmouseleave = box.ontouchend = function () {
    tip.style.opacity = 0;
    xh.setAttribute('opacity', 0);
    dot.setAttribute('opacity', 0);
  };
}
function spark(m) {
  if (SPM !== 'v') return sparkCmp();
  var tr = (D.trend || []).slice(),
    today = new Date().getMonth() + 1 + '/' + new Date().getDate();
  if (tr.length && tr[tr.length - 1][0] === today) tr[tr.length - 1] = [today, m.tv];
  else tr.push([today, m.tv]);
  var svg = $('spks'),
    W = 300,
    H = 64,
    vs = tr.map(function (r) {
      return r[1];
    });
  if (vs.length < 2) {
    svg.innerHTML = '';
    return;
  }
  var mn = Math.min.apply(0, vs),
    mx = Math.max.apply(0, vs),
    rg = mx - mn || 1,
    pts = vs.map(function (v, i) {
      return [(i / (vs.length - 1)) * W, 6 + (1 - (v - mn) / rg) * (H - 12)];
    });
  var d = pts
    .map(function (p, i) {
      return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1);
    })
    .join('');
  svg.innerHTML =
    '<path d="' +
    d +
    ' L' +
    W +
    ' ' +
    H +
    ' L0 ' +
    H +
    'Z" fill="currentColor" fill-opacity=".14"/><path d="' +
    d +
    '" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><line id="xh" y1="0" y2="' +
    H +
    '" stroke="currentColor" stroke-opacity=".6" stroke-width="1" vector-effect="non-scaling-stroke" opacity="0"/><circle id="dot" r="4" fill="currentColor" opacity="0"/>';
  $('spA').textContent = tr[0][0];
  $('spB').textContent = tr[tr.length - 1][0];
  $('spM').textContent = '최근 ' + tr.length + '일 · 원금 $' + f(m.tc, 0);
  var box = $('spk'),
    tip = $('tip'),
    xh = $('xh'),
    dot = $('dot');
  box.onmousemove =
    box.ontouchmove =
    box.ontouchstart =
      function (ev) {
        var r = box.getBoundingClientRect(),
          cx = ev.touches ? ev.touches[0].clientX : ev.clientX,
          i = Math.round(Math.max(0, Math.min(1, (cx - r.left) / r.width)) * (vs.length - 1)),
          p = pts[i];
        xh.setAttribute('x1', p[0]);
        xh.setAttribute('x2', p[0]);
        xh.setAttribute('opacity', 1);
        dot.setAttribute('cx', p[0]);
        dot.setAttribute('cy', p[1]);
        dot.setAttribute('opacity', 1);
        tip.innerHTML = '<span>' + tr[i][0] + '</span>$' + f(vs[i]);
        tip.style.left = Math.max(14, Math.min(86, (p[0] / W) * 100)) + '%';
        tip.style.opacity = 1;
      };
  box.onmouseleave = box.ontouchend = function () {
    tip.style.opacity = 0;
    xh.setAttribute('opacity', 0);
    dot.setAttribute('opacity', 0);
  };
}

/* 조정장 매수 플랜 */
function planNow() {
  var P = D && D.plan;
  if (!P) return null;
  var cur = (M && M.idx && M.idx.ndx && M.idx.ndx.p) || P.cur,
    L = [P.l1, P.l2, P.l3],
    n = DONE[0] ? (DONE[1] ? (DONE[2] ? 3 : 2) : 1) : 0;
  return {
    P: P,
    cur: cur,
    L: L,
    n: n,
    trig: function (k) {
      return k === 0 ? !!P.hit1 || cur <= L[0] : cur <= L[k];
    }
  };
}
function kk(v) {
  return (v / 1000).toFixed(1) + 'k';
}
var mpre = 0;
function mood() {
  var o = [],
    m = M || {},
    v = m.idx && m.idx.vix && m.idx.vix.p;
  if (v)
    o.push('<i class="' + (v >= 30 ? 'hot' : v >= 20 ? 'warm' : '') + '">VIX ' + f(v, 0) + '</i>');
  if (DX && DX.nl != null) {
    var br = DX.br || [],
      pv = br.length > 1 ? br[br.length - 2].nl : null,
      dl = pv != null ? DX.nl - pv : null;
    o.push('<i>주도주 ' + DX.nl + (dl ? (dl > 0 ? ' ▲' : ' ▼') + Math.abs(dl) : '') + '</i>');
  }
  if (CAL) {
    var td = new Date(),
      ts =
        td.getFullYear() +
        '-' +
        ('0' + (td.getMonth() + 1)).slice(-2) +
        '-' +
        ('0' + td.getDate()).slice(-2),
      e = CAL.filter(function (x) {
        return x.k === 'macro' && x.d >= ts;
      })[0];
    if (e) {
      var dd = Math.round((new Date(e.d + 'T00:00:00') - new Date(ts + 'T00:00:00')) / 864e5),
        nm = { fomc: 'FOMC', cpi: 'CPI', job: '고용', pce: 'PCE' }[e.id] || '지표';
      o.push(
        '<i class="' +
          (dd <= 3 ? 'warm' : '') +
          '">' +
          nm +
          ' ' +
          (dd ? 'D-' + dd : '오늘') +
          '</i>'
      );
    }
  }
  if (!mpre && TOK) {
    mpre = 1;
    if (!CAL)
      api('cal')
        .then(function (j) {
          if (j.ok && !CAL) {
            CAL = j.d;
            if (D) plan();
          }
        })
        .catch(function () {});
    if (!DX)
      api('dx')
        .then(function (j) {
          if (j.ok && !DX) {
            DX = j.d;
            sset('lime_dx', JSON.stringify(DX));
            if (D) plan();
          }
        })
        .catch(function () {});
  }
  return o.length ? '<span class="sgm">' + o.join('') + '</span>' : '';
}
function sinceD(md) {
  if (!md) return null;
  var a = String(md).split('/');
  if (a.length < 2) return null;
  var now = new Date(),
    d = new Date(now.getFullYear(), +a[0] - 1, +a[1]);
  if (d > now) d.setFullYear(d.getFullYear() - 1);
  return Math.floor((now - d) / 864e5);
}
function plan() {
  var P = D.plan;
  if (!P) {
    $('sg').style.display = 'none';
    return;
  }
  $('sg').style.display = '';
  var pn = planNow(),
    cur = pn.cur,
    L = pn.L,
    n = pn.n,
    trig = pn.trig,
    b = $('sgb'),
    t = $('sgs'),
    x = $('sgi');
  $('sgA').textContent = '기준선 ' + P.asOf + ' 주봉';
  var dd = (cur / P.peak - 1) * 100,
    now = '나스닥 <b>' + f(cur, 0) + '</b> · 고점 대비 <b>' + pc(dd) + '</b>',
    ch = [];
  if (n > 0 && cur >= P.peak) {
    b.textContent = 'QLD 정리 구간';
    t.innerHTML = '나스닥이 전고점 <b>' + f(P.peak, 0) + '</b>을 회복했어요';
  } else if (n === 3) {
    b.textContent = '회복 대기';
    t.innerHTML = now;
    ch.push('고점까지 ' + pc((P.peak / cur - 1) * 100));
  } else if (trig(n)) {
    b.textContent = n + 1 + '차 매수 구간';
    t.innerHTML = now;
    ch.push('<b>QLD 1/3</b>');
    if (n === 0 && P.hit1 && cur > L[0]) ch.push(P.hit1 + ' 주봉 50주선 이탈');
    else if (n < 2) ch.push(n + 2 + '차까지 ' + pc((L[n + 1] / cur - 1) * 100));
  } else {
    b.textContent = n === 0 ? '지금은 관망' : n + 1 + '차 대기 중';
    t.innerHTML = now;
    ch.push(n + 1 + '차까지 ' + pc((L[n] / cur - 1) * 100));
  }
  x.innerHTML =
    ch
      .map(function (v) {
        return '<i>' + v + '</i>';
      })
      .join('') + mood();
  x.style.display = '';
  var ca = cashAvail(),
    kk2 = $('sgK');
  if (ca == null)
    kk2.innerHTML = '자산 탭 적금·예금에 <b>예수금</b> 통장을 적으면 매수 금액을 계산해줘요';
  else {
    var rc = n < 3 ? ca / (3 - n) : 0,
      fxv = (M && M.fx) || D.fx || 1400;
    kk2.innerHTML =
      '가용 예수금 <b>' +
      won(ca) +
      '</b>' +
      (n < 3 && ca > 0
        ? ' · ' +
          (trig(n) ? '이번 ' + (n + 1) + '차' : n + 1 + '차 때') +
          ' 추천 <b>' +
          won(rc) +
          '</b> <span>≈ $' +
          f(rc / fxv, 0) +
          '</span>'
        : '');
  }
  var lo = L[2] * 0.97,
    hi = P.peak * 1.01;
  function px(v) {
    return Math.max(0, Math.min(100, ((v - lo) / (hi - lo)) * 100)).toFixed(1) + '%';
  }
  var el = $('lad');
  el.style.setProperty('--z', px(cur));
  el.style.setProperty('--pk', px(P.peak));
  var lv = [
    [L[2], '3차', DONE[2]],
    [L[1], '2차', DONE[1]],
    [L[0], '1차', DONE[0]],
    [P.peak, '고점', false]
  ];
  el.innerHTML =
    '<div class="ln"></div>' +
    lv
      .map(function (l) {
        return (
          '<div class="mk' +
          (l[2] ? ' hit' : '') +
          '" style="left:' +
          px(l[0]) +
          '"><i></i>' +
          l[1] +
          '<small>' +
          kk(l[0]) +
          '</small></div>'
        );
      })
      .join('') +
    '<div class="cur" style="left:' +
    px(cur) +
    '"><span>지금</span></div>';
  var ST = [
    ['1차 · 50주선 ' + f(L[0], 0), 'QLD 1/3 + 하락 큰 개별주 물타기'],
    ['2차 · 50주선 −5% ' + f(L[1], 0), 'QLD 1/3'],
    ['3차 · 120주선 ' + f(L[2], 0), 'QLD 1/3'],
    ['정리 · 전고점 ' + f(P.peak, 0) + ' 회복', 'QLD 매도']
  ];
  $('stp').innerHTML = ST.map(function (s, i) {
    var d = i < 3 && DONE[i],
      dist = [L[0], L[1], L[2], P.peak][i] / cur - 1,
      em;
    if (i < 3)
      em =
        '<button class="ck' +
        (d ? ' on' : '') +
        '" onclick="tgStep(' +
        i +
        ')">' +
        (d ? '✓ 실행함' : trig(i) ? '조건 충족' : pc(dist * 100)) +
        '</button>';
    else em = '<em>' + pc(dist * 100) + '</em>';
    return (
      '<li' +
      (d ? ' class="done"' : '') +
      '><span class="n">' +
      (d ? '✓' : i < 3 ? i + 1 : '✓') +
      '</span><span class="tx"><b>' +
      s[0] +
      '</b><span>' +
      s[1] +
      '</span></span>' +
      em +
      '</li>'
    );
  }).join('');
  var S = P.series,
    W = 320,
    Hh = 120,
    all = [];
  S.forEach(function (r) {
    all.push(r[1], r[2], r[3]);
  });
  var mn = Math.min.apply(0, all),
    mx = Math.max.apply(0, all);
  function X(i) {
    return (i / (S.length - 1)) * W;
  }
  function Y(v) {
    return 6 + (1 - (v - mn) / (mx - mn)) * (Hh - 12);
  }
  function pth(k) {
    return S.map(function (r, i) {
      return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(r[k]).toFixed(1);
    }).join('');
  }
  var svg = $('sgc');
  svg.innerHTML =
    '<path d="' +
    pth(3) +
    '" fill="none" stroke="#aaaaaa" stroke-width="2" vector-effect="non-scaling-stroke"/><path d="' +
    pth(2) +
    '" fill="none" stroke="var(--ink)" stroke-width="2" vector-effect="non-scaling-stroke"/><path d="' +
    pth(1) +
    '" fill="none" stroke="var(--tx)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><line id="xh2" y1="0" y2="' +
    Hh +
    '" stroke="var(--mu)" stroke-width="1" vector-effect="non-scaling-stroke" opacity="0"/>';
  var box = svg.parentNode,
    tip = $('tip2'),
    xh = $('xh2');
  box.onmousemove =
    box.ontouchmove =
    box.ontouchstart =
      function (e) {
        var r = box.getBoundingClientRect(),
          i = Math.round(
            Math.max(
              0,
              Math.min(1, ((e.touches ? e.touches[0].clientX : e.clientX) - r.left) / r.width)
            ) *
              (S.length - 1)
          ),
          d = S[i];
        xh.setAttribute('x1', X(i));
        xh.setAttribute('x2', X(i));
        xh.setAttribute('opacity', 1);
        tip.style.opacity = 1;
        tip.style.left = Math.max(18, Math.min(82, (X(i) / W) * 100)) + '%';
        tip.textContent = d[0] + ' · 나스닥 ' + f(d[1], 0) + ' · 50주 ' + f(d[2], 0);
      };
  box.onmouseleave = box.ontouchend = function () {
    tip.style.opacity = 0;
    xh.setAttribute('opacity', 0);
  };
}
var PSTEP = null;
function doStep() {
  var n = DONE[0] ? (DONE[1] ? 2 : 1) : 0;
  PSTEP = n;
  op();
  if (!D) return;
  $('md').querySelector('h3').textContent = n + 1 + '차 매수 기록';
  var b = [].filter.call($('uSel').children, function (x) {
    return x.dataset.v === 'QLD';
  })[0];
  if (b) {
    b.click();
    $('uQ').focus();
  } else {
    $('uSel').querySelector('.nw').click();
    $('uT').value = 'QLD';
    $('uT').oninput();
  }
}
function tgStep(i) {
  setStep(i, !DONE[i]);
}
function setStep(i, v) {
  DONE[i] = v;
  if (!v) for (var k = i + 1; k < 3; k++) DONE[k] = false;
  plan();
  post({ a: 'plan', i: i, v: v })
    .then(function (j) {
      if (j.ok) {
        DONE = j.done;
        if (D.plan) D.plan.done = DONE;
        sset('lime_d', JSON.stringify(D));
        toast(v ? i + 1 + '차 실행으로 기록했어요' : '체크를 해제했어요');
      } else toast(j.err || '저장 실패');
    })
    .catch(function (e) {
      if (e.message !== 'auth') toast('저장하지 못했어요');
    });
}

/* 비중 */
var WK = 'th';
function weights() {
  var H = M.H,
    d;
  if (WK === 'th') {
    var held = {};
    H.forEach(function (h) {
      held[h.t] = h;
    });
    d = (D.themes || [])
      .map(function (g) {
        var ts = g.t.filter(function (t) {
          return held[t];
        });
        return [
          g.n,
          ts.join(', '),
          ts.reduce(function (a, t) {
            return a + held[t].w;
          }, 0) * 100
        ];
      })
      .filter(function (g) {
        return g[2] > 0;
      });
    var cov = {};
    (D.themes || []).forEach(function (g) {
      g.t.forEach(function (t) {
        cov[t] = 1;
      });
    });
    var oth = H.filter(function (h) {
      return !cov[h.t];
    });
    if (oth.length)
      d.push([
        '기타',
        oth
          .map(function (h) {
            return h.t;
          })
          .join(', '),
        oth.reduce(function (a, h) {
          return a + h.w;
        }, 0) * 100
      ]);
  } else {
    var R = {};
    H.forEach(function (h) {
      var k = h.role || '미설정';
      R[k] = R[k] || { t: [], w: 0 };
      R[k].t.push(h.t);
      R[k].w += h.w * 100;
    });
    d = ['핵심', '성장 베팅', '관찰용', '정리 예정', '미설정']
      .filter(function (k) {
        return R[k];
      })
      .map(function (k) {
        return [k, R[k].t.join(', '), R[k].w];
      });
  }
  d.sort(function (a, b) {
    return b[2] - a[2];
  });
  $('wbar').innerHTML = d
    .map(function (g, i) {
      return (
        '<span title="' +
        esc(g[0]) +
        '" style="flex:' +
        Math.max(g[2], 0.8) +
        ';background:' +
        COLS[i % COLS.length] +
        '"></span>'
      );
    })
    .join('');
  $('leg').innerHTML = d
    .map(function (g, i) {
      return (
        '<li><i style="background:' +
        COLS[i % COLS.length] +
        '"></i><b>' +
        esc(g[0]) +
        '<small>' +
        esc(g[1]) +
        '</small></b><em>' +
        g[2].toFixed(1) +
        '%</em></li>'
      );
    })
    .join('');
  var top = H[0],
    n = $('wnote');
  if (top && top.w > 0.5) {
    n.style.display = '';
    n.innerHTML =
      '<b>' +
      top.t +
      ' 한 종목이 ' +
      (top.w * 100).toFixed(1) +
      '%</b> — 계좌 손익이 사실상 한 종목에 좌우돼요';
  } else n.style.display = 'none';
}
$('wch').onclick = function (e) {
  var b = e.target.closest('.chip');
  if (!b) return;
  [].forEach.call(this.children, function (x) {
    x.classList.toggle('on', x === b);
  });
  WK = b.dataset.k;
  weights();
};
