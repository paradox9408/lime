/* ===== Calendar tab ===== */
/* 일정 */
var CAL = null,
  CK = 'all',
  WD = ['일', '월', '화', '수', '목', '금', '토'];
function loadCal(force) {
  if (CAL && !force) return renderCal();
  $('cal').innerHTML = [1, 2, 3]
    .map(function () {
      return '<div class="sk"><i style="width:30%"></i><i style="width:90%;height:14px"></i></div>';
    })
    .join('');
  api('cal')
    .then(function (j) {
      CAL = j.ok ? j.d : [];
      renderCal();
    })
    .catch(function (e) {
      if (e.message !== 'auth')
        $('cal').innerHTML = '<p class="empty">일정을 불러오지 못했어요</p>';
    });
}
function renderCal() {
  var L = CAL.filter(function (e) {
    return CK === 'all' || (CK === 'etc' ? e.k === 'hol' || e.k === 'opx' : e.k === CK);
  });
  if (!L.length) {
    $('cal').innerHTML = '<p class="empty">90일 안에 일정이 없어요</p>';
    return;
  }
  var td = new Date(),
    t0 = new Date(td.getFullYear(), td.getMonth(), td.getDate()),
    g = {},
    ord = [];
  L.forEach(function (e) {
    if (!g[e.d]) {
      g[e.d] = [];
      ord.push(e.d);
    }
    g[e.d].push(e);
  });
  var held = {};
  (M ? M.H : []).forEach(function (h) {
    held[h.t] = h;
  });
  $('cal').innerHTML = ord
    .map(function (d) {
      var p = d.split('-'),
        dt = new Date(+p[0], p[1] - 1, +p[2]),
        dd = Math.round((dt - t0) / 864e5);
      return (
        '<div class="cd' +
        (dd === 0 ? ' today' : '') +
        '"><div class="cdh"><b>' +
        +p[1] +
        '/' +
        +p[2] +
        ' (' +
        WD[dt.getDay()] +
        ')</b><span>' +
        (dd === 0 ? '오늘' : dd === 1 ? '내일' : 'D-' + dd) +
        '</span></div>' +
        g[d]
          .map(function (e) {
            var h = e.tk && held[e.tk],
              ic =
                e.k === 'earn'
                  ? h && h.logo
                    ? '<img src="' + esc(h.logo) + '" alt="">'
                    : '<i>' + esc(e.tk.slice(0, 4)) + '</i>'
                  : '<i>' +
                    ({
                      macro:
                        { fomc: '금리', cpi: '물가', job: '고용', pce: '물가' }[e.id] || '지표',
                      hol: '휴장',
                      opx: '만기'
                    }[e.k] || '일정') +
                    '</i>';
            return (
              '<div class="ce k-' +
              e.k +
              '"><span class="cic">' +
              ic +
              '</span><div><b>' +
              esc(e.t) +
              (e.w ? ' <em>관심</em>' : '') +
              '</b><span>' +
              (e.tm ? e.tm + ' · ' : '') +
              esc(e.s || '') +
              '</span></div></div>'
            );
          })
          .join('') +
        '</div>'
      );
    })
    .join('');
}
$('cch').onclick = function (e) {
  var b = e.target.closest('.chip');
  if (!b) return;
  CK = b.dataset.k;
  [].forEach.call(this.children, function (x) {
    x.classList.toggle('on', x === b);
  });
  if (CAL) renderCal();
};
