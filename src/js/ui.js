/* ===== Won input formatting, confirm dialog, line icons, goal tabs ===== */
/* 원 단위 입력: 쉼표 자동 */
function wv(v) {
  return Math.round(parseFloat(String(v || '').replace(/[^\d.]/g, '')) || 0);
}
function fw(n) {
  return n ? Math.round(n).toLocaleString('en-US') : '';
}
document.addEventListener('input', function (e) {
  var t = e.target;
  if (!t.hasAttribute || !t.hasAttribute('data-w')) return;
  var n = wv(t.value);
  t.value = n ? n.toLocaleString('en-US') : '';
});
['gA', 'gM', 'ygA', 'b_inc', 'b_save', 'b_inv', 'b_emg', 'b_div'].forEach(function (id) {
  var e = $(id);
  if (e) e.setAttribute('data-w', '');
});

/* 앱 스타일 확인창 */
function ask(o, cb) {
  $('qT').textContent = o.t;
  $('qS').textContent = o.s || '';
  $('qS').style.display = o.s ? '' : 'none';
  var i = $('qI');
  i.style.display = o.inp ? '' : 'none';
  i.value = '';
  var k = $('qOk');
  k.textContent = o.ok || '확인';
  k.className = 'cta' + (o.danger ? ' dgr' : '');
  function go() {
    var v = i.value.trim();
    if (o.inp && !v) {
      i.focus();
      return;
    }
    $('mdq').classList.remove('on');
    cb(v);
  }
  k.onclick = go;
  i.onkeydown = function (e) {
    if (e.key === 'Enter') go();
  };
  $('mdq').classList.add('on');
  if (o.inp)
    setTimeout(function () {
      i.focus();
    }, 250);
}
/* 선 아이콘 */
var ICP = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  tv: '<rect x="3" y="5" width="18" height="13" rx="2.5"/><path d="M10.5 9.2l4 2.3-4 2.3zM8 21h8"/>',
  cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.2 9 2.2 12 0v-5"/>',
  cut: '<circle cx="6" cy="6" r="2.6"/><circle cx="6" cy="18" r="2.6"/><path d="M8.2 7.6 20 19M8.2 16.4 20 5"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18h2"/>',
  bowl: '<path d="M3 12h18a9 8 0 0 1-18 0z"/><path d="M9 8c0-1.6 1.6-1.6 1.6-3.2M14 8c0-1.6 1.6-1.6 1.6-3.2"/>',
  train:
    '<rect x="5" y="3" width="14" height="14" rx="3.5"/><path d="M5 10h14M8.5 21l2-4M15.5 21l-2-4M9 13.5h.01M15 13.5h.01"/>',
  bag: '<path d="M5 8h14l-1.2 12.5H6.2z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/>',
  heart:
    '<path d="M12 20s-8-4.8-8-10.5A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.5C20 15.2 12 20 12 20z"/>',
  gift: '<rect x="3" y="8" width="18" height="4.5" rx="1"/><path d="M5 12.5V21h14v-8.5M12 8v13M12 8C10 4 6.5 4.5 7 7c.2 1 2 1 5 1zM12 8c2-4 5.5-3.5 5-1-.2 1-2 1-5 1z"/>',
  box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M16 15h2"/>',
  bank: '<path d="M3 9.5 12 4l9 5.5z"/><path d="M5.5 10v8M10 10v8M14 10v8M18.5 10v8M3 20.5h18"/>',
  trophy:
    '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5.5a2.5 2.5 0 0 0 2.5 4M16 6h2.5a2.5 2.5 0 0 1-2.5 4M12 13v4M8 20.5h8"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  edit: '<path d="M11 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-6"/><path d="M18 3l3 3-8 8h-3v-3z"/>',
  ok: '<circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.7 2.7L16 9.5"/>',
  no: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>'
};
function IC(k, z, cl) {
  return (
    '<svg class="' +
    (cl || 'ii') +
    '" width="' +
    z +
    '" height="' +
    z +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    ICP[k] +
    '</svg>'
  );
}
/* 목표 카드 탭 */
var GT = sget('lime_gt') || 'g';
function gtabs() {
  var y = $('ygW'),
    g = $('goalW'),
    on = y.dataset.on === '1';
  $('gtabw').style.display = on ? '' : 'none';
  g.classList.toggle('gtd', on);
  y.classList.toggle('gtd', on);
  if (!on) {
    g.style.display = '';
    y.style.display = 'none';
    return;
  }
  var t = GT === 'y' ? 'y' : 'g';
  g.style.display = t === 'g' ? '' : 'none';
  y.style.display = t === 'y' ? '' : 'none';
  [].forEach.call($('gtab').children, function (b) {
    b.classList.toggle('on', b.dataset.v === t);
  });
}
$('gtab').onclick = function (e) {
  var b = e.target.closest('button');
  if (!b) return;
  GT = b.dataset.v;
  sset('lime_gt', GT);
  gtabs();
  var el = $(GT === 'y' ? 'ygW' : 'goalW');
  el.classList.remove('fdin');
  void el.offsetWidth;
  el.classList.add('fdin');
};

ICP.med = '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/>';
ICP.cart =
  '<circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M3 4h2l2.4 11h11L21 8H6.3"/>';
ICP.receipt = '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>';
if (typeof applyShare === 'function') applyShare();
