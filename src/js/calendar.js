/* ===== Calendar tab ===== */
/* 일정 */
var CAL = null,
  CK = 'all',
  WD = ['일', '월', '화', '수', '목', '금', '토'],
  CALMEMO = {};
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
function kstToday() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
}
function ymdAdd(ymd, n) {
  var p = ymd.split('-'),
    dt = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n));
  return dt.toISOString().slice(0, 10);
}
function ymdDiff(a, b) {
  var pa = a.split('-'),
    pb = b.split('-');
  return Math.round(
    (Date.UTC(+pa[0], +pa[1] - 1, +pa[2]) - Date.UTC(+pb[0], +pb[1] - 1, +pb[2])) / 864e5
  );
}
function calPick(e, keys) {
  var i, k, v;
  for (i = 0; i < keys.length; i++) {
    k = keys[i];
    v = e[k];
    if (v != null && v !== '') return v;
  }
  return null;
}
function calFmt(v) {
  if (v == null || v === '') return '';
  if (typeof v === 'number' && isFinite(v)) return f(v, Math.abs(v) >= 100 ? 1 : 2);
  return String(v);
}
function calNums(e) {
  return {
    prev: calPick(e, ['prev', 'previous', 'prior', 'prevActual']),
    est: calPick(e, ['est', 'estimate', 'consensus', 'forecast', 'epsEst', 'epsEstimate', 'expected']),
    act: calPick(e, ['actual', 'act', 'epsActual'])
  };
}
function calMacroName(e) {
  var t = String(e.t || '') + ' ' + String(e.id || '') + ' ' + String(e.s || '');
  return /pce|cpi|gdp|fomc|고용|물가|금리|payroll|nonfarm/i.test(t);
}
function calNotes() {
  var n = sjson('lime_cal_notes');
  return n && typeof n === 'object' && !Array.isArray(n) ? n : {};
}
function calNoteKey(e) {
  return (e.d || '') + '|' + (e.tk || e.id || e.t || '');
}
function calNoteSave(k, v) {
  var n = calNotes();
  v = String(v || '')
    .trim()
    .slice(0, 80);
  if (v) n[k] = v;
  else delete n[k];
  sset('lime_cal_notes', JSON.stringify(n));
}
function calMemoTog(k) {
  CALMEMO[k] = !CALMEMO[k];
  if (CAL) renderCal();
}
function calWeekCard(all) {
  var today = kstToday(),
    end = ymdAdd(today, 6),
    week = (all || []).filter(function (e) {
      return e.d >= today && e.d <= end;
    }),
    macro = 0,
    hol = 0,
    earn = 0,
    next = null;
  week.forEach(function (e) {
    if (e.k === 'macro') macro++;
    else if (e.k === 'hol' || e.k === 'opx') hol++;
    else if (e.k === 'earn') earn++;
    if (!next) next = e;
    else if (e.d < next.d) next = e;
    else if (e.d === next.d && String(e.tm || '99:99') < String(next.tm || '99:99')) next = e;
  });
  var dd = next ? ymdDiff(next.d, today) : null,
    dlab = dd == null ? '' : dd === 0 ? '오늘' : dd === 1 ? '내일' : 'D-' + dd;
  return (
    '<div class="csum"><div class="sh"><h2>이번 주 핵심 일정 요약</h2><span class="mu2">앞으로 7일 · 한국 시간</span></div>' +
    '<div class="csumg"><div><small>경제지표</small><b>' +
    macro +
    '</b></div><div><small>휴장·만기</small><b>' +
    hol +
    '</b></div><div><small>실적</small><b>' +
    earn +
    '</b></div></div>' +
    (next
      ? '<p class="cnext"><b>' +
        esc(next.t) +
        '</b><span>' +
        dlab +
        (next.tm ? ' · ' + esc(next.tm) : '') +
        '</span></p>'
      : '<p class="cnext mu2">앞으로 7일 안에 잡힌 핵심 일정이 없어요</p>') +
    '</div>'
  );
}
function calExtra(e) {
  var n = calNums(e),
    bits = [],
    share = typeof shareSafe === 'function' && shareSafe(),
    macro = e.k === 'macro' || calMacroName(e),
    key = calNoteKey(e),
    notes = calNotes(),
    memo = notes[key] || '',
    h = '';
  if (n.prev != null) bits.push('이전 ' + esc(calFmt(n.prev)));
  if (n.est != null) bits.push('예상 ' + esc(calFmt(n.est)));
  if (n.act != null) bits.push('발표 ' + esc(calFmt(n.act)));
  if (bits.length) h += '<div class="cpil">' + bits.join('<i>·</i>') + '</div>';
  if (macro && n.prev == null && n.est == null) {
    h +=
      '<div class="cmac"><a href="https://kr.investing.com/economic-calendar/" target="_blank" rel="noopener noreferrer">예상치 확인</a>';
    if (!share) {
      h +=
        '<button type="button" class="dxmb" onclick="calMemoTog(\'' +
        esc(key).replace(/'/g, '') +
        '\')">' +
        (CALMEMO[key] ? '메모 접기' : memo ? '메모 있음' : '메모') +
        '</button>';
      if (CALMEMO[key])
        h +=
          '<input class="in" maxlength="80" autocomplete="off" placeholder="확인한 예상치 한 줄" value="' +
          esc(memo) +
          '" oninput="calNoteSave(\'' +
          esc(key).replace(/'/g, '') +
          '\',this.value)">';
    }
    h += '</div>';
  }
  return h;
}
function renderCal() {
  var share = typeof shareSafe === 'function' && shareSafe(),
    all = CAL || [],
    L = all.filter(function (e) {
      return CK === 'all' || (CK === 'etc' ? e.k === 'hol' || e.k === 'opx' : e.k === CK);
    }),
    sum = calWeekCard(all);
  if (!L.length) {
    $('cal').innerHTML = sum + '<p class="empty">90일 안에 일정이 없어요</p>';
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
  if (!share)
    (M ? M.H : []).forEach(function (h) {
      held[h.t] = h;
    });
  $('cal').innerHTML =
    sum +
    ord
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
              var h = !share && e.tk && held[e.tk],
                ic =
                  e.k === 'earn'
                    ? h && h.logo
                      ? '<img src="' + esc(h.logo) + '" alt="">'
                      : '<i>' + esc((e.tk || '').slice(0, 4)) + '</i>'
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
                (!share && e.w ? ' <em>관심</em>' : '') +
                '</b><span>' +
                (e.tm ? e.tm + ' · ' : '') +
                esc(e.s || '') +
                '</span>' +
                calExtra(e) +
                '</div></div>'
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
