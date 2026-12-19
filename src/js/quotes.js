/* ===== Quotes, splash, lime mascot face ===== */
/* 명언 — 실제로 한 말로 확인된 것만 */
var QUOTES = [
  ['남들이 탐욕스러울 때 두려워하고, 남들이 두려워할 때 탐욕스러워져라.', '워런 버핏', 'd'],
  ["우리가 가장 좋아하는 보유 기간은 '영원히'다.", '워런 버핏', ''],
  ['가격은 당신이 지불하는 것이고, 가치는 당신이 얻는 것이다.', '워런 버핏', ''],
  ['물이 빠져야 누가 벌거벗고 수영했는지 알 수 있다.', '워런 버핏', 'u'],
  ['시간은 훌륭한 기업에게는 친구이고, 평범한 기업에게는 적이다.', '워런 버핏', ''],
  ['큰돈은 사고파는 데서가 아니라 기다리는 데서 나온다.', '찰리 멍거', 'd'],
  ['복리의 첫 번째 규칙: 불필요하게 끊지 마라.', '찰리 멍거', 'd'],
  ['무엇을 가졌는지, 왜 가졌는지 알아라.', '피터 린치', ''],
  ['조정 자체보다 조정에 대비하거나 예측하려다 잃은 돈이 훨씬 많다.', '피터 린치', 'd'],
  ['주식으로 돈을 버는 진짜 비결은 겁먹고 빠져나오지 않는 것이다.', '피터 린치', 'd'],
  ['단기적으로 시장은 투표 기계지만, 장기적으로는 저울이다.', '벤저민 그레이엄', ''],
  [
    '투자자의 가장 큰 문제, 심지어 최악의 적은 바로 자기 자신일 가능성이 크다.',
    '벤저민 그레이엄',
    'd'
  ],
  [
    '강세장은 비관 속에 태어나 회의 속에 자라고, 낙관 속에 성숙해 행복감 속에 죽는다.',
    '존 템플턴',
    'du'
  ],
  ["투자에서 가장 위험한 네 단어는 '이번엔 다르다'이다.", '존 템플턴', 'u'],
  ['수정 구슬에 기대 사는 자는 깨진 유리를 먹게 된다.', '레이 달리오', 'u'],
  ['변동성은 벌금이 아니라 수수료다.', '모건 하우절', 'd']
];
var QI = -1;
function qctx() {
  var m = M;
  if (!m && D) {
    try {
      m = model();
    } catch (e) {}
  }
  if (!m) return '';
  var v = m.idx && m.idx.vix && m.idx.vix.p;
  if (m.dayP <= -2 || (v && v >= 25)) return 'd';
  if (m.dayP >= 3) return 'u';
  return '';
}
function pickQuote(force) {
  var cx = qctx(),
    pool = [];
  QUOTES.forEach(function (q, i) {
    if (!cx || q[2].indexOf(cx) >= 0) pool.push(i);
  });
  if (!pool.length)
    pool = QUOTES.map(function (q, i) {
      return i;
    });
  var last = +(sget('lime_q') || -1),
    c = pool.filter(function (i) {
      return i !== last && i !== QI;
    });
  if (!c.length) c = pool;
  var i = c[Math.floor(Math.random() * c.length)];
  QI = i;
  sset('lime_q', String(i));
  return QUOTES[i];
}
function showQuote(q) {
  $('qtT').textContent = '“' + q[0] + '”';
  $('qtA').textContent = '— ' + q[1];
  var e = $('qt');
  e.classList.remove('fade');
  void e.offsetWidth;
  e.classList.add('fade');
}
function nextQuote() {
  showQuote(pickQuote());
}
function face() {
  var m = M;
  if (!m && D) {
    try {
      m = model();
    } catch (e) {}
  }
  var dp = m ? m.dayP : 0,
    v = m && m.idx && m.idx.vix && m.idx.vix.p,
    k = 'n',
    I = '#f4f2f0';
  if (dp >= 2) k = 'h';
  else if (dp <= -2) k = 'w';
  else if (v && v >= 30) k = 's';
  var E = {
    n:
      '<rect x="150" y="196" width="22" height="46" rx="11" fill="' +
      I +
      '"/><rect x="226" y="176" width="22" height="46" rx="11" fill="' +
      I +
      '"/>',
    h:
      '<path d="M146 226 Q161 198 176 226" fill="none" stroke="' +
      I +
      '" stroke-width="10" stroke-linecap="round"/><path d="M222 206 Q237 178 252 206" fill="none" stroke="' +
      I +
      '" stroke-width="10" stroke-linecap="round"/>',
    w:
      '<rect x="151" y="208" width="20" height="34" rx="10" fill="' +
      I +
      '"/><rect x="227" y="188" width="20" height="34" rx="10" fill="' +
      I +
      '"/><path d="M144 196 L172 186" stroke="' +
      I +
      '" stroke-width="7" stroke-linecap="round"/><path d="M226 166 L254 174" stroke="' +
      I +
      '" stroke-width="7" stroke-linecap="round"/>',
    s:
      '<circle cx="161" cy="219" r="15" fill="' +
      I +
      '"/><circle cx="237" cy="199" r="15" fill="' +
      I +
      '"/><circle cx="166" cy="213" r="4" fill="#1a1919"/><circle cx="242" cy="193" r="4" fill="#1a1919"/>'
  };
  $('splE').innerHTML = E[k];
}
function splash() {
  var t = new Date().toDateString();
  if (sget('lime_spl') === t) return false;
  sset('lime_spl', t);
  face();
  var q = pickQuote();
  $('splT').textContent = '“' + q[0] + '”';
  $('splA').textContent = '— ' + q[1];
  $('spl').classList.add('on');
  showQuote(q);
  setTimeout(hideSplash, 2600);
  return true;
}
function hideSplash() {
  var s = $('spl');
  if (!s.classList.contains('on')) return;
  s.classList.add('out');
  setTimeout(function () {
    s.classList.remove('on', 'out');
  }, 350);
}
