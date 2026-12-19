/* ===== Balance-update sheet (add ticker or change quantity) ===== */
/* 잔고 업데이트 */
var US = null,
  NI = null,
  NTH = '',
  NRL = '',
  ntm = null,
  nseq = 0;
function op() {
  if (!D) {
    toast('데이터를 불러온 뒤에 할 수 있어요');
    return;
  }
  $('md').classList.add('on');
  $('uSel').innerHTML =
    '<button type="button" class="nw" data-v="new">+ 추가</button>' +
    M.H.map(function (h, i) {
      return (
        '<button type="button" data-v="' +
        h.t +
        '"' +
        (i === 0 ? ' class="on"' : '') +
        '>' +
        h.t +
        '</button>'
      );
    }).join('');
  US = M.H[0].t;
  uMode();
  uFill();
}
function cl() {
  $('md').classList.remove('on');
  $('md').querySelector('h3').textContent = '잔고 업데이트';
  PSTEP = null;
}
$('uSel').onclick = function (e) {
  var b = e.target.closest('button');
  if (!b) return;
  [].forEach.call(this.children, function (x) {
    x.classList.toggle('on', x === b);
  });
  US = b.dataset.v === 'new' ? '__new' : b.dataset.v;
  uMode();
  if (US === '__new') newOpen();
  else uFill();
};
function isNew() {
  return US === '__new';
}
function uMode() {
  var n = isNew();
  $('uNew').style.display = n ? '' : 'none';
  $('uGo').textContent = n ? '추가하기' : '업데이트';
  document.querySelector('#md .hint').textContent = n
    ? '티커·수량·평단만 있으면 돼요 · 테마와 역할은 나중에 시트에서 바꿀 수 있어요'
    : '수량을 0으로 하면 전량 매도로 기록돼요 · 여러 종목은 캡처를 Claude에게 보내도 돼요';
  document.querySelector('#md .sub').textContent = n
    ? '처음 사는 종목을 추가해요 · 시트에 종목 탭이 자동으로 만들어져요'
    : '증권사 앱에 보이는 수량·평단만 그대로 입력하세요';
}
function cur() {
  return M.H.filter(function (h) {
    return h.t === US;
  })[0];
}
function uFill() {
  var h = cur();
  $('uQ').value = h.q;
  $('uA').value = h.avg.toFixed(2);
  $('uSp').value = '';
  uDiff();
}
function chipRow(id, arr, sel) {
  $(id).innerHTML = arr
    .map(function (x) {
      return (
        '<button type="button" class="chip' +
        (x[0] === sel ? ' on' : '') +
        '" data-v="' +
        esc(x[0]) +
        '">' +
        esc(x[1]) +
        '</button>'
      );
    })
    .join('');
}
function newOpen() {
  NI = null;
  NTH = '';
  NRL = '';
  $('uT').value = '';
  $('uI').innerHTML = '';
  $('uQ').value = '';
  $('uA').value = '';
  $('uSp').value = '';
  var ths = (D.themes || []).map(function (g) {
    return [g.n, g.n];
  });
  chipRow('uTh', [['', '선택 안 함']].concat(ths).concat([['__add', '+ 새 테마']]), '');
  chipRow(
    'uRl',
    [
      ['', '선택 안 함'],
      ['핵심', '핵심'],
      ['성장 베팅', '성장 베팅'],
      ['관찰용', '관찰용']
    ],
    ''
  );
  uDiff();
  setTimeout(function () {
    $('uT').focus();
  }, 250);
}
$('uTh').onclick = function (e) {
  var b = e.target.closest('button');
  if (!b) return;
  var v = b.dataset.v;
  var box = this;
  if (v === '__add') {
    ask({ t: '새 테마 이름', inp: 1, ok: '추가' }, function (n) {
      var ex = [].some.call(box.children, function (x) {
        return x.dataset.v === n;
      });
      if (!ex) {
        var nb = document.createElement('button');
        nb.type = 'button';
        nb.className = 'chip';
        nb.dataset.v = n;
        nb.textContent = n;
        box.insertBefore(nb, b);
      }
      NTH = n;
      [].forEach.call(box.children, function (x) {
        x.classList.toggle('on', x.dataset.v === n);
      });
    });
    return;
  }
  NTH = v;
  [].forEach.call(this.children, function (x) {
    x.classList.toggle('on', x.dataset.v === v);
  });
};
$('uRl').onclick = function (e) {
  var b = e.target.closest('button');
  if (!b) return;
  NRL = b.dataset.v;
  [].forEach.call(this.children, function (x) {
    x.classList.toggle('on', x === b);
  });
};
$('uT').oninput = function () {
  var v = this.value.toUpperCase().replace(/\s+/g, '');
  if (v !== this.value) this.value = v;
  NI = null;
  uDiff();
  clearTimeout(ntm);
  if (!v) {
    $('uI').innerHTML = '';
    return;
  }
  $('uI').innerHTML = '<span>확인 중…</span>';
  var my = ++nseq;
  ntm = setTimeout(function () {
    api('tk', '&tk=' + encodeURIComponent(v))
      .then(function (j) {
        if (my !== nseq) return;
        if (!j.ok) {
          $('uI').innerHTML = '<span class="warn">' + esc(j.err || '찾지 못했어요') + '</span>';
          return;
        }
        NI = j;
        var held = M.H.some(function (h) {
          return h.t === j.tk;
        });
        $('uI').innerHTML =
          (j.logo ? '<img src="' + esc(j.logo) + '" alt="">' : '') +
          '<div><b>' +
          esc(j.name) +
          '</b>$' +
          f(j.p) +
          ' <span class="' +
          (j.dp >= 0 ? 'up' : 'dn') +
          '">' +
          (j.dp >= 0 ? '+' : '') +
          f(j.dp) +
          '%</span>' +
          (held
            ? '<br><span class="warn">이미 보유 중이에요 · 위 목록에서 골라 주세요</span>'
            : j.has
              ? '<br><span>예전에 보유했던 종목이라 잔고 기록으로 이어져요</span>'
              : '') +
          '</div>';
        if (held) NI = null;
        uDiff();
      })
      .catch(function (e) {
        if (my === nseq && e.message !== 'auth')
          $('uI').innerHTML = '<span class="warn">확인하지 못했어요</span>';
      });
  }, 500);
};
function uDiff() {
  var D_ = $('uD'),
    go_ = $('uGo');
  if (isNew()) {
    var q = parseFloat($('uQ').value),
      a = parseFloat($('uA').value);
    $('uSpW').style.display = 'none';
    if (!NI) {
      D_.innerHTML = '티커를 입력하면 회사를 확인해요';
      go_.disabled = true;
      return;
    }
    if (!(q > 0) || !(a > 0)) {
      D_.innerHTML = '수량과 평단을 입력해 주세요';
      go_.disabled = true;
      return;
    }
    go_.disabled = false;
    D_.innerHTML =
      NI.tk +
      ' ' +
      f(q, q % 1 ? 2 : 0) +
      '주 · 평단 $' +
      f(a) +
      ' 새로 추가<small>지금가 대비 ' +
      (NI.p / a - 1 >= 0 ? '+' : '') +
      f((NI.p / a - 1) * 100, 1) +
      '% · 저장에 10~20초 걸려요</small>';
    return;
  }
  var h = cur(),
    q = parseFloat($('uQ').value),
    a = parseFloat($('uA').value),
    d = q - h.q;
  $('uSpW').style.display = q < h.q ? '' : 'none';
  if (!(q >= 0)) {
    D_.innerHTML = '수량을 확인해 주세요';
    go_.disabled = true;
    return;
  }
  if (d === 0) {
    D_.innerHTML =
      Math.abs(a - h.avg) < 0.005 ? '변동 없음' : '평단만 바뀐 경우는 Claude에게 말해 주세요';
    go_.disabled = true;
    return;
  }
  go_.disabled = false;
  if (q === 0) {
    D_.innerHTML = h.t + ' 전량 매도 (' + h.q + '주)<small>잔고 변동에 "매도"로 남아요</small>';
    return;
  }
  if (d > 0) {
    var p = (q * a - h.q * h.avg) / d;
    if (!(p > 0)) {
      D_.innerHTML = '평단이 맞는지 확인해 주세요';
      go_.disabled = true;
      return;
    }
    D_.innerHTML =
      h.t +
      ' +' +
      f(d, d % 1 ? 2 : 0) +
      '주 매수 · 평균 체결가 약 $' +
      f(p) +
      '<small>잔고 변동에 자동으로 남아요</small>';
    return;
  }
  D_.innerHTML =
    h.t + ' −' + f(-d, d % 1 ? 2 : 0) + '주 매도<small>매도가를 비우면 종가로 기록돼요</small>';
}
$('uQ').oninput = uDiff;
$('uA').oninput = uDiff;
function balGo() {
  var b = $('uGo'),
    n = isNew(),
    lb = n ? '추가하기' : '업데이트';
  b.disabled = true;
  b.textContent = n ? '추가하는 중… (최대 20초)' : '저장 중…';
  var o = n
    ? { a: 'add', tk: NI.tk, q: $('uQ').value, avg: $('uA').value, th: NTH, role: NRL }
    : { a: 'bal', tk: US, q: $('uQ').value, avg: $('uA').value, sp: $('uSp').value };
  var pq = ((M && M.H) || []).filter(function (h) {
      return h.t === 'QLD';
    })[0],
    qBuy = o.tk === 'QLD' && +o.q > (pq ? pq.q : 0);
  post(o)
    .then(function (j) {
      b.textContent = lb;
      if (j.ok) {
        var ps = PSTEP,
          tk = o.tk;
        cl();
        toast(j.msg || '저장했어요');
        if (ps != null && tk === 'QLD') setStep(ps, true);
        else if (qBuy) {
          var pn = planNow();
          if (pn && pn.n < 3 && pn.trig(pn.n)) setStep(pn.n, true);
        }
        reloadAll(true);
      } else {
        b.disabled = false;
        toast(j.err || '저장 실패');
      }
    })
    .catch(function (e) {
      b.textContent = lb;
      b.disabled = false;
      if (e.message !== 'auth') toast('저장하지 못했어요');
    });
}
