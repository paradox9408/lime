/* ===== News tab ===== */
/* 뉴스 */
var NK = 'all';
function loadNews() {
  if (NEWS) return renderNews();
  $('nws').innerHTML = [1, 2, 3, 4]
    .map(function () {
      return '<li class="sk"><i style="width:30%"></i><i style="width:92%;height:14px"></i><i style="width:64%;height:14px"></i></li>';
    })
    .join('');
  api('news')
    .then(function (j) {
      NEWS = j.ok ? j.d : [];
      renderNews();
    })
    .catch(function (e) {
      if (e.message !== 'auth')
        $('nws').innerHTML = '<li class="empty">뉴스를 불러오지 못했어요</li>';
    });
}
function ago(ts) {
  var m = Math.round((Date.now() - ts) / 6e4);
  return m < 60
    ? m + '분 전'
    : m < 1440
      ? Math.round(m / 60) + '시간 전'
      : Math.round(m / 1440) + '일 전';
}
function renderNews() {
  var tks = [];
  NEWS.forEach(function (a) {
    if (tks.indexOf(a.t) < 0) tks.push(a.t);
  });
  $('nch').innerHTML = ['all']
    .concat(tks)
    .map(function (t) {
      return (
        '<button class="chip' +
        (NK === t ? ' on' : '') +
        '" data-k="' +
        t +
        '">' +
        (t === 'all' ? '전체' : t) +
        '</button>'
      );
    })
    .join('');
  var L = NEWS.filter(function (a) {
    return NK === 'all' || a.t === NK;
  });
  $('nws').innerHTML = L.length
    ? L.map(function (a) {
        return (
          '<li><a href="' +
          esc(a.link) +
          '" target="_blank" rel="noopener"><b><em>' +
          a.t +
          '</em>' +
          esc(a.ko || a.title) +
          '</b><span>' +
          esc(a.src) +
          ' · ' +
          ago(a.ts) +
          '</span></a></li>'
        );
      }).join('')
    : '<li class="empty">최근 뉴스가 없어요</li>';
}
$('nch').onclick = function (e) {
  var b = e.target.closest('.chip');
  if (!b) return;
  NK = b.dataset.k;
  renderNews();
};
