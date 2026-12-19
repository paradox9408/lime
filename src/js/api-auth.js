/* ===== Apps Script API client, session token, PIN login and password change ===== */
/* ---------- API ---------- */
function api(a, q) {
  var u = API + '?a=' + a + '&t=' + encodeURIComponent(TOK || '') + (q || '') + '&_=' + Date.now();
  return fetch(u, { credentials: 'omit' })
    .then(function (r) {
      return r.json();
    })
    .then(chk);
}
function post(o) {
  o.t = TOK;
  return fetch(API, {
    method: 'POST',
    credentials: 'omit',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(o)
  })
    .then(function (r) {
      return r.json();
    })
    .then(chk);
}
function chk(j) {
  if (j && j.auth === false) {
    logout(true);
    throw new Error('auth');
  }
  return j;
}
function logout(exp) {
  MODE = 'login';
  CH = [];
  $('ob').classList.remove('chg');
  TOK = null;
  sset('lime_t', null);
  sset('lime_wl', null);
  sset('lime_wh', null);
  sset('lime_dx', null);
  DX = null;
  WL = null;
  WH = null;
  wpre = 0;
  showOb();
  if (exp) $('obM').textContent = '다시 로그인해 주세요';
}

/* ---------- 로그인 ---------- */
function showOb() {
  var o = $('ob');
  o.classList.remove('off');
  $('obk').value = '';
  pinIn($('obk'), true);
  $('obM').textContent = '';
  fetch(API + '?a=ping&_=' + Date.now(), { credentials: 'omit' })
    .then(function (r) {
      return r.json();
    })
    .then(function (j) {
      SETUP = !!(j && j.setup);
      if (SETUP) {
        $('obP').innerHTML = '처음이에요! <b>사용할 비밀번호 6자리</b>를 정해 주세요';
        $('obS').textContent = '이 비밀번호로만 열 수 있어요. 잊지 않게 기억해 두세요';
      } else {
        $('obP').innerHTML = '급할 것 없어요, <b>긴 항해니까</b>';
        $('obS').textContent = '비밀번호 6자리';
      }
    })
    .catch(function () {
      $('obM').textContent = '서버에 연결하지 못했어요';
    });
  setTimeout(function () {
    $('obk').focus();
  }, 200);
}
function pinIn(el, silent) {
  el.value = el.value.replace(/\D/g, '').slice(0, 6);
  var n = el.value.length;
  [].forEach.call(document.querySelectorAll('#pin i'), function (d, i) {
    d.classList.toggle('on', i < n);
  });
  if (!silent && n === 6 && !BUSY) {
    var v = el.value;
    setTimeout(function () {
      pinDone(v);
    }, 150);
  }
}
function shake(m) {
  var p = $('pin');
  p.classList.remove('sh');
  void p.offsetWidth;
  p.classList.add('sh');
  $('obM').textContent = m || '';
  $('obk').value = '';
  pinIn($('obk'), true);
}
function openSet() {
  pushState();
  $('md2').classList.add('on');
}
function startChg() {
  $('md2').classList.remove('on');
  MODE = 'chg';
  CH = [];
  var o = $('ob');
  o.classList.add('chg');
  o.classList.remove('off');
  $('obP').innerHTML = '<b>현재 비밀번호</b>를 입력해 주세요';
  $('obS').textContent = '비밀번호 변경';
  $('obM').textContent = '';
  $('obk').value = '';
  pinIn($('obk'), true);
  setTimeout(function () {
    $('obk').focus();
  }, 200);
}
function closeChg() {
  MODE = 'login';
  CH = [];
  var o = $('ob');
  o.classList.remove('chg');
  o.classList.add('off');
  $('obk').blur();
}
function chgDone(v) {
  var k = $('obk');
  if (CH.length === 0) {
    CH = [v];
    $('obP').innerHTML = '<b>새 비밀번호</b> 6자리를 입력해 주세요';
    k.value = '';
    pinIn(k, true);
    $('obM').textContent = '';
    return;
  }
  if (CH.length === 1) {
    if (v === CH[0]) {
      shake('지금 비밀번호와 다른 숫자로 정해 주세요');
      return;
    }
    CH.push(v);
    $('obP').innerHTML = '한 번 더 <b>새 비밀번호</b>를 입력해 주세요';
    k.value = '';
    pinIn(k, true);
    $('obM').textContent = '';
    return;
  }
  if (v !== CH[1]) {
    CH = [CH[0]];
    shake('새 비밀번호가 서로 달라요. 다시 입력해 주세요');
    $('obP').innerHTML = '<b>새 비밀번호</b> 6자리를 입력해 주세요';
    return;
  }
  BUSY = true;
  $('obM').style.color = 'var(--mu)';
  $('obM').textContent = '바꾸는 중…';
  post({ a: 'chpin', cur: CH[0], nw: v })
    .then(function (j) {
      BUSY = false;
      $('obM').style.color = '';
      if (j.ok) {
        closeChg();
        toast('비밀번호를 바꿨어요');
      } else {
        CH = [];
        shake(j.err || '다시 시도해 주세요');
        $('obP').innerHTML = '<b>현재 비밀번호</b>를 입력해 주세요';
      }
    })
    .catch(function (e) {
      BUSY = false;
      $('obM').style.color = '';
      if (e.message !== 'auth') {
        CH = [];
        shake('서버에 연결하지 못했어요');
        $('obP').innerHTML = '<b>현재 비밀번호</b>를 입력해 주세요';
      }
    });
}
function pinDone(v) {
  if (MODE === 'chg') return chgDone(v);
  if (SETUP && !PIN1) {
    PIN1 = v;
    $('obP').innerHTML = '한 번 더 <b>같은 6자리</b>를 입력해 주세요';
    $('obk').value = '';
    pinIn($('obk'), true);
    $('obM').textContent = '';
    return;
  }
  if (SETUP && PIN1 && PIN1 !== v) {
    PIN1 = null;
    shake('두 번 입력한 숫자가 달라요. 처음부터 다시 정해 주세요');
    $('obP').innerHTML = '처음이에요! <b>사용할 비밀번호 6자리</b>를 정해 주세요';
    return;
  }
  BUSY = true;
  $('obM').style.color = 'var(--mu)';
  $('obM').textContent = '확인 중…';
  post({ a: 'login', pin: v })
    .then(function (j) {
      BUSY = false;
      $('obM').style.color = '';
      if (j.ok && j.t) {
        TOK = j.t;
        sset('lime_t', TOK);
        PIN1 = null;
        $('obk').blur();
        $('ob').classList.add('off');
        if (j.first) toast('비밀번호를 정했어요');
        showQuote(pickQuote());
        applyPriv();
        applyShare();
        reloadAll(false);
        startLive();
      } else shake(j.err || '다시 시도해 주세요');
    })
    .catch(function () {
      BUSY = false;
      $('obM').style.color = '';
      shake('서버에 연결하지 못했어요');
    });
}
