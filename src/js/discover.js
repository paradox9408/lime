/* ===== Discovery / leadership screeners ===== */
/* 발굴 · 주도주 */
var DX = sjson('lime_dx'),
  DXL = 'lead',
  dxbusy = 0,
  DXD = null,
  DXTY = '',
  TYL = { core: '코어 후보', theme: '테마', risk: '고위험' };
var LENS = {
  lead: ['주도주', 'S&P 500보다 강한 상위 10% · 고점 −15% 이내 · 실적 성장'],
  pull: ['주도주 눌림', '길게 보면 주도주인데 최근 −8~25% 조정 중'],
  fall: ['떨어진 우량주', '고점 −30% 이하인데 흑자 · 매출 성장'],
  sur: ['연속 서프라이즈', '4분기 연속 실적이 예상을 넘음'],
  acc: ['성장 가속', '매출 성장률이 지난 분기보다 5%p 이상 빨라짐'],
  qual: ['퀄리티', '영업이익률 20%+ · 순이익률 10%+ · 매출 성장 10%+'],
  val: ['저평가 성장', 'PER ÷ 매출 성장률 1.2 이하'],
  high: ['신고가 + 성장', '고점 −5% 이내 · 분기 매출 +15% 이상'],
  nw: ['신규 주도주', '지난주엔 주도주가 아니었음'],
  out: ['주도주 이탈', '지난주 주도주였는데 빠짐']
};
var LS = {
  lead: '주도주',
  pull: '눌림',
  fall: '떨어진 우량주',
  sur: '서프라이즈',
  acc: '성장 가속',
  qual: '퀄리티',
  val: '저평가 성장',
  high: '신고가'
};
function loadDX() {
  if (DX) renderDX();
  else
    $('dxB').innerHTML =
      '<div class="sk"><i style="width:40%"></i><i style="width:80%;height:14px"></i></div><div class="sk"><i style="width:60%"></i><i style="width:70%;height:14px"></i></div>';
  if (dxbusy) return;
  dxbusy = 1;
  api('dx')
    .then(function (j) {
      dxbusy = 0;
      if (!j.ok) return;
      DX = j.d;
      sset('lime_dx', JSON.stringify(DX));
      renderDX();
    })
    .catch(function (e) {
      dxbusy = 0;
      if (e.message !== 'auth' && !DX)
        $('dxB').innerHTML = '<p class="empty">불러오지 못했어요</p>';
    });
}
function rsn(v) {
  return v == null
    ? '<span class="rsn">-</span>'
    : '<span class="rsn' + (v >= 80 ? ' h' : '') + '">' + v + '</span>';
}
function dxRow(t, mode) {
  var o = DX.I[t];
  if (!o) return '';
  var L = (o.L || []).filter(function (k) {
      return LS[k];
    }),
    sub;
  if (mode === 'fall' || mode === 'pull') sub = '고점 대비 ' + pc(o.hg);
  else if (mode === 'acc') sub = '매출 성장 ' + pc(o.revQ, 0) + ' · 가속 +' + f(o.acc, 1) + '%p';
  else if (mode === 'sur') sub = '평균 서프라이즈 ' + pc(o.sur);
  else if (mode === 'qual') sub = '영업이익률 ' + f(o.opm, 0) + '% · 매출 ' + pc(o.revT, 0);
  else if (mode === 'val') sub = 'PER ' + f(o.pe, 1) + ' · 매출 ' + pc(o.revT, 0);
  else sub = (o.sub || '') + (o.hg != null ? ' · 고점 ' + pc(o.hg) : '');
  return (
    '<div class="row" onclick="dxOpen(\'' +
    esc(t) +
    '\')">' +
    lgo({ t: t, logo: o.logo }) +
    '<div class="nm"><b>' +
    esc(t) +
    (o.my ? ' <i class="wty">보유</i>' : '') +
    '</b><span>' +
    esc(sub) +
    '</span>' +
    (mode === 'five' && (L.length || o.same)
      ? '<div class="lt">' +
        L.map(function (k) {
          return '<i class="k">' + LS[k] + '</i>';
        }).join('') +
        (o.same ? '<i class="hs">보유 업종 · ' + esc(o.same) + '</i>' : '') +
        '</div>'
      : '') +
    '</div><div class="rt">' +
    rsn(o.rs) +
    (o.wk ? '<small class="hi">주도 ' + o.wk + '주째</small>' : '') +
    '</div></div>'
  );
}
function renderDX() {
  var d = DX,
    h = '';
  if (!d) return;
  if (d.cov < 90)
    h +=
      '<div class="note" style="margin:0 0 4px">' +
      IC('clock', 15) +
      '데이터 모으는 중 <b>' +
      d.cov +
      '%</b> · 처음엔 하루 정도 걸려요. 모인 종목부터 보여줘요</div>';
  var nlb = d.br && d.br.length > 1 ? d.br[d.br.length - 2].nl : null,
    dl = nlb != null ? d.nl - nlb : null;
  h +=
    '<div class="dxsec"><div class="sh"><h2>시장 체력</h2><span class="mu2">' +
    esc(d.at) +
    ' 기준</span></div><div class="dxm"><div><small>주도주 수</small><b>' +
    d.nl +
    '개</b>' +
    (dl != null ? '<em class="' + c(dl) + '">지난주 ' + (dl >= 0 ? '+' : '') + dl + '</em>' : '') +
    '</div><div><small>신고가 근처 (고점 −5%)</small><b>' +
    f(d.nh, 1) +
    '%</b></div></div>' +
    (d.wks < 2
      ? '<p class="foot" style="padding:8px 0 0;text-align:left">주도주 변화와 추세는 기록이 2주 쌓이면 보여요 (매주 토요일 저장)</p>'
      : '') +
    '</div>';
  if (d.five.length)
    h +=
      '<div class="dxsec"><div class="sh"><h2>이번 주 발굴 5선</h2><span class="mu2">렌즈 점수순 · 같은 업종 최대 2개</span></div>' +
      d.five
        .map(function (t) {
          return dxRow(t, 'five');
        })
        .join('') +
      '</div>';
  if (d.inds.length)
    h +=
      '<div class="dxsec"><div class="sh"><h2>주도 업종</h2><span class="mu2">업종 주도력 중앙값</span></div>' +
      d.inds
        .map(function (x, i) {
          return (
            '<div class="ind"><span class="k">' +
            (i + 1) +
            '</span><div class="nm"><b>' +
            esc(x.k) +
            '</b><span>' +
            x.n +
            '종목' +
            (x.nl
              ? ' · 주도주 ' +
                x.ld.map(esc).join(', ') +
                (x.nl > x.ld.length ? ' 외 ' + (x.nl - x.ld.length) : '')
              : '') +
            '</span></div><div class="rt"><span class="rsbar"><i style="width:' +
            x.rs +
            '%"></i></span>' +
            rsn(x.rs) +
            '</div></div>'
          );
        })
        .join('') +
      '</div>';
  var held = {};
  if (M && M.H)
    M.H.forEach(function (x) {
      held[x.t] = 1;
    });
  var my = (d.my || []).filter(function (t) {
    return !M || held[t];
  });
  if (my.length)
    h +=
      '<div class="dxsec"><div class="sh"><h2>내 종목 주도력</h2><span class="mu2">높을수록 시장보다 강함</span></div>' +
      my
        .map(function (t) {
          var o = d.I[t];
          var st =
            o.L.indexOf('lead') >= 0
              ? '주도주' + (o.wk ? ' ' + o.wk + '주째' : '')
              : o.L.indexOf('pull') >= 0
                ? '주도주 눌림'
                : o.rs >= 70
                  ? '시장보다 강함'
                  : o.rs >= 40
                    ? '시장 수준'
                    : '시장보다 약함';
          return (
            '<div class="row" onclick="dxOpen(\'' +
            esc(t) +
            '\')">' +
            lgo({ t: t, logo: o.logo }) +
            '<div class="nm"><b>' +
            esc(t) +
            '</b><span>' +
            st +
            (o.hg != null ? ' · 고점 ' + pc(o.hg) : '') +
            '</span></div><div class="rt"><span class="rsbar"><i style="width:' +
            (o.rs || 0) +
            '%"></i></span>' +
            rsn(o.rs) +
            '</div></div>'
          );
        })
        .join('') +
      '</div>';
  var ks = ['lead', 'pull', 'fall', 'sur', 'acc', 'qual', 'val', 'high'];
  if (d.nw && d.nw.length) ks.push('nw');
  if (d.out && d.out.length) ks.push('out');
  if (ks.indexOf(DXL) < 0) DXL = 'lead';
  var lst = DXL === 'nw' ? d.nw : DXL === 'out' ? d.out : d.lens[DXL] || [];
  h +=
    '<div class="dxsec"><div class="sh"><h2>렌즈로 찾기</h2></div><div class="chips wrap" id="dxC">' +
    ks
      .map(function (k) {
        return (
          '<button class="chip' +
          (k === DXL ? ' on' : '') +
          '" data-k="' +
          k +
          '">' +
          LENS[k][0] +
          '</button>'
        );
      })
      .join('') +
    '</div><p class="foot" style="padding:4px 0 6px;text-align:left">' +
    LENS[DXL][1] +
    ' · ' +
    lst.length +
    '개</p>' +
    (lst.length
      ? lst
          .map(function (t) {
            return dxRow(t, DXL);
          })
          .join('')
      : '<p class="empty">지금은 걸린 종목이 없어요</p>') +
    '</div>';
  $('dxB').innerHTML = h;
  var C = $('dxC');
  if (C)
    C.onclick = function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      DXL = b.dataset.k;
      renderDX();
    };
}
function dxGo() {
  var t = $('dxQ').value.trim().toUpperCase();
  if (!t) return;
  $('dxQ').blur();
  dxOpen(t);
}
function dxClose() {
  $('md9').classList.remove('on');
}
function dxOpen(t) {
  DXD = null;
  DXTY = '';
  $('md9').classList.add('on');
  $('dxDt').innerHTML =
    '<h3>' +
    esc(t) +
    '</h3><div class="sk"><i style="width:50%"></i><i style="width:80%;height:14px"></i></div><div class="sk"><i style="width:70%"></i></div>';
  api('dxt', '&tk=' + encodeURIComponent(t))
    .then(function (j) {
      if (!j.ok) {
        $('dxDt').innerHTML =
          '<h3>' + esc(t) + '</h3><p class="empty">' + esc(j.err || '불러오지 못했어요') + '</p>';
        return;
      }
      DXD = j.d;
      dxDet();
    })
    .catch(function (e) {
      if (e.message !== 'auth')
        $('dxDt').innerHTML = '<h3>' + esc(t) + '</h3><p class="empty">불러오지 못했어요</p>';
    });
}
function dxDet() {
  var d = DXD,
    hg = d.h52 && d.p ? (d.p / d.h52 - 1) * 100 : null,
    inW = (WL || []).some(function (w) {
      return w.t === d.t;
    });
  function ck(v, a, b) {
    return v == null
      ? '<b class="na">데이터 없음</b>'
      : v
        ? '<b class="ok">' + IC('ok', 15) + a + '</b>'
        : '<b class="no">' + IC('no', 15) + b + '</b>';
  }
  var h =
    '<div class="dxd"><div class="hh">' +
    lgo({ t: d.t, logo: d.logo }) +
    '<div class="nm"><b>' +
    esc(d.t) +
    '</b><span>' +
    esc(d.n) +
    (d.sub ? ' · ' + esc(d.sub) : '') +
    '</span></div></div>' +
    '<div class="pr">' +
    (d.p ? '$' + f(d.p) : '-') +
    ' <span class="' +
    c(d.dp) +
    '">' +
    (d.dp != null ? pc(d.dp) : '') +
    '</span></div>';
  var L = (d.L || []).filter(function (k) {
    return LS[k];
  });
  if (L.length)
    h +=
      '<div class="lt" style="margin-bottom:6px">' +
      L.map(function (k) {
        return '<i class="k">' + LS[k] + '</i>';
      }).join('') +
      '</div>';
  h +=
    '<div class="cck"><div><span>매출 성장 (최근 3분기)</span>' +
    ck(d.core.grow, '계속 성장', '성장 멈춤') +
    '</div><div><span>흑자 (최근 1년 순이익)</span>' +
    ck(d.core.profit, '흑자', '적자') +
    '</div><div><span>영업이익률 (1년 전 대비)</span>' +
    ck(
      d.core.margin,
      '개선' + (d.omT != null ? ' +' + f(d.omT, 1) + '%p' : ''),
      '악화' + (d.omT != null ? ' ' + f(d.omT, 1) + '%p' : '')
    ) +
    '</div><div><span>해자 · 10년 들고 갈 이유</span><b class="na">' +
    IC('edit', 14) +
    '직접 적기</b></div></div>';
  if (d.yoy && d.yoy.length)
    h +=
      '<small class="mu2">분기 매출 성장률 (전년 같은 분기 대비)</small><div class="yoy">' +
      d.yoy
        .slice()
        .reverse()
        .map(function (x) {
          return (
            '<div><small>' +
            esc(x.q) +
            '</small><b class="' +
            c(x.g) +
            '">' +
            pc(x.g, 0) +
            '</b></div>'
          );
        })
        .join('') +
      '</div>';
  h +=
    '<div class="kv"><div><small>주도력</small><b>' +
    (d.rs != null ? d.rs + '점' : '-') +
    '</b></div><div><small>S&amp;P 대비 13주</small><b class="' +
    c(d.rs13) +
    '">' +
    pc(d.rs13) +
    '</b></div><div><small>고점 대비</small><b class="' +
    c(hg) +
    '">' +
    pc(hg) +
    '</b></div>' +
    '<div><small>PER</small><b>' +
    (d.pe ? f(d.pe, 1) + '배' : d.eps != null && d.eps < 0 ? '적자' : '-') +
    '</b></div><div><small>PSR</small><b>' +
    (d.ps ? f(d.ps, 1) + '배' : '-') +
    '</b></div><div><small>시가총액</small><b>' +
    bn(d.mc) +
    '</b></div>' +
    '<div><small>분기 매출</small><b class="' +
    c(d.revQ) +
    '">' +
    pc(d.revQ, 0) +
    '</b></div><div><small>분기 EPS</small><b class="' +
    c(d.epsQ) +
    '">' +
    pc(d.epsQ, 0) +
    '</b></div><div><small>영업이익률</small><b>' +
    (d.opm != null ? f(d.opm, 1) + '%' : '-') +
    '</b></div></div>';
  if (d.sur && d.sur.length) {
    var hit = d.sur.filter(function (e) {
      return e.s != null && e.s >= 0;
    }).length;
    h +=
      '<div class="sub2"><span>실적 서프라이즈 (최근 ' +
      d.sur.length +
      '분기)</span><span class="dots">' +
      d.sur
        .map(function (e) {
          return '<i' + (e.s != null && e.s >= 0 ? '' : ' class="m"') + '></i>';
        })
        .join('') +
      '</span><span class="abl">' +
      hit +
      '/' +
      d.sur.length +
      ' 비트</span></div>';
  }
  if (d.rec) {
    var r = d.rec,
      tt = r.b + r.h + r.s || 1;
    h +=
      '<div class="sub2"><span>애널리스트 ' +
      tt +
      '명</span><span class="ab"><span style="flex:' +
      (r.b || 0.01) +
      ';background:var(--key)"></span><span style="flex:' +
      (r.h || 0.01) +
      ';background:#C3C8CF"></span><span style="flex:' +
      (r.s || 0.01) +
      ';background:#7C8591"></span></span><span class="abl">매수 ' +
      Math.round((r.b / tt) * 100) +
      '%</span></div>';
  }
  if (inW)
    h += '<button class="cta ghost" style="margin-top:18px" disabled>관심종목에 있어요</button>';
  else
    h +=
      '<label class="fl" style="margin-top:18px">관심에 담기 · 유형</label><div class="tyc" id="dxTy">' +
      ['core', 'theme', 'risk']
        .map(function (k) {
          return '<button data-k="' + k + '">' + TYL[k] + '</button>';
        })
        .join('') +
      '</div>' +
      '<label class="fl" for="dxM">관심 이유 한 줄</label><input class="in" id="dxM" name="dxM" autocomplete="off" maxlength="60" placeholder="예: 전력 장비 수요, 4분기 연속 실적 비트"><button class="cta" id="dxAdd" onclick="dxAdd()">관심종목에 담기</button>';
  $('dxDt').innerHTML = h + '</div>';
  var T = $('dxTy');
  if (T)
    T.onclick = function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      DXTY = b.dataset.k;
      [].forEach.call(T.children, function (x) {
        x.classList.toggle('on', x === b);
      });
    };
}
function dxAdd() {
  var d = DXD;
  if (!d) return;
  var m = $('dxM').value.trim();
  if (!DXTY) {
    toast('유형을 골라주세요');
    return;
  }
  if (!m) {
    toast('관심 이유를 한 줄 적어주세요');
    return;
  }
  var b = $('dxAdd');
  b.disabled = true;
  post({ a: 'wadd', tk: d.t, memo: m, ty: DXTY })
    .then(function (j) {
      b.disabled = false;
      if (j.ok) {
        toast(j.msg);
        dxClose();
        CAL = null;
        loadWatch();
      } else toast(j.err || '저장 실패');
    })
    .catch(function (e) {
      b.disabled = false;
      if (e.message !== 'auth') toast('저장하지 못했어요');
    });
}
