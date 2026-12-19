/* ===== Pension accounts, tax credit, pension balance editor ===== */
function won(n) {
  n = Math.round(n);
  return Math.abs(n) >= 1e8
    ? parseFloat((n / 1e8).toFixed(2)) + '억 원'
    : Math.round(n / 1e4).toLocaleString() + '만 원';
}
var POPEN = {},
  PA = null,
  PI = null;
function penCalc(a) {
  var v = a.cash,
    c = a.cash,
    inv = 0,
    d = 0;
  a.items.forEach(function (x) {
    var p = x.p || x.avg,
      val = x.q * p;
    v += val;
    c += x.q * x.avg;
    inv += x.q * x.avg;
    if (x.p && x.dp != null) d += val - val / (1 + x.dp);
  });
  return { v: v, c: c, pl: v - c, ret: inv ? (v - c) / inv : 0, d: d, dp: v - d ? d / (v - d) : 0 };
}
function accounts(m) {
  var P = D.pen;
  if (!P || !P.length) {
    $('accW').style.display = 'none';
    return;
  }
  $('accW').style.display = '';
  ptcRender();
  var us = m.tv * m.fx,
    usd = m.day * m.fx,
    rows = [{ n: '미국주식', co: '미래에셋', v: us, ret: m.ret, dp: m.dayP / 100, col: '#1e2124' }],
    cols = ['#3d4146', '#767676', '#aaaaaa'];
  P.forEach(function (a, i) {
    var k = penCalc(a);
    rows.push({ n: a.n, co: a.co, v: k.v, ret: k.ret, dp: k.dp, col: cols[i % 3], a: a, k: k });
  });
  var tot = rows.reduce(function (s, r) {
      return s + r.v;
    }, 0),
    td =
      usd +
      rows.slice(1).reduce(function (s, r) {
        return s + r.k.d;
      }, 0);
  $('accTot').innerHTML =
    '<b>' +
    won(tot) +
    '</b><span class="' +
    c(td) +
    '">오늘 ' +
    (td >= 0 ? '+' : '−') +
    won(Math.abs(td)).replace(' 원', '') +
    '</span>';
  $('accT').textContent = '환율 ' + f(m.fx, 0) + '원 기준';
  $('accBar').innerHTML = rows
    .map(function (r) {
      return (
        '<span style="flex:' + ((r.v / tot) * 100).toFixed(2) + ';background:' + r.col + '"></span>'
      );
    })
    .join('');
  $('accL').innerHTML = rows
    .map(function (r, i) {
      var head =
        '<div class="ar"' +
        (r.a ? ' onclick="POPEN[\'' + r.n + "']=!POPEN['" + r.n + '\'];accounts(M)"' : '') +
        '><i style="background:' +
        r.col +
        '"></i><div class="an"><b>' +
        r.n +
        '</b><span>' +
        r.co +
        ' · ' +
        ((r.v / tot) * 100).toFixed(1) +
        '%</span></div><div class="av"><b>' +
        won(r.v) +
        '</b><span><em class="' +
        c(r.ret) +
        '">' +
        pc(r.ret * 100) +
        '</em> · 오늘 <em class="' +
        c(r.dp) +
        '">' +
        pc(r.dp * 100) +
        '</em></span></div></div>';
      if (!r.a || !POPEN[r.n]) return head;
      return (
        head +
        '<div class="ad">' +
        r.a.items
          .map(function (x) {
            var p = x.p || x.avg;
            return (
              '<div class="ai"><div><b>' +
              esc(x.nm) +
              '</b><span>' +
              x.q +
              '주 · 평단 ' +
              Math.round(x.avg).toLocaleString() +
              '원' +
              (x.p ? '' : ' · 시세 대기') +
              '</span></div><div class="av"><b>' +
              Math.round(x.q * p).toLocaleString() +
              '원</b><span class="' +
              c(p - x.avg) +
              '">' +
              pc((p / x.avg - 1) * 100) +
              '</span></div></div>'
            );
          })
          .join('') +
        (r.a.cash
          ? '<div class="ai"><div><b>현금</b><span>대기 자금</span></div><div class="av"><b>' +
            Math.round(r.a.cash).toLocaleString() +
            '원</b></div></div>'
          : '') +
        '<button class="pedit" onclick="penOpen(\'' +
        r.n +
        '\')">잔고 수정</button></div>'
      );
    })
    .join('');
}
function ptcCalc(t) {
  var p = Math.min(t.pen, 6e6),
    e = p + Math.min(t.irp, 9e6 - p),
    r = t.hi ? 0.132 : 0.165;
  return { e: e, ref: e * r, left: 9e6 - e, r: r };
}
function ptcRender() {
  var t = D.ptc || { y: new Date().getFullYear(), pen: 0, irp: 0, hi: false },
    b = $('ptc');
  if (!D.pen) {
    b.style.display = 'none';
    return;
  }
  b.style.display = '';
  var k = ptcCalc(t),
    now = new Date(),
    end = new Date(t.y, 11, 31),
    dd = Math.ceil((end - now) / 864e5);
  var pw = (Math.min(t.pen, 6e6) / 9e6) * 100,
    iw = ((k.e - Math.min(t.pen, 6e6)) / 9e6) * 100;
  b.innerHTML =
    '<div class="ptch"><b>' +
    t.y +
    ' 연금 세액공제</b><span>' +
    (dd >= 0 ? '12/31 마감 · D-' + dd : '마감') +
    '</span></div><div class="ptb"><i style="width:' +
    pw.toFixed(1) +
    '%"></i><i class="irp" style="width:' +
    iw.toFixed(1) +
    '%"></i><em style="left:66.67%"></em></div>' +
    '<div class="ptl"><span>' +
    (t.pen || t.irp
      ? Math.round(k.e / 1e4).toLocaleString() + '만 / 900만 원'
      : '눌러서 올해 납입액 입력') +
    '</span><span>예상 환급 <b>' +
    Math.round(k.ref / 1e4).toLocaleString() +
    '만 원</b></span></div>' +
    (k.left > 0 && (t.pen || t.irp)
      ? '<p class="ptn">' +
        Math.round(k.left / 1e4).toLocaleString() +
        '만 원 더 넣으면 최대 ' +
        Math.round((k.left * k.r) / 1e4).toLocaleString() +
        '만 원 더 환급' +
        (t.pen >= 6e6 ? ' · 연금저축은 한도 다 찼으니 IRP로' : '') +
        '</p>'
      : '');
}
function ptcOpen() {
  var t = D.ptc || { y: new Date().getFullYear(), pen: 0, irp: 0, hi: false };
  $('tH').textContent = (t.y || '') + '년 연금 납입액';
  $('tP').value = t.pen || '';
  $('tI').value = t.irp || '';
  tSel(String(!!t.hi));
  $('md6').classList.add('on');
}
function tSel(v) {
  [].forEach.call($('tS').children, function (x) {
    x.classList.toggle('on', x.dataset.v === v);
  });
  $('tS').dataset.v = v;
}
$('tS').onclick = function (e) {
  var b = e.target.closest('button');
  if (b) tSel(b.dataset.v);
};
function ptcGo() {
  var b = $('tGo');
  b.disabled = true;
  post({
    a: 'ptcset',
    pen: String($('tP').value).replace(/[^\d]/g, '') || 0,
    irp: String($('tI').value).replace(/[^\d]/g, '') || 0,
    hi: $('tS').dataset.v
  })
    .then(function (j) {
      b.disabled = false;
      if (j.ok) {
        $('md6').classList.remove('on');
        toast(j.msg);
        reloadAll(true);
      } else toast(j.err || '저장 실패');
    })
    .catch(function (e) {
      b.disabled = false;
      if (e.message !== 'auth') toast('저장하지 못했어요');
    });
}
function penOpen(n) {
  PA = D.pen.filter(function (a) {
    return a.n === n;
  })[0];
  if (!PA) return;
  $('pH').textContent = n + ' 잔고 수정';
  var its = PA.items
    .map(function (x) {
      return [x.code, x.nm];
    })
    .concat([['현금', '현금']]);
  $('pSel').innerHTML = its
    .map(function (x, i) {
      return (
        '<button type="button" data-v="' +
        esc(x[0]) +
        '"' +
        (i === 0 ? ' class="on"' : '') +
        '>' +
        esc(x[1].replace('TIGER ', '')) +
        '</button>'
      );
    })
    .join('');
  pPick(its[0][0]);
  $('md4').classList.add('on');
}
function pPick(code) {
  PI = code;
  var cash = code === '현금',
    x = PA.items.filter(function (y) {
      return y.code === code;
    })[0];
  $('pAW').style.display = cash ? 'none' : '';
  $('pQL').textContent = cash ? '현금 (원)' : '보유 수량';
  $('pQ').value = cash ? Math.round(PA.cash) : x ? x.q : '';
  $('pA').value = x ? Math.round(x.avg) : '';
}
$('pSel').onclick = function (e) {
  var b = e.target.closest('button');
  if (!b) return;
  [].forEach.call(this.children, function (x) {
    x.classList.toggle('on', x === b);
  });
  pPick(b.dataset.v);
};
function penGo() {
  var b = $('pGo');
  b.disabled = true;
  post({ a: 'penset', acc: PA.n, code: PI, q: $('pQ').value, avg: $('pA').value })
    .then(function (j) {
      b.disabled = false;
      if (j.ok) {
        $('md4').classList.remove('on');
        toast(j.msg);
        reloadAll(true);
      } else toast(j.err || '저장 실패');
    })
    .catch(function (e) {
      b.disabled = false;
      if (e.message !== 'auth') toast('저장하지 못했어요');
    });
}
