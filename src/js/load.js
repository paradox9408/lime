/* ===== Portfolio reload, live quotes, pull-to-refresh, tab swipe ===== */
/* ---------- 불러오기 ---------- */
function setStt(t, stale) {
  var e = $('stt');
  e.innerHTML = '<i class="lv"></i>' + t;
  e.classList.toggle('st', !!stale);
}
function showErr(t, s) {
  $('errT').textContent = t;
  $('errS').textContent = s || '';
  $('err').classList.add('on');
}
function reloadAll(fresh) {
  if (!TOK) return;
  if (fresh) {
    if ($('p_cal').classList.contains('on')) loadCal(true);
    else CAL = null;
    if (SEG === 'watch') loadWatch();
  }
  var ph = $('ph'),
    rf = $('rf');
  if (!D) ph.classList.add('ld');
  rf.classList.add('spin');
  $('err').classList.remove('on');
  api('data', fresh ? '&fresh=1' : '')
    .then(function (j) {
      if (!j.ok) throw new Error(j.err || 'data');
      D = j.d;
      DONE = (D.plan && D.plan.done) || DONE;
      sset('lime_d', JSON.stringify(D));
      render();
      return live();
    })
    .catch(function (e) {
      if (e.message === 'auth') return;
      if (D) {
        render();
        showErr('데이터를 못 불러왔어요', '마지막 값(' + (D.asOf || '') + ')을 보여주는 중이에요');
        setStt((D.asOf || '') + ' 기준 · 지연', true);
      } else showErr('서버에 연결하지 못했어요', '인터넷 연결을 확인하고 다시 시도해 주세요');
    })
    .then(function () {
      ph.classList.remove('ld');
      rf.classList.remove('spin');
    });
}
function quick() {
  if (!TOK) return Promise.resolve();
  if (
    (SEG === 'watch' && $('p_stk').classList.contains('on')) ||
    (SEG === 'hlt' && HSEG === 'watch' && $('p_stk').classList.contains('on'))
  )
    loadWatch();
  if ($('p_cal').classList.contains('on') && !CAL) loadCal();
  reloadAll(false);
  return new Promise(function (r) {
    var t = setInterval(function () {
      if (!$('rf').classList.contains('spin')) {
        clearInterval(t);
        r();
      }
    }, 150);
  });
}
(function () {
  var sc = $('sc'),
    pt = $('ptr'),
    y0 = null,
    dy = 0,
    busy = false,
    TH = 70;
  sc.addEventListener(
    'touchstart',
    function (e) {
      if (busy || sc.scrollTop > 0 || document.querySelector('.md.on')) {
        y0 = null;
        return;
      }
      y0 = e.touches[0].clientY;
      dy = 0;
    },
    { passive: true }
  );
  sc.addEventListener(
    'touchmove',
    function (e) {
      if (y0 === null) return;
      if (window._hsw) {
        y0 = null;
        pt.style.height = '0';
        return;
      }
      dy = e.touches[0].clientY - y0;
      if (dy <= 0 || sc.scrollTop > 0) {
        dy = 0;
        pt.style.height = '0';
        return;
      }
      e.preventDefault();
      var h = Math.min(110, dy * 0.5);
      pt.style.transition = 'none';
      pt.style.height = h + 'px';
      pt.classList.toggle('rdy', h >= TH * 0.8);
      var r = h / (TH * 0.8);
      [].forEach.call(pt.children, function (d, i) {
        d.classList.toggle('on', r > (i + 0.6) / 3);
      });
    },
    { passive: false }
  );
  sc.addEventListener('touchend', function () {
    if (y0 === null) return;
    y0 = null;
    pt.style.transition = '';
    if (dy * 0.5 >= TH * 0.8) {
      busy = true;
      pt.style.height = '52px';
      pt.classList.add('spin');
      var t0 = Date.now();
      function stop() {
        busy = false;
        pt.classList.remove('spin', 'rdy');
        pt.style.height = '0';
        [].forEach.call(pt.children, function (d) {
          d.classList.remove('on');
        });
      }
      quick().then(
        function () {
          var el = Date.now() - t0;
          setTimeout(stop, el < 900 ? 900 - el : (900 - (el % 900)) % 900);
        },
        function () {
          setTimeout(stop, 900);
        }
      );
    } else {
      pt.style.height = '0';
      pt.classList.remove('rdy');
      [].forEach.call(pt.children, function (d) {
        d.classList.remove('on');
      });
    }
  });
})();
(function () {
  var sc = $('sc'),
    ORD = typeof tabOrd === 'function' ? tabOrd() : ['home', 'stk', 'ast', 'cal', 'nws'],
    st = null,
    pend = null;
  function flush() {
    if (pend) {
      clearTimeout(pend.t);
      var f = pend.fn;
      pend = null;
      f();
    }
  }
  function clr(p) {
    p.style.transition = '';
    p.style.transform = '';
    p.style.opacity = '';
  }
  sc.addEventListener(
    'touchstart',
    function (e) {
      flush();
      var t = e.target;
      if (
        document.querySelector('.md.on') ||
        t.closest('.sw,.spk,.sgc,.mcw,.mc,.chips,.tk,.seg,.spm,.lad')
      ) {
        st = null;
        return;
      }
      var cur = document.querySelector('.pg.on');
      ORD = typeof tabOrd === 'function' ? tabOrd() : ORD;
      st = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        t: Date.now(),
        ax: null,
        cur: cur,
        i: ORD.indexOf(cur.id.slice(2)),
        dx: 0,
        W: sc.clientWidth
      };
    },
    { passive: true }
  );
  sc.addEventListener(
    'touchmove',
    function (e) {
      if (!st) return;
      var dx = e.touches[0].clientX - st.x,
        dy = e.touches[0].clientY - st.y;
      if (st.ax === null) {
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 3) e.preventDefault();
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        st.ax = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'x' : 'y';
        if (st.ax === 'y') {
          st = null;
          return;
        }
        window._hsw = true;
      }
      e.preventDefault();
      var j = st.i + (dx < 0 ? 1 : -1),
        edge = j < 0 || j >= ORD.length,
        v = edge ? dx * 0.2 : dx * 0.85;
      st.dx = dx;
      st.cur.style.transition = 'none';
      st.cur.style.transform = 'translateX(' + v + 'px)';
      st.cur.style.opacity = String(1 - Math.min(Math.abs(v) / st.W, 1) * 0.7);
    },
    { passive: false }
  );
  sc.addEventListener(
    'touchend',
    function () {
      if (!st || st.ax !== 'x') {
        st = null;
        window._hsw = false;
        return;
      }
      var s = st;
      st = null;
      window._hsw = false;
      var dir = s.dx < 0 ? 1 : -1,
        j = s.i + dir,
        v = Math.abs(s.dx) / Math.max(1, Date.now() - s.t),
        ok =
          j >= 0 &&
          j < ORD.length &&
          (Math.abs(s.dx) > s.W * 0.25 || (v > 0.4 && Math.abs(s.dx) > 40));
      if (ok) {
        s.cur.style.transition = 'transform .14s ease-in,opacity .14s ease-in';
        s.cur.style.transform = 'translateX(' + -dir * s.W * 0.35 + 'px)';
        s.cur.style.opacity = '0';
        var fin = function () {
          clr(s.cur);
          go(ORD[j]);
          var np = $('p_' + ORD[j]);
          np.classList.remove('inL', 'inR');
          void np.offsetWidth;
          np.classList.add(dir > 0 ? 'inR' : 'inL');
        };
        pend = {
          fn: fin,
          t: setTimeout(function () {
            pend = null;
            fin();
          }, 140)
        };
      } else {
        s.cur.style.transition = 'transform .2s ease,opacity .2s ease';
        s.cur.style.transform = 'translateX(0)';
        s.cur.style.opacity = '1';
        var fb = function () {
          clr(s.cur);
        };
        pend = {
          fn: fb,
          t: setTimeout(function () {
            pend = null;
            fb();
          }, 200)
        };
      }
    },
    { passive: true }
  );
})();
var liveBusy = 0;
function live() {
  if (!TOK || !D || liveBusy) return Promise.resolve();
  liveBusy = 1;
  return api('live')
    .then(function (j) {
      liveBusy = 0;
      if (j.ok) {
        LV = j.d;
        render();
        if (LV.n) setStt('실시간 ' + LV.at + ' · USD/KRW ' + f(LV.fx || D.fx, 1));
        else setStt((D.asOf || '') + ' 기준 · 시세 지연', true);
      }
    })
    .catch(function (e) {
      liveBusy = 0;
      if (e.message !== 'auth') setStt((D.asOf || '') + ' 기준 · 지연', true);
    });
}
function liveGap() {
  return LV && LV.ms && LV.ms.s === 'regular' ? 20000 : 60000;
}
function startLive() {
  clearTimeout(liveTimer);
  (function tick() {
    liveTimer = setTimeout(function () {
      if (document.visibilityState === 'visible') live().then(tick, tick);
      else tick();
    }, liveGap());
  })();
}
document.addEventListener('visibilitychange', function () {
  if (document.visibilityState === 'visible' && TOK && D) live();
});
