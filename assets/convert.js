// Kudra — convertisseur kg / lb : chiffre exact, puis charges montables sur une barre. Tout se passe dans la page.
(function () {
  var root = document.querySelector('.tool.cv');
  if (!root) return;
  var fr = root.getAttribute('data-lang') === 'fr';
  var LB = 0.45359237;
  var BAR = { kg: 20, lb: 45 }, STEP = { kg: 2.5, lb: 5 };
  var PL = { kg: [25, 20, 15, 10, 5, 2.5, 1.25], lb: [45, 35, 25, 10, 5, 2.5] };
  var inp = document.getElementById('cvIn'), out = document.getElementById('cvOut');
  var de = 'kg';
  var T = fr ? {
    exact: 'Conversion exacte', bar: function (b) { return 'Sur une barre de ' + b; }, side: 'De chaque côté', load: 'Charge', gap: 'Écart',
    below: 'Juste en dessous', above: 'Juste au-dessus', same: 'Charge montable', empty: 'barre à vide', none: 'Indique une charge à convertir.',
    light: function (b) { return 'C\u2019est moins que la barre à vide (' + b + '). Prends une barre plus légère ou des haltères.'; },
    big: 'Cette charge paraît trop élevée. Vérifie le chiffre et l\u2019unité.', hit: 'La conversion tombe juste sur une charge montable.'
  } : {
    exact: 'Exact conversion', bar: function (b) { return 'On a ' + b + ' bar'; }, side: 'Each side', load: 'Weight', gap: 'Gap',
    below: 'Just below', above: 'Just above', same: 'Loadable weight', empty: 'empty bar', none: 'Enter a weight to convert.',
    light: function (b) { return 'That\u2019s less than the empty bar (' + b + '). Use a lighter bar or dumbbells.'; },
    big: 'That weight looks too high. Check the number and the unit.', hit: 'The conversion lands exactly on a weight you can load.'
  };
  var live = document.createElement('p');
  live.className = 'st-sr'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
  root.appendChild(live);
  function num(v) { v = parseFloat(String(v).replace(',', '.')); return isFinite(v) && v > 0 ? v : 0; }
  function f(x, d) { var s = (Math.round(x * Math.pow(10, d)) / Math.pow(10, d)).toString(); return fr ? s.replace('.', ',') : s; }
  function plates(total, u) {
    var side = Math.round((total - BAR[u]) / 2 * 100) / 100, o = [];
    PL[u].forEach(function (p) { while (side >= p - 0.001) { o.push(f(p, 2)); side = Math.round((side - p) * 100) / 100; } });
    if (!o.length) return T.empty;
    var g = [], i = 0, n;
    while (i < o.length) { n = 1; while (o[i + n] === o[i]) n++; g.push(n > 2 ? n + '\u00a0×\u00a0' + o[i] : n === 2 ? o[i] + ' + ' + o[i] : o[i]); i += n; }
    return g.join(' + ');
  }
  function row(label, total, exact, u) {
    var d = Math.round((total - exact) * 10) / 10;
    return '<tr><td>' + label + '</td><td><b>' + f(total, 1) + '\u00a0' + u + '</b></td><td>' + plates(total, u) + '</td><td>' + (d > 0 ? '+' : d < 0 ? '\u2212' : '') + f(Math.abs(d), 1) + '\u00a0' + u + '</td></tr>';
  }
  function render() {
    var a = de === 'kg' ? 'lb' : 'kg';
    Array.prototype.forEach.call(root.querySelectorAll('.t-unit'), function (e) { e.textContent = de; });
    var x = num(inp.value);
    if (!x) { out.innerHTML = '<p class="t-msg">' + T.none + '</p>'; live.textContent = T.none; return; }
    if (x > (de === 'kg' ? 600 : 1300)) { out.innerHTML = '<p class="t-msg">' + T.big + '</p>'; live.textContent = T.big; return; }
    var y = de === 'kg' ? x / LB : x * LB;
    var h = '<p class="t-k">' + T.exact + '</p><p class="t-big"><b>' + f(y, 1) + '</b><i>' + a + '</i></p>';
    var bar = BAR[a] + '\u00a0' + a, yr = Math.round(y * 10) / 10, say = f(x, 2) + ' ' + de + ' = ' + f(y, 1) + ' ' + a + '.';
    if (yr < BAR[a]) {
      h += '<p class="t-msg">' + T.light(bar) + '</p>';
    } else {
      var lo = BAR[a] + Math.floor((yr - BAR[a]) / STEP[a] + 1e-9) * STEP[a], hi = lo + STEP[a];
      h += '<p class="t-k">' + T.bar(bar) + '</p><table class="t-tab"><tr><th scope="col"><span class="st-sr">Option</span></th><th scope="col">' + T.load + '</th><th scope="col">' + T.side + '</th><th scope="col">' + T.gap + '</th></tr>';
      if (Math.abs(yr - lo) < 1e-6) { h += row(T.same, lo, yr, a) + '</table><p class="t-msg">' + T.hit + '</p>'; say += ' ' + T.hit; }
      else { h += row(T.below, lo, yr, a) + row(T.above, hi, yr, a) + '</table>'; say += ' ' + T.below + (fr ? ' : ' : ': ') + f(lo, 1) + ' ' + a + '. ' + T.above + (fr ? ' : ' : ': ') + f(hi, 1) + ' ' + a + '.'; }
    }
    out.innerHTML = h;
    live.textContent = say;
  }
  var bs = root.querySelectorAll('.cv-sens button');
  Array.prototype.forEach.call(bs, function (b) {
    b.setAttribute('aria-pressed', b.getAttribute('data-d') === de ? 'true' : 'false');
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-d');
      de = v;
      Array.prototype.forEach.call(bs, function (o) { o.classList.toggle('on', o === b); o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      render();
    });
  });
  inp.addEventListener('input', render); inp.addEventListener('change', render);
  render();
})();
