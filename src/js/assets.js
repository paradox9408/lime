/* ===== Yearly profit goal, cashflow, rules, insurance, savings ===== */
/* 연간 투자 수익 목표 */
var YGY = null;
function ygCard() {
  var w = $('ygW'),
    g = D.yg;
  if (!g || g.prof == null) {
    w.dataset.on = '0';
    gtabs();
    return;
  }
  w.dataset.on = '1';
  $('gtabY').textContent = g.y + ' 투자 수익';
  var y = g.y,
    a = g.amt,
    p = g.prof,
    mo = g.mo || [],
    cm = new Date().getMonth() + 1,
    h =
      '<div class="sh"><h2>' +
      y +
      ' 투자 수익</h2><span class="idx">/0.3</span><button class="gedit" onclick="ygOpen()">' +
      (a ? '수정' : '목표 정하기') +
      '</button></div>';
  h +=
    '<div class="gtop"><b class="' +
    (p < 0 ? 'dn' : '') +
    '">' +
    (p < 0 ? '−' : '') +
    won(Math.abs(p)) +
    '</b>' +
    (a ? '<span>/ ' + won(a) + '</span><em>' + ((p / a) * 100).toFixed(1) + '%</em>' : '') +
    '</div>';
  if (a)
    h +=
      '<div class="gbar"><i style="width:' +
      Math.max(0, Math.min(100, (p / a) * 100)).toFixed(1) +
      '%"></i>' +
      [25, 50, 75]
        .map(function (q) {
          return '<s style="left:' + q + '%"></s>';
        })
        .join('') +
      '</div>';
  var mx = Math.max.apply(
    null,
    mo
      .map(function (v) {
        return Math.abs(v || 0);
      })
      .concat([a || 0, 1])
  );
  h +=
    '<div class="ygm">' +
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
      .map(function (i) {
        var v = mo[i - 1],
          ht = v == null ? 0 : Math.max(2, (Math.abs(v) / mx) * 100);
        return (
          '<div class="' +
          (i === cm ? 'cur' : '') +
          '"><span><i class="' +
          (v != null && v < 0 ? 'neg' : '') +
          '" style="height:' +
          ht.toFixed(0) +
          '%"></i></span><small>' +
          i +
          '</small></div>'
        );
      })
      .join('') +
    (a ? '<s style="bottom:' + ((a / mx) * 100 * 0.78 + 18).toFixed(0) + 'px"></s>' : '') +
    '</div>';
  var sub = [];
  if (a) {
    var left = a - p,
      ml = 12 - cm;
    sub.push(
      left <= 0
        ? IC('trophy', 14) + '목표 달성!'
        : '남은 <b>' +
            won(left) +
            '</b>' +
            (ml > 0 ? ' · 월평균 <b>' + won(left / ml) + '</b> 필요' : ' · 이번 달이 마지막')
    );
  }
  sub.push('실현 수익 ' + (g.real < 0 ? '−' : '') + won(Math.abs(g.real || 0)));
  if (g.pu != null && g.fxn)
    sub.push(
      '달러 기준 ' +
        (g.pu < 0 ? '−' : '+') +
        '$' +
        f(Math.abs(g.pu), 0) +
        ' · 환율 영향 ' +
        (g.prof - g.pu * g.fxn < 0 ? '−' : '+') +
        won(Math.abs(g.prof - g.pu * g.fxn))
    );
  if (g.start) sub.push(g.start + '부터 계산');
  sub.push(
    '<button class="glk" onclick="ygOpen()">' + (a ? '목표 수정' : '목표 정하기') + '</button>'
  );
  h += '<div class="gsub"><span>' + sub.join(' · ') + '</span></div>';
  if (cm === 12 && !g.next)
    h +=
      '<button class="ygn" onclick="ygOpen(' +
      (y + 1) +
      ')">' +
      (y + 1) +
      '년 수익 목표 미리 정하기 ›</button>';
  else if (g.next)
    h += '<p class="ygx">' + (y + 1) + '년 목표 ' + won(g.next) + ' · 1월 1일부터 시작해요</p>';
  w.innerHTML = h;
  gtabs();
}
function ygOpen(y) {
  var g = D.yg || {},
    cy = g.y || new Date().getFullYear();
  YGY = y || cy;
  $('ygY').innerHTML = [cy, cy + 1]
    .map(function (v) {
      return (
        '<button data-v="' + v + '"' + (v === YGY ? ' class="on"' : '') + '>' + v + '년</button>'
      );
    })
    .join('');
  function fill() {
    var v = YGY === cy ? g.amt : g.next;
    $('ygA').value = fw(v);
  }
  fill();
  $('ygY').onclick = function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    YGY = +b.dataset.v;
    [].forEach.call(this.children, function (x) {
      x.classList.toggle('on', x === b);
    });
    fill();
  };
  $('md10').classList.add('on');
}
function ygGo() {
  var b = $('ygGo'),
    a = wv($('ygA').value);
  b.disabled = true;
  post({ a: 'ygset', y: String(YGY), amt: a })
    .then(function (j) {
      b.disabled = false;
      if (j.ok) {
        $('md10').classList.remove('on');
        toast(j.msg);
        reloadAll(true);
      } else toast(j.err || '저장 실패');
    })
    .catch(function (e) {
      b.disabled = false;
      if (e.message !== 'auth') toast('저장하지 못했어요');
    });
}

/* 월 돈 흐름 */
var BK = [
  ['live', '생활비', 'var(--mu)'],
  ['save', '적금', '#767676'],
  ['inv', '투자', 'var(--ink)'],
  ['emg', '비상금', 'var(--s4)']
];
var LVOP = false,
  PAYDAY = 25;
function ymNow() {
  var d = new Date();
  if (d.getDate() < PAYDAY) d = new Date(d.getFullYear(), d.getMonth() - 1, 1);
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2);
}
function ymSpan(ym) {
  var y = +ym.slice(0, 4),
    m = +ym.slice(5),
    n = m === 12 ? 1 : m + 1;
  return m + '/' + PAYDAY + '~' + n + '/' + (PAYDAY - 1);
}
function budCard() {
  var w = $('budW'),
    B = (D && D.bud) || {},
    cur = ymNow(),
    ym = cur,
    old = false;
  if (!(B[ym] && B[ym].inc)) {
    var pk = Object.keys(B)
      .sort()
      .filter(function (k) {
        return k < cur && B[k].inc;
      })
      .pop();
    if (pk) {
      ym = pk;
      old = true;
    }
  }
  var r = B[ym],
    mo = +ym.slice(5),
    h =
      '<div class="sh"><h2>' +
      mo +
      '월 월급 돈 흐름' +
      (ym === cur ? ' <span class="bing">진행 중</span>' : '') +
      '</h2><span class="idx">/0.5</span><button class="gedit" onclick="budOpen()">' +
      (r && !old ? '수정' : '기록') +
      '</button></div><p class="bsp">' +
      ymSpan(ym) +
      (old ? " · 지난 기록이에요. 이번 기록은 '기록'을 눌러 적어요" : '') +
      '</p>';
  if (!r || !r.inc) {
    var pv = Object.keys(B).sort().pop();
    h +=
      '<button class="gnone" onclick="budOpen()"><span>' +
      IC('wallet', 22, 'si') +
      '</span><div><b>이번 달 돈 흐름을 적어보세요</b><small>수입을 생활비·적금·투자·비상금으로 어떻게 나눴는지 기록해요' +
      (pv ? ' · 마지막 기록 ' + +pv.slice(5) + '월' : '') +
      '</small></div><em>›</em></button>';
  } else {
    var rx = r;
    r = Object.assign({}, r, {
      save: Math.max(0, (r.save || 0) - (r.savx || 0)),
      inv: Math.max(0, (r.inv || 0) - (r.invx || 0))
    });
    var used = 0;
    BK.forEach(function (k) {
      used += r[k[0]] || 0;
    });
    var rest = r.inc - used;
    h +=
      '<div class="gtop"><b>' +
      won(r.inc) +
      '</b><span>수입</span><em>저축률 ' +
      Math.round((((r.save || 0) + (r.inv || 0)) / r.inc) * 100) +
      '%</em></div>';
    h +=
      '<div class="bbar">' +
      BK.map(function (k) {
        var v = r[k[0]] || 0;
        return v ? '<i style="flex:' + v + ';background:' + k[2] + '"></i>' : '';
      }).join('') +
      (rest > 0 ? '<i style="flex:' + rest + ';background:var(--card)"></i>' : '') +
      '</div>';
    var pk = Object.keys(B)
        .sort()
        .filter(function (k) {
          return k < ym;
        })
        .pop(),
      pl = pk && B[pk].lv,
      lvh = '';
    if (r.lv) {
      var rl = lvNorm(r.lv);
      pl = pl && lvNorm(pl);
      r = Object.assign({}, r, { lv: rl });
      var L = LVC.filter(function (c) {
          return rl[c[0]];
        }).sort(function (a, b) {
          return (a[2] > b[2] ? 1 : a[2] < b[2] ? -1 : 0) || rl[b[0]] - rl[a[0]];
        }),
        big = null,
        fx = 0;
      L.forEach(function (c) {
        if (c[2] === 'f') fx += rl[c[0]];
      });
      L.forEach(function (c) {
        var v = r.lv[c[0]],
          p = pl && pl[c[0]];
        if (p) {
          var d = (v / p - 1) * 100;
          if (Math.abs(d) >= 15 && (!big || Math.abs(d) > Math.abs(big[1]))) big = [c[0], d];
        }
      });
      lvh =
        '<div class="lvd' +
        (LVOP ? ' on' : '') +
        '" id="lvd"><p class="lvs">고정비 <b>' +
        won(fx) +
        '</b> · 변동비 <b>' +
        won((r.live || 0) - fx) +
        '</b></p>' +
        L.map(function (c) {
          var v = r.lv[c[0]];
          return (
            '<div><span>' +
            IC(c[1], 15) +
            c[0] +
            '</span><b>' +
            won(v) +
            '</b><em>' +
            Math.round((v / (r.live || 1)) * 100) +
            '%</em></div>'
          );
        }).join('') +
        (big
          ? '<p>' +
            big[0] +
            ' · 지난달보다 <b class="' +
            (big[1] > 0 ? 'up' : 'dn') +
            '">' +
            pc(big[1], 0) +
            '</b></p>'
          : '') +
        '</div>';
    }
    h +=
      '<div class="blg">' +
      BK.map(function (k) {
        var v = r[k[0]] || 0,
          ex = k[0] === 'live' && lvh;
        return (
          '<div' +
          (ex ? ' class="lvt" onclick="LVOP=!LVOP;$(\'lvd\').classList.toggle(\'on\',LVOP)"' : '') +
          '><span><i style="background:' +
          k[2] +
          '"></i>' +
          k[1] +
          (ex ? ' <u>항목별 ›</u>' : '') +
          '</span><b>' +
          won(v) +
          '</b><em>' +
          Math.round((v / r.inc) * 100) +
          '%</em></div>' +
          (ex ? lvh : '')
        );
      }).join('') +
      '<div><span>' +
      (rest >= 0 ? '남은 돈' : '초과') +
      '</span><b class="' +
      (rest < 0 ? 'dn' : '') +
      '">' +
      won(Math.abs(rest)) +
      '</b><em></em></div></div>' +
      (rx.invx || rx.savx
        ? '<p class="bcd">' +
          IC('wallet', 14) +
          '기존 현금 추가 ' +
          [
            rx.invx ? '투자 <b>' + won(rx.invx) + '</b>' : '',
            rx.savx ? '적금 <b>' + won(rx.savx) + '</b>' : ''
          ]
            .filter(Boolean)
            .join(' · ') +
          ' <span>월급 외 자금 · 남은 돈·저축률 제외</span></p>'
        : '') +
      (r.card
        ? '<p class="bcd">' +
          IC('card', 14) +
          '카드대금 <b>' +
          won(r.card) +
          '</b> <span>전월 소비분 · 지출 합계 제외</span></p>'
        : '');
  }
  var ks = Object.keys(B)
      .sort()
      .filter(function (k) {
        return B[k].inc && k <= cur;
      })
      .slice(-6),
    y = ym.slice(0, 4),
    dv = 0;
  Object.keys(B).forEach(function (k) {
    if (k.slice(0, 4) === y) dv += B[k].div || 0;
  });
  var sub = [];
  if (ks.length > 1) {
    var a = 0;
    ks.forEach(function (k) {
      a += B[k].inv || 0;
    });
    sub.push('최근 ' + ks.length + '개월 평균 투자 <b>' + won(a / ks.length) + '</b>');
  }
  if (dv) sub.push(y + ' 배당·분배금 <b>' + won(dv) + '</b>');
  if (sub.length) h += '<div class="gsub"><span>' + sub.join(' · ') + '</span></div>';
  h += budTrend(B);
  w.innerHTML = h;
  var due = !(B[cur] && B[cur].inc);
  w.classList.toggle('todo', due);
  if (due) $('budTop').appendChild(w);
  else $('p_ast').insertBefore(w, $('p_ast').querySelector('.foot'));
  insCard();
}
var LVC = [
    ['관리비', 'home', 'f'],
    ['보험', 'shield', 'f'],
    ['구독료', 'tv', 'f'],
    ['학자금 대출', 'cap', 'f'],
    ['미용', 'cut', 'f'],
    ['통신비', 'phone', 'f'],
    ['식비', 'bowl', 'v'],
    ['교통', 'train', 'v'],
    ['쇼핑', 'bag', 'v'],
    ['데이트·여가', 'heart', 'v'],
    ['경조사·선물', 'gift', 'v'],
    ['의료·건강', 'med', 'v'],
    ['생활·마트', 'cart', 'v'],
    ['세금·기부', 'receipt', 'v'],
    ['기타', 'box', 'v']
  ],
  LVO = { 주거: '관리비', '통신·구독': '구독료' };
function lvNorm(lv) {
  var o = {};
  Object.keys(lv || {}).forEach(function (k) {
    var n = LVO[k] || k;
    o[n] = (o[n] || 0) + lv[k];
  });
  return o;
}
function lvSum() {
  var t = 0;
  [].forEach.call($('bLV').querySelectorAll('input'), function (i) {
    t += wv(i.value);
  });
  $('bLT').textContent = t ? '합계 ' + fw(t) + '원' : '';
  return t;
}
function budFill() {
  var r = ((D && D.bud) || {})[$('bM').value] || {},
    lv = r.lv ? lvNorm(r.lv) : r.live ? { 기타: r.live } : {};
  ['inc', 'save', 'inv', 'emg', 'div', 'card', 'savx', 'invx'].forEach(function (k) {
    $('b_' + k).value = fw(r[k]);
  });
  function grp(g) {
    return LVC.filter(function (c) {
      return c[2] === g;
    })
      .map(function (c) {
        return (
          '<div><small>' +
          IC(c[1], 13) +
          c[0] +
          '</small><input class="in" data-w data-c="' +
          c[0] +
          '" inputmode="numeric" autocomplete="off" value="' +
          fw(lv[c[0]]) +
          '" oninput="lvSum()"></div>'
        );
      })
      .join('');
  }
  $('bLV').innerHTML =
    '<p class="lvh">고정비 <button onclick="lvPrev()">지난달 고정비 불러오기</button></p>' +
    grp('f') +
    '<p class="lvh">변동비</p>' +
    grp('v');
  lvSum();
  budPv();
}
function lvPrev() {
  var B = (D && D.bud) || {},
    ym = $('bM').value,
    pk = Object.keys(B)
      .sort()
      .filter(function (k) {
        return k < ym && B[k].lv;
      })
      .pop();
  if (!pk) {
    toast('불러올 지난 기록이 없어요');
    return;
  }
  var lv = lvNorm(B[pk].lv);
  [].forEach.call($('bLV').querySelectorAll('input'), function (i) {
    var c = LVC.filter(function (x) {
      return x[0] === i.dataset.c;
    })[0];
    if (c && c[2] === 'f' && lv[c[0]]) i.value = fw(lv[c[0]]);
  });
  lvSum();
  toast(+pk.slice(5) + '월 고정비를 불러왔어요');
}
function budOpen() {
  $('bM').value = ymNow();
  $('bM').onchange = budFill;
  budFill();
  $('md12').classList.add('on');
}
function budGo() {
  var b = $('bGo'),
    o = { a: 'budset', ym: $('bM').value };
  ['inc', 'save', 'inv', 'emg', 'div', 'card', 'savx', 'invx'].forEach(function (k) {
    o[k] = wv($('b_' + k).value);
  });
  o.lv = {};
  [].forEach.call($('bLV').querySelectorAll('input'), function (i) {
    var v = wv(i.value);
    if (v) o.lv[i.dataset.c] = v;
  });
  o.live = lvSum();
  if (!o.inc) {
    toast('수입을 넣어주세요');
    return;
  }
  b.disabled = true;
  post(o)
    .then(function (j) {
      b.disabled = false;
      if (j.ok) {
        $('md12').classList.remove('on');
        toast(j.msg);
        var rec = {};
        ['inc', 'live', 'save', 'inv', 'emg', 'div', 'card', 'savx', 'invx'].forEach(function (k) {
          if (o[k] > 0) rec[k] = o[k];
        });
        if (rec.savx > (rec.save || 0)) rec.savx = rec.save;
        if (rec.invx > (rec.inv || 0)) rec.invx = rec.inv;
        if (Object.keys(o.lv).length) rec.lv = o.lv;
        D.bud = D.bud || {};
        D.bud[o.ym] = rec;
        sset('lime_d', JSON.stringify(D));
        budCard();
        savCard();
        if (M) goal(M);
        reloadAll(true);
      } else toast(j.err || '저장 실패');
    })
    .catch(function (e) {
      b.disabled = false;
      if (e.message !== 'auth') toast('저장하지 못했어요');
    });
}
function budPv() {
  var g = function (k) {
      return wv($('b_' + k).value);
    },
    inc = g('inc'),
    lv = lvSum(),
    sv = Math.max(0, g('save') - g('savx')),
    iv = Math.max(0, g('inv') - g('invx')),
    used = lv + sv + iv + g('emg'),
    rest = inc - used,
    el = $('bPv');
  if (!inc) {
    el.innerHTML = '';
    return;
  }
  el.innerHTML =
    '<span>' +
    (rest >= 0 ? '남은 돈' : '초과') +
    ' <b class="' +
    (rest < 0 ? 'dn' : '') +
    '">' +
    fw(Math.abs(rest)) +
    '원</b></span><span>저축률 <b>' +
    Math.round(((sv + iv) / inc) * 100) +
    '%</b></span>' +
    (g('savx') + g('invx')
      ? '<span>기존 현금 <b>' + fw(g('savx') + g('invx')) + '원</b> 제외</span>'
      : '');
}
document.addEventListener('input', function (e) {
  if (e.target.closest && e.target.closest('#md12')) budPv();
});

/* 룰 지킴이 (투자 룰 v2: 5·6·7·9번) */
var LEVT = /^(RAM|AMDL|TQQQ|SOXL|SQQQ|NVDL|TSLL|UPRO|TECL|FNGU|SSO|MSTU|CONL|QLD)$/;
function ruleCard() {
  var w = $('rkW');
  if (!w || !M) return;
  var H = M.H,
    HL = D.health || {},
    R = [],
    now = new Date();
  function row(st, t, d) {
    R.push(
      '<div class="rkr ' +
        st +
        '"><i></i><span><b>' +
        t +
        '</b><small>' +
        d +
        '</small></span></div>'
    );
  }
  var p = H.filter(function (h) {
    return h.t === 'PLTR';
  })[0];
  if (p) {
    var pw = p.w * 100,
      ca = cashAvail();
    if (pw > 60) row('mu', '팔란티어 ' + pw.toFixed(1) + '%', '밴드 50~60% 위 · 사지 않기');
    else if (pw >= 50) row('ok', '팔란티어 ' + pw.toFixed(1) + '%', '밴드 안 · 평소처럼 소액 적립');
    else
      row(
        'go',
        '팔란티어 ' + pw.toFixed(1) + '%',
        '밴드 아래 · 매수 구간' + (ca ? ' · 추천 ' + won(ca / 3) : '')
      );
  }
  var hr = H.filter(function (h) {
      var x = HL[h.t] || {};
      return h.t !== 'QLD' && (LEVT.test(h.t) || (x.mc != null && x.mc < 50000));
    }),
    hw = hr.reduce(function (a, h) {
      return a + h.w * 100;
    }, 0);
  row(
    hw > 10 ? 'warn' : 'ok',
    '고위험 ' + hw.toFixed(1) + '% / 10%',
    hr.length
      ? hr
          .map(function (h) {
            return h.t;
          })
          .join(' · ')
      : '해당 종목 없음'
  );
  var lv = H.filter(function (h) {
    return h.t !== 'QLD' && LEVT.test(h.t);
  });
  row(
    lv.length ? 'warn' : 'ok',
    '레버리지',
    lv.length
      ? lv
          .map(function (h) {
            return h.t;
          })
          .join(' · ') + ' 보유 중 · 추가 매수 금지'
      : '개별·테마 레버리지 없음'
  );
  var ad = [];
  H.forEach(function (h) {
    var L = (h.hist || []).filter(function (x) {
      return x[1] === '매수' && x[3] < h.avg && now - new Date(x[0]) < 90 * 864e5;
    });
    if (!L.length) return;
    var last = L.map(function (x) {
        return x[0];
      })
        .sort()
        .pop(),
      gap = Math.floor((now - new Date(last)) / 864e5);
    if (L.length > 3 || gap < 14)
      ad.push(
        h.t +
          ' ' +
          L.length +
          '회' +
          (gap < 14 ? ' · ' + (14 - gap) + '일 뒤 가능' : ' · 횟수 초과')
      );
  });
  row(
    ad.length ? 'warn' : 'ok',
    '물타기 (90일 · 최대 3회 · 2주 간격)',
    ad.length ? ad.join(' / ') : '걸린 종목 없음'
  );
  w.innerHTML = '<p class="rkh">룰 체크 <span>투자 룰 v2</span></p>' + R.join('');
}
/* 가용 예수금: 적금·예금 중 이름에 '예수금' */
function cashAvail() {
  var S = D && D.sav,
    t = 0,
    h = 0;
  if (!S || !S.list) return null;
  S.list.forEach(function (x) {
    if (/예수금/.test(x.n)) {
      t += savB(x);
      h = 1;
    }
  });
  return h ? t : null;
}
/* 내 보험 */
var INS0 = {
  list: [
    { n: 'NEW 새시대 건강파트너', co: '삼성화재', cv: '실비·배상책임', m: 51164, e: '2094' },
    { n: '태평삼대 15년만기형', co: '삼성화재', cv: '암·뇌졸중·심근경색', m: 30000, e: '2033-08' },
    { n: '태평삼대 플러스', co: '삼성화재', cv: '뇌혈관·허혈성·유사암', m: 31000, e: '2039-10' },
    { n: '다이렉트 운전자보험', co: '삼성화재', cv: '운전자', m: 12900, e: '2027-04-01' },
    {
      n: '다이렉트 자동차보험',
      co: 'KB손해보험',
      cv: '자동차 · 월 환산',
      m: 34918,
      e: '2027-04-04'
    }
  ],
  memo: '적립보험료 16,578원 포함'
};
function insD() {
  return D && D.ins && D.ins.list ? D.ins : INS0;
}
function insEnd(e) {
  var m = String(e || '').match(/^(\d{4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?/);
  if (!m) return null;
  var y = +m[1],
    mo = m[2] ? +m[2] : 12,
    d = m[3] ? +m[3] : new Date(y, mo, 0).getDate();
  return new Date(y, mo - 1, d);
}
function insDd(e) {
  var t = insEnd(e);
  if (!t) return null;
  var n = new Date();
  n.setHours(0, 0, 0, 0);
  return Math.round((t - n) / 864e5);
}
function insCard() {
  var w = $('insW');
  if (!w) return;
  $('p_ast').insertBefore(w, $('p_ast').querySelector('.foot'));
  var I = insD(),
    L = I.list,
    tot = 0,
    nx = null;
  L.forEach(function (x) {
    tot += x.m || 0;
    var d = insDd(x.e);
    if (d != null && d >= 0 && (!nx || d < nx[1])) nx = [x, d];
  });
  var h =
    '<div class="sh"><h2>내 보험</h2><span class="idx">/0.6</span><button class="gedit" onclick="insOpen()">수정</button></div>';
  if (!L.length) {
    w.innerHTML =
      h +
      '<button class="gnone" onclick="insOpen()"><span>' +
      IC('shield', 22, 'si') +
      '</span><div><b>가입한 보험을 적어보세요</b><small>월 보험료와 만기를 한눈에 보여줘요</small></div><em>›</em></button>';
    return;
  }
  h +=
    '<div class="gtop"><b>월 ' +
    fw(tot) +
    '원</b><span>고정 지출</span></div>' +
    (I.memo ? '<p class="imo">' + esc(I.memo) + '</p>' : '');
  if (nx)
    h +=
      '<p class="bcd' +
      (nx[1] <= 60 ? ' soon' : '') +
      '">' +
      IC('clock', 14) +
      '가장 가까운 만기 <b>' +
      esc(nx[0].n) +
      ' D-' +
      nx[1] +
      '</b> <span>' +
      nx[0].e.replace(/-/g, '.') +
      '</span></p>';
  h +=
    '<div class="blg ins">' +
    L.map(function (x) {
      var d = insDd(x.e);
      return (
        '<div><span>' +
        esc(x.n) +
        '<small>' +
        esc([x.co, x.cv].filter(Boolean).join(' · ')) +
        '</small></span><b>' +
        fw(x.m) +
        '원</b><em>' +
        (d != null && d >= 0 && d <= 365
          ? 'D-' + d
          : x.e
            ? '~' + String(x.e).replace(/-/g, '.')
            : '') +
        '</em></div>'
      );
    }).join('') +
    '</div>';
  w.innerHTML = h;
}
function isRow(x) {
  var d = document.createElement('div');
  d.className = 'isr';
  d.innerHTML =
    '<input class="in" placeholder="보험 이름" maxlength="30" value="' +
    esc(x.n || '') +
    '"><button aria-label="삭제" onclick="this.parentNode.remove()">✕</button><label class="il"><small>보험사</small><input class="in" maxlength="20" value="' +
    esc(x.co || '') +
    '"></label><label class="il"><small>보장 (선택)</small><input class="in" maxlength="30" value="' +
    esc(x.cv || '') +
    '"></label><label class="il"><small>월 보험료 (원)</small><input class="in" inputmode="numeric" data-w value="' +
    fw(x.m) +
    '"></label><label class="il"><small>만기</small><input class="in" placeholder="2033-08" maxlength="10" value="' +
    esc(x.e || '') +
    '"></label>';
  $('isL').appendChild(d);
}
function insOpen() {
  var I = insD();
  $('isL').innerHTML = '';
  (I.list.length ? I.list : [{}]).forEach(isRow);
  $('isM').value = I.memo || '';
  $('md14').classList.add('on');
}
function insGo() {
  var L = [].map
      .call($('isL').children, function (r) {
        var i = r.querySelectorAll('input');
        return {
          n: i[0].value.trim(),
          co: i[1].value.trim(),
          cv: i[2].value.trim(),
          m: wv(i[3].value),
          e: i[4].value.trim()
        };
      })
      .filter(function (x) {
        return x.n;
      }),
    o = { a: 'insset', list: L, memo: $('isM').value.trim() };
  var b = $('isGo');
  b.disabled = true;
  post(o)
    .then(function (j) {
      b.disabled = false;
      if (j.ok) {
        $('md14').classList.remove('on');
        toast(j.msg);
        D.ins = { list: L, memo: o.memo };
        sset('lime_d', JSON.stringify(D));
        insCard();
      } else toast(j.err || '저장 실패');
    })
    .catch(function (e) {
      b.disabled = false;
      if (e.message !== 'auth') toast('저장하지 못했어요');
    });
}
/* 적금·예금 */
function savAuto() {
  var S = D && D.sav,
    B = (D && D.bud) || {},
    a = 0;
  if (!S) return 0;
  Object.keys(B).forEach(function (k) {
    if (k > S.d) a += Math.max(0, (B[k].save || 0) - (B[k].savx || 0)) + (B[k].emg || 0);
  });
  return a;
}
function savB(x) {
  return x.u ? x.b * ((M && M.fx) || D.fx || 1400) : x.b;
}
function savTot() {
  var S = D && D.sav,
    t = 0;
  if (!S) return 0;
  S.list.forEach(function (x) {
    t += savB(x);
  });
  return t + savAuto();
}
function gMix(m, g) {
  var a = m.tv * m.fx,
    p = g.pen ? penSum() : 0,
    s = savTot(),
    t = a + p + s;
  if (!t) return '';
  return (
    '주식 ' +
    Math.round((a / t) * 100) +
    '%' +
    (p ? ' · 연금 ' + Math.round((p / t) * 100) + '%' : '') +
    (s ? ' · 적금·예금 ' + Math.round((s / t) * 100) + '%' : '')
  );
}
function savCard() {
  var w = $('savW'),
    S = D && D.sav,
    h =
      '<div class="sh"><h2>적금·예금</h2><span class="idx">/0.4</span><button class="gedit" onclick="savOpen()">' +
      (S && S.list.length ? '수정' : '추가') +
      '</button></div>';
  if (!S || !S.list.length) {
    w.innerHTML =
      h +
      '<button class="gnone" onclick="savOpen()"><span>' +
      IC('bank', 22, 'si') +
      '</span><div><b>통장 잔액을 적어두세요</b><small>목표 자산에 주식·연금과 함께 합쳐서 보여줘요</small></div><em>›</em></button>';
    return;
  }
  var au = savAuto();
  h +=
    '<div class="gtop"><b>' +
    won(savTot()) +
    '</b></div><div class="blg">' +
    S.list
      .map(function (x) {
        return (
          '<div><span>' +
          esc(x.n) +
          (x.u ? ' <small class="mu2">$' + f(x.b, 0) + '</small>' : '') +
          '</span><b>' +
          won(savB(x)) +
          '</b><em></em></div>'
        );
      })
      .join('') +
    (au
      ? '<div><span>' +
        +S.d.slice(5) +
        '월 이후 적금·비상금 기록</span><b>+' +
        won(au) +
        '</b><em></em></div>'
      : '') +
    '</div>';
  w.innerHTML = h;
}
function svRow(n, b, u) {
  var d = document.createElement('div');
  d.className = 'svr';
  d.innerHTML =
    '<input class="in" placeholder="예: 청약통장" maxlength="20" value="' +
    esc(n || '') +
    '"><input class="in" inputmode="numeric" placeholder="' +
    (u ? '달러' : '원') +
    '" data-w value="' +
    fw(b) +
    '"><button class="cu' +
    (u ? ' on' : '') +
    "\" aria-label=\"통화 바꾸기\" onclick=\"this.classList.toggle('on');this.textContent=this.classList.contains('on')?'$':'원'\">" +
    (u ? '$' : '원') +
    '</button><button aria-label="삭제" onclick="this.parentNode.remove()">✕</button>';
  $('svL').appendChild(d);
}
function savOpen() {
  var S = D && D.sav;
  $('svL').innerHTML = '';
  (S && S.list.length ? S.list : [{}]).forEach(function (x) {
    svRow(x.n, x.b, x.u);
  });
  $('md13').classList.add('on');
}
function savGo() {
  var L = [].map
    .call($('svL').children, function (r) {
      var i = r.querySelectorAll('input');
      return {
        n: i[0].value.trim(),
        b: wv(i[1].value),
        u: r.querySelector('.cu').classList.contains('on') ? 1 : 0
      };
    })
    .filter(function (x) {
      return x.n;
    });
  var b = $('svGo');
  b.disabled = true;
  post({ a: 'savset', list: L })
    .then(function (j) {
      b.disabled = false;
      if (j.ok) {
        $('md13').classList.remove('on');
        toast(j.msg);
        reloadAll(true);
      } else toast(j.err || '저장 실패');
    })
    .catch(function (e) {
      b.disabled = false;
      if (e.message !== 'auth') toast('저장하지 못했어요');
    });
}
/* 돈 흐름 추이 */
function budTrend(B) {
  var cy = ymNow(),
    ks = Object.keys(B)
      .sort()
      .filter(function (k) {
        return B[k].inc && k <= cy;
      })
      .slice(-12);
  if (ks.length < 2) return '';
  var mx = 0;
  ks.forEach(function (k) {
    mx = Math.max(mx, B[k].inc);
  });
  var bars = ks
    .map(function (k) {
      var r = B[k];
      return (
        '<div><span>' +
        BK.map(function (c) {
          var v = r[c[0]] || 0;
          return v
            ? '<i style="height:' + ((v / mx) * 100).toFixed(1) + '%;background:' + c[2] + '"></i>'
            : '';
        }).join('') +
        '</span><small>' +
        +k.slice(5) +
        '</small></div>'
      );
    })
    .join('');
  var n = ks.length,
    pts = ks
      .map(function (k, i) {
        var r = B[k],
          sr = ((r.save || 0) + (r.inv || 0)) / r.inc;
        return (((i + 0.5) / n) * 100).toFixed(1) + ',' + (100 - Math.min(1, sr) * 100).toFixed(1);
      })
      .join(' ');
  var last = B[ks[n - 1]],
    lr = Math.round((((last.save || 0) + (last.inv || 0)) / last.inc) * 100);
  return (
    '<div class="btr">' +
    bars +
    '<div class="btg"><i style="top:0"><em>100%</em></i><i style="top:50%"><em>50%</em></i></div><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="' +
    pts +
    '" fill="none" stroke="var(--tx)" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg></div><p class="btl"><span><i></i>저축률 (최근 ' +
    lr +
    '% · 점선 눈금)</span><span>막대: 생활비·적금·투자·비상금</span></p>'
  );
}
