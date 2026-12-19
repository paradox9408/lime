/* ===== Keyboard activation for clickable rows; drag-to-close sheets ===== */
/* 4단계 · 탭으로 쓰는 줄(div)도 키보드로 열 수 있게 */
(function () {
  function mark() {
    [].forEach.call(document.querySelectorAll('#sc div[onclick],#sc li[onclick]'), function (el) {
      if (!el.hasAttribute('tabindex')) {
        el.tabIndex = 0;
        el.setAttribute('role', 'button');
      }
    });
  }
  document.addEventListener('keydown', function (e) {
    if (
      (e.key === 'Enter' || e.key === ' ') &&
      e.target.getAttribute &&
      e.target.getAttribute('role') === 'button' &&
      e.target.tagName !== 'BUTTON'
    ) {
      e.preventDefault();
      e.target.click();
    }
    if (e.key === 'Escape') {
      var m = document.querySelector('.md.on');
      if (m) {
        if (m.id === 'md') cl();
        else m.classList.remove('on');
      }
    }
  });
  new MutationObserver(mark).observe(document.getElementById('sc'), {
    childList: true,
    subtree: true
  });
  mark();
})();

/* 바텀시트를 손가락으로 내려서 닫기 */
(function () {
  function closeMd(md) {
    if (md.id === 'md') cl();
    else md.classList.remove('on');
  }
  [].forEach.call(document.querySelectorAll('.md'), function (md) {
    var sh = md.querySelector('.sheet');
    if (!sh) return;
    var y0 = null,
      x0 = 0,
      t0 = 0,
      dy = 0,
      id = null,
      ax = null;
    sh.addEventListener(
      'touchstart',
      function (e) {
        if (y0 !== null || e.touches.length > 1) return;
        var t = e.target,
          onGrab = !!t.closest('.grab');
        if (!onGrab && (sh.scrollTop > 0 || t.closest('.tk,.chips,.seg,input,textarea'))) return;
        var tc = e.touches[0];
        id = tc.identifier;
        y0 = tc.clientY;
        x0 = tc.clientX;
        t0 = Date.now();
        dy = 0;
        ax = onGrab ? 'y' : null;
      },
      { passive: true }
    );
    sh.addEventListener(
      'touchmove',
      function (e) {
        if (y0 === null) return;
        var tc = [].filter.call(e.touches, function (x) {
          return x.identifier === id;
        })[0];
        if (!tc) return;
        var my = tc.clientY - y0,
          mx = tc.clientX - x0;
        if (ax === null) {
          if (Math.abs(my) < 6 && Math.abs(mx) < 6) return;
          ax = my > 0 && Math.abs(my) > Math.abs(mx) ? 'y' : 'n';
          if (ax === 'y') sh.classList.add('drag');
        }
        if (ax !== 'y') {
          y0 = null;
          return;
        }
        e.preventDefault();
        dy = my > 0 ? my : my * 0.15;
        sh.style.transform = 'translateY(' + dy + 'px)';
        md.style.backgroundColor =
          'rgba(0,0,0,' +
          (0.4 * Math.max(0.2, 1 - Math.max(0, dy) / sh.offsetHeight)).toFixed(3) +
          ')';
      },
      { passive: false }
    );
    function end() {
      if (y0 === null) return;
      var v = dy / Math.max(1, Date.now() - t0),
        shut = dy > sh.offsetHeight * 0.3 || (v > 0.11 && dy > 24);
      y0 = null;
      id = null;
      sh.classList.remove('drag');
      md.style.backgroundColor = '';
      if (shut) {
        closeMd(md);
      }
      requestAnimationFrame(function () {
        sh.style.transform = '';
      });
    }
    sh.addEventListener('touchend', end);
    sh.addEventListener('touchcancel', end);
  });
})();
