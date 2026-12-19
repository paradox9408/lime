/* ===== Home buddy speech bubble (wraps renderHome) ===== */
/* 시안 B · 라임이 표정과 한마디 */
(function () {
  var I = '#f4f2f0';
  var EY = {
    n:
      '<rect x="33" y="50" width="8" height="17" rx="4" fill="' +
      I +
      '"/><rect x="58" y="44" width="8" height="17" rx="4" fill="' +
      I +
      '"/>',
    h:
      '<path d="M31 60 Q37 49 43 60" fill="none" stroke="' +
      I +
      '" stroke-width="4.5" stroke-linecap="round"/><path d="M56 54 Q62 43 68 54" fill="none" stroke="' +
      I +
      '" stroke-width="4.5" stroke-linecap="round"/>',
    w:
      '<rect x="33" y="55" width="8" height="13" rx="4" fill="' +
      I +
      '"/><rect x="58" y="49" width="8" height="13" rx="4" fill="' +
      I +
      '"/><path d="M30 50 L42 46" stroke="' +
      I +
      '" stroke-width="3.5" stroke-linecap="round"/><path d="M57 40 L69 43" stroke="' +
      I +
      '" stroke-width="3.5" stroke-linecap="round"/>',
    s:
      '<circle cx="37" cy="59" r="6.5" fill="' +
      I +
      '"/><circle cx="62" cy="53" r="6.5" fill="' +
      I +
      '"/><circle cx="39" cy="57" r="1.8" fill="#1a1919"/><circle cx="64" cy="51" r="1.8" fill="#1a1919"/>'
  };
  function buddy() {
    if (!M) return;
    var dp = M.dayP,
      v = M.idx && M.idx.vix && M.idx.vix.p,
      k,
      t,
      pv = pc(dp);
    if (v && v >= 30) {
      k = 's';
      t = '시장이 겁먹었어요. 플랜 볼까요?';
    } else if (dp >= 2) {
      k = 'h';
      t = '오늘 <b>' + pv + '</b>! 신나는 날이에요';
    } else if (dp >= 0) {
      k = 'n';
      t = '오늘 <b>' + pv + '</b>, 잔잔한 하루예요';
    } else if (dp > -2) {
      k = 'n';
      t = '오늘 <b>' + pv + '</b>, 쉬어가는 날이에요';
    } else {
      k = 'w';
      t = '<b>' + pv + '</b>… 괜찮아요, 긴 항해니까';
    }
    if (PRIV) t = t.replace(/<b>[^<]*<\/b>/, '오늘');
    $('bEye').innerHTML = EY[k];
    var b = $('bub');
    b.innerHTML = t;
    requestAnimationFrame(function () {
      b.classList.add('on');
    });
  }
  var _rh = renderHome;
  renderHome = function () {
    _rh();
    buddy();
  };
  if (M) buddy();
})();
