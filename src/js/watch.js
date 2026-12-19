/* ===== Watchlist, swipe-to-delete, add/edit sheet ===== */
/* 관심종목 */
var SEG = 'hold',
  WL = sjson('lime_wl'),
  WI = null,
  WE = null,
  wtm = null,
  wseq = 0,
  wbusy = 0,
  wpre = 0;
$('seg').onclick = function (e) {
  var b = e.target.closest('button');
  if (!b) return;
  if (typeof shareSafe === 'function' && shareSafe() && b.dataset.v !== 'disc') return;
  SEG = b.dataset.v;
  [].forEach.call(this.children, function (x) {
    x.classList.toggle('on', x === b);
  });
  $('stkH').style.display = SEG === 'hold' ? '' : 'none';
  $('stkW').style.display = SEG === 'watch' ? '' : 'none';
  $('stkD').style.display = SEG === 'disc' ? '' : 'none';
  $('stkH2').style.display = SEG === 'hlt' ? '' : 'none';
  if (SEG === 'watch') loadWatch();
  if (SEG === 'disc') loadDX();
  if (SEG === 'hlt') {
    if (D) renderHealth();
    if (HSEG === 'watch') loadWH();
  }
};
function loadWatch() {
  if (!WL)
    $('wList').innerHTML =
      '<div class="sk"><i style="width:40%"></i><i style="width:80%;height:14px"></i></div>';
  else if (!$('wList').children.length) renderWatch();
  if (wbusy) return;
  wbusy = 1;
  api('watch')
    .then(function (j) {
      wbusy = 0;
      WL = j.ok ? j.d : [];
      sset('lime_wl', JSON.stringify(WL));
      renderWatch();
      if (HSEG === 'watch') renderHealth();
    })
    .catch(function (e) {
      wbusy = 0;
      if (e.message !== 'auth' && !WL)
        $('wList').innerHTML = '<p class="empty">불러오지 못했어요</p>';
    });
}
var WOPEN = {};
function renderWatch() {
  if (!WL.length) {
    $('wList').innerHTML =
      '<p class="empty">아직 관심종목이 없어요<br>사고 싶은 종목을 담아두세요</p>';
    return;
  }
  $('wList').innerHTML = WL.map(function (w, i) {
    var dd = w.hi && w.p ? (w.p / w.hi - 1) * 100 : null;
    return (
      '<div class="sw" data-i="' +
      i +
      '"><button class="swd" onclick="wDelT(' +
      i +
      ')">삭제</button><div class="row swr" onclick="wTg(' +
      i +
      ')">' +
      lgo({ t: w.t, logo: w.logo }) +
      '<div class="nm"><b>' +
      w.t +
      '</b><span>' +
      (TYL[w.ty] ? '<i class="wty">' + TYL[w.ty] + '</i>' : '') +
      esc(w.memo || w.n || '') +
      '</span></div><div class="rt"><b>' +
      (w.p ? '$' + f(w.p) : '-') +
      '</b><span class="' +
      c(w.dp) +
      '">' +
      (w.dp != null ? '오늘 ' + pc(w.dp) : '') +
      '</span>' +
      (dd != null ? '<small class="hi">고점 대비 ' + pc(dd) + '</small>' : '') +
      '</div></div></div>' +
      wDet(w, i)
    );
  }).join('');
  swipe();
}
function wDet(w, i) {
  var b =
    '<div class="kv"><div><small>현재가</small><b>' +
    (w.p ? '$' + f(w.p) : '-') +
    '</b></div><div><small>PER</small><b>' +
    (w.pe ? f(w.pe, 1) + '배' : '-') +
    '</b></div><div><small>시가총액</small><b>' +
    (w.mc
      ? w.mc >= 1e6
        ? '$' + f(w.mc / 1e6, 2) + 'T'
        : w.mc >= 1e3
          ? '$' + f(w.mc / 1e3, 1) + 'B'
          : '$' + f(w.mc, 0) + 'M'
      : '-') +
    '</b></div></div>';
  var v = (w.px || []).slice();
  if (v.length > 4) {
    if (w.p) v.push(w.p);
    var lo = Math.min.apply(0, v),
      hi = Math.max.apply(0, v),
      pd = (hi - lo) * 0.08 || 1;
    lo -= pd;
    hi += pd;
    var W = 300,
      H = 90;
    var d = v
      .map(function (p, k) {
        return (
          (k ? 'L' : 'M') +
          ((k / (v.length - 1)) * W).toFixed(1) +
          ' ' +
          ((1 - (p - lo) / (hi - lo)) * H).toFixed(1)
        );
      })
      .join('');
    var up = v[v.length - 1] >= v[0];
    b +=
      '<div class="mcw"><div class="mch"><span>최근 3개월</span><span class="' +
      (up ? 'up' : 'dn') +
      '">' +
      pc((v[v.length - 1] / v[0] - 1) * 100) +
      '</span></div><svg class="mc" viewBox="0 0 ' +
      W +
      ' ' +
      H +
      '" preserveAspectRatio="none"><path d="' +
      d +
      '" fill="none" stroke="var(--tx)" stroke-width="1.8" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><circle cx="' +
      W +
      '" cy="' +
      ((1 - (v[v.length - 1] - lo) / (hi - lo)) * H).toFixed(1) +
      '" r="3.5" fill="var(--charcoal)"/></svg></div>';
  } else b += '<p class="mcn">차트는 추가 후 몇 분 뒤에 나와요</p>';
  if (w.lo && w.hi && w.p) {
    var pos = Math.max(0, Math.min(1, (w.p - w.lo) / (w.hi - w.lo))) * 100;
    b +=
      '<div class="rng"><div class="ll"><span>52주 최저 $' +
      f(w.lo) +
      '</span><span>최고 $' +
      f(w.hi) +
      '</span></div><div class="t"><div class="f" style="width:' +
      pos.toFixed(1) +
      '%"></div><div class="d" style="left:' +
      pos.toFixed(1) +
      '%"></div></div><div class="ll"><span>저점보다 ' +
      pc((w.p / w.lo - 1) * 100) +
      '</span><span>고점까지 ' +
      pc((w.hi / w.p - 1) * 100) +
      '</span></div></div>';
  }
  if (w.ed) {
    var p = w.ed.split('-');
    b += '<span class="tag">다음 실적 ' + +p[1] + '/' + +p[2] + '</span>';
  }
  b +=
    '<p class="wmemo">' +
    (w.memo ? IC('pen', 14) + esc(w.memo) : '메모 없음') +
    '</p><button class="pedit" onclick="wOpen(' +
    i +
    ')">메모 수정</button>';
  return '<div class="det' + (WOPEN[w.t] ? ' on' : '') + '" id="wd_' + i + '">' + b + '</div>';
}
function wTg(i) {
  var sw = document.querySelector('.sw[data-i="' + i + '"]');
  if (sw && sw._sw && Date.now() - sw._sw < 400) return;
  if (sw && sw.classList.contains('open')) {
    sw.classList.remove('open');
    return;
  }
  var t = WL[i].t;
  WOPEN[t] = !WOPEN[t];
  $('wd_' + i).classList.toggle('on', WOPEN[t]);
}
function swipe() {
  [].forEach.call(document.querySelectorAll('.sw'), function (sw) {
    var r = sw.querySelector('.swr'),
      x0 = 0,
      y0 = 0,
      dx = 0,
      on = false,
      base = 0;
    r.addEventListener(
      'touchstart',
      function (e) {
        x0 = e.touches[0].clientX;
        y0 = e.touches[0].clientY;
        dx = 0;
        on = null;
        base = sw.classList.contains('open') ? -96 : 0;
        r.style.transition = 'none';
      },
      { passive: true }
    );
    r.addEventListener(
      'touchmove',
      function (e) {
        var mx = e.touches[0].clientX - x0,
          my = e.touches[0].clientY - y0;
        if (on === null) on = Math.abs(mx) > Math.abs(my) && Math.abs(mx) > 6;
        if (!on) return;
        dx = Math.max(-110, Math.min(0, base + mx));
        r.style.transform = 'translateX(' + dx + 'px)';
      },
      { passive: true }
    );
    r.addEventListener('touchend', function () {
      r.style.transition = '';
      r.style.transform = '';
      if (!on) return;
      [].forEach.call(document.querySelectorAll('.sw.open'), function (o) {
        if (o !== sw) o.classList.remove('open');
      });
      sw.classList.toggle('open', dx < -48);
      sw._sw = Date.now();
    });
  });
}
function wDelT(i) {
  var w = WL[i];
  if (!w) return;
  post({ a: 'wdel', tk: w.t })
    .then(function (j) {
      if (j.ok) {
        toast(j.msg);
        CAL = null;
        WL = WL.filter(function (x) {
          return x.t !== w.t;
        });
        renderWatch();
      }
    })
    .catch(function () {
      toast('삭제하지 못했어요');
    });
  var sw = document.querySelector('.sw[data-i="' + i + '"]');
  if (sw) {
    sw.style.opacity = '.3';
  }
}
function wOpen(i) {
  WE = i == null ? null : WL[i];
  WI = null;
  $('md3').classList.add('on');
  $('wH').textContent = WE ? WE.t + ' 관심종목' : '관심종목 추가';
  $('wT').value = WE ? WE.t : '';
  $('wT').disabled = !!WE;
  $('wM').value = WE ? WE.memo || '' : '';
  $('wI').innerHTML = WE
    ? '<div><b>' + esc(WE.n || WE.t) + '</b>' + (WE.p ? '$' + f(WE.p) : '') + '</div>'
    : '';
  $('wGo').textContent = WE ? '메모 저장' : '추가하기';
  $('wGo').disabled = !WE;
  $('wDel').style.display = WE ? '' : 'none';
  if (!WE)
    setTimeout(function () {
      $('wT').focus();
    }, 250);
}
function wClose() {
  $('md3').classList.remove('on');
}
$('wT').oninput = function () {
  var v = this.value.toUpperCase().replace(/\s+/g, '');
  if (v !== this.value) this.value = v;
  WI = null;
  $('wGo').disabled = true;
  clearTimeout(wtm);
  if (!v) {
    $('wI').innerHTML = '';
    return;
  }
  $('wI').innerHTML = '<span>확인 중…</span>';
  var my = ++wseq;
  wtm = setTimeout(function () {
    api('tk', '&tk=' + encodeURIComponent(v))
      .then(function (j) {
        if (my !== wseq) return;
        if (!j.ok) {
          $('wI').innerHTML = '<span class="warn">' + esc(j.err || '찾지 못했어요') + '</span>';
          return;
        }
        WI = j;
        $('wI').innerHTML =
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
          '%</span></div>';
        $('wGo').disabled = false;
      })
      .catch(function (e) {
        if (my === wseq && e.message !== 'auth')
          $('wI').innerHTML = '<span class="warn">확인하지 못했어요</span>';
      });
  }, 500);
};
function wSave() {
  var b = $('wGo'),
    tk = WE ? WE.t : WI && WI.tk;
  if (!tk) return;
  b.disabled = true;
  post({ a: 'wadd', tk: tk, memo: $('wM').value })
    .then(function (j) {
      b.disabled = false;
      if (j.ok) {
        wClose();
        toast(j.msg);
        CAL = null;
        loadWatch();
      } else toast(j.err || '저장 실패');
    })
    .catch(function (e) {
      b.disabled = false;
      if (e.message !== 'auth') toast('저장하지 못했어요');
    });
}
function wDelGo() {
  if (!WE) return;
  ask({ t: WE.t + '를 관심종목에서 뺄까요?', ok: '빼기', danger: 1 }, function () {
    post({ a: 'wdel', tk: WE.t })
      .then(function (j) {
        if (j.ok) {
          wClose();
          toast(j.msg);
          CAL = null;
          WL = WL.filter(function (x) {
            return x.t !== WE.t;
          });
          renderWatch();
        }
      })
      .catch(function () {});
  });
}
