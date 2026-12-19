/* ===== Monthly report sheet and home card ===== */
/* 월간 리포트 */
var RL = null,
  RD = {};
function openRpt(ym) {
  $('md5').classList.add('on');
  $('rpt').innerHTML =
    '<div class="sk"><i style="width:40%"></i><i style="width:90%;height:60px"></i><i style="width:70%;height:14px"></i></div><p class="empty">처음 한 번은 리포트를 만드느라 20초쯤 걸려요</p>';
  if (ym && RD[ym]) return showRpt(ym);
  api('rpt', ym ? '&ym=' + ym : '')
    .then(function (j) {
      if (!j.ok || !j.d) {
        $('rpt').innerHTML =
          '<p class="empty">아직 만들 수 있는 리포트가 없어요<br>자산 기록이 한 달 이상 쌓이면 나와요</p>';
        return;
      }
      RL = j.list;
      RD[j.ym] = j.d;
      showRpt(j.ym);
    })
    .catch(function (e) {
      if (e.message !== 'auth')
        $('rpt').innerHTML = '<p class="empty">리포트를 불러오지 못했어요</p>';
    });
}
function showRpt(ym) {
  var r = RD[ym];
  $('rch').innerHTML = (RL || [ym])
    .map(function (m) {
      return (
        '<button class="chip' +
        (m === ym ? ' on' : '') +
        '" data-ym="' +
        m +
        '">' +
        (+m.slice(0, 4) === new Date().getFullYear() ? '' : m.slice(2, 4) + '년 ') +
        +m.slice(5) +
        '월</button>'
      );
    })
    .join('');
  var mx = Math.max(Math.abs(r.me), Math.abs(r.qqq || 0), Math.abs(r.spy || 0), 1);
  function bar(n, v, me) {
    return (
      '<div class="rb"><span>' +
      n +
      '</span><div class="rbt"><i class="' +
      (v >= 0 ? 'p' : 'm') +
      (me ? ' me' : '') +
      '" style="width:' +
      (v == null ? 0 : (Math.abs(v) / mx) * 100).toFixed(1) +
      '%"></i></div><b class="' +
      c(v) +
      '">' +
      (v == null ? '-' : pc(v, 1)) +
      '</b></div>'
    );
  }
  var vs = r.qqq != null ? r.me - r.qqq : null,
    h = '';
  h +=
    '<div class="rs"><p class="rk">' +
    r.ym.slice(0, 4) +
    '년 ' +
    +r.ym.slice(5) +
    '월 · ' +
    r.from.slice(5).replace('-', '/') +
    '~' +
    r.to.slice(5).replace('-', '/') +
    '</p><h4>' +
    (vs == null
      ? '수익률 ' + pc(r.me, 1)
      : vs >= 0
        ? 'QQQ보다 <em class="up">' + f(vs, 1) + '%p</em> 앞섰어요'
        : 'QQQ보다 <em class="dn">' + f(-vs, 1) + '%p</em> 뒤졌어요') +
    '</h4>' +
    bar('나', r.me, 1) +
    bar('QQQ', r.qqq) +
    bar('S&amp;P 500', r.spy) +
    '<p class="rn">입금·추가 매수 금액은 빼고 계산한 수익률</p></div>';
  h +=
    '<div class="rs"><p class="rk">자산</p><div class="kv"><div><small>월초</small><b>$' +
    f(r.v0, 0) +
    '</b></div><div><small>월말</small><b>$' +
    f(r.v1, 0) +
    '</b></div><div><small>순매수</small><b>' +
    (r.netIn >= 0 ? '+' : '−') +
    '$' +
    f(Math.abs(r.netIn), 0) +
    '</b></div></div>' +
    (r.totK
      ? '<p class="rn">연금 포함 총자산 약 ' + won(r.totK) + ' · 환율 ' + f(r.fx, 0) + '원</p>'
      : '') +
    '</div>';
  if (r.top.length)
    h +=
      '<div class="rs"><p class="rk">이번 달 종목 성적</p>' +
      r.top
        .map(function (x) {
          return (
            '<div class="rl"><span>' +
            x[0] +
            '</span><b class="' +
            c(x[1]) +
            '">' +
            pc(x[1], 1) +
            '</b></div>'
          );
        })
        .join('') +
      r.bot
        .map(function (x) {
          return (
            '<div class="rl"><span>' +
            x[0] +
            '</span><b class="' +
            c(x[1]) +
            '">' +
            pc(x[1], 1) +
            '</b></div>'
          );
        })
        .join('') +
      '</div>';
  if (r.ct && r.ct.length) {
    var ct = r.ct.filter(function (x) {
        return Math.abs(x[1]) >= 0.05;
      }),
      cs = ct
        .filter(function (x) {
          return x[1] > 0;
        })
        .slice(0, 3)
        .concat(
          ct
            .filter(function (x) {
              return x[1] < 0;
            })
            .slice(-2)
            .reverse()
        );
    if (cs.length)
      h +=
        '<div class="rs"><p class="rk">수익 기여도 <span class="mu2">계좌 수익률 중 몇 %p</span></p>' +
        cs
          .map(function (x) {
            return (
              '<div class="rl"><span>' +
              x[0] +
              '</span><b class="' +
              c(x[1]) +
              '">' +
              (x[1] > 0 ? '+' : '') +
              x[1].toFixed(1) +
              '%p</b></div>'
            );
          })
          .join('') +
        '</div>';
  }
  if (r.th && r.th.length)
    h +=
      '<div class="rs"><p class="rk">테마 비중</p>' +
      r.th
        .map(function (x) {
          return (
            '<div class="rl"><span>' +
            esc(x[0]) +
            '</span><b>' +
            f(x[1], 1) +
            '%' +
            (x[2] != null && x[2] !== 0
              ? ' <small class="' +
                c(x[2]) +
                '">' +
                (x[2] > 0 ? '+' : '') +
                f(x[2], 1) +
                '%p</small>'
              : '') +
            '</b></div>'
          );
        })
        .join('') +
      '</div>';
  h +=
    '<div class="rs"><p class="rk">매매 ' +
    r.nTr +
    '건' +
    (r.real
      ? ' · 실현 손익 <span class="' +
        c(r.real) +
        '">' +
        (r.real >= 0 ? '+' : '−') +
        '$' +
        f(Math.abs(r.real), 0) +
        '</span>'
      : '') +
    '</p>' +
    (r.tr.length
      ? r.tr
          .map(function (x) {
            return (
              '<div class="rl"><span>' +
              x[0] +
              ' · ' +
              x[1] +
              '</span><b>' +
              (x[2] === '매도' ? '−' : '+') +
              f(x[3], x[3] % 1 ? 2 : 0) +
              '주 · $' +
              f(x[4]) +
              '</b></div>'
            );
          })
          .join('')
      : '<p class="rn">이번 달은 매매가 없었어요</p>') +
    '</div>';
  if (r.ev.length)
    h +=
      '<div class="rs"><p class="rk">다음 달 일정</p>' +
      r.ev
        .map(function (x) {
          return '<div class="rl"><span>' + x[0] + '</span><b>' + esc(x[1]) + '</b></div>';
        })
        .join('') +
      '</div>';
  if (r.plan)
    h +=
      '<div class="rs"><p class="rk">조정장 매수 플랜</p><p class="rp">' +
      esc(r.plan) +
      '</p></div>';
  h +=
    '<p class="foot" style="padding:6px 0 0">' +
    r.made +
    ' 생성 · 참고용이며 투자 권유가 아니에요</p>';
  $('rpt').innerHTML = h;
}
$('rch').onclick = function (e) {
  var b = e.target.closest('.chip');
  if (!b) return;
  openRpt(b.dataset.ym);
};
function rptCard() {
  var d = new Date();
  if (d.getDate() > 7 || !TOK) return;
  var p = new Date(d.getFullYear(), d.getMonth() - 1, 1),
    ym = p.getFullYear() + '-' + ('0' + (p.getMonth() + 1)).slice(-2);
  if (sget('lime_rseen') === ym) return;
  var b = $('rcard');
  b.dataset.ym = ym;
  $('rcT').textContent = p.getMonth() + 1 + '월 리포트가 나왔어요';
  b.style.display = '';
  b.addEventListener('click', function () {
    sset('lime_rseen', ym);
    b.style.display = 'none';
  });
}
