// Kudra — standards de force : situe un max parmi les déciles publiés. Tout se passe dans la page, rien n'est envoyé.
(function () {
  var root = document.querySelector('.tool.st');
  if (!root) return;
  var data = JSON.parse(document.getElementById('stData').textContent);
  var fr = root.getAttribute('data-lang') === 'fr';
  var st = { s: 'm', u: root.getAttribute('data-unit') || 'kg' };
  var $ = function (id) { return document.getElementById(id); };
  var age = $('stAge'), bw = $('stBw'), mx = $('stMax'), out = $('stOut');
  var T = fr ? {
    you: 'Ton niveau', x: '× ton poids', ref: 'Les repères pour', bwof: 'de poids de corps',
    pct: 'Centile', ratio: '× poids', w: 'Charge', ord: function (n) { return n + 'e'; },
    below: function (w) { return 'Tu es sous le 10e centile des compétiteurs de ta catégorie (' + w + '). C\u2019est normal si tu ne fais pas de compétition : cette base ne compte que des compétiteurs.'; },
    between: function (a, b) { return 'Tu te situes entre le ' + a + 'e et le ' + b + 'e centile des compétiteurs de ta catégorie : tu soulèves plus que ' + a + '\u00a0% d\u2019entre eux.'; },
    above: 'Tu dépasses le 90e centile des compétiteurs de ta catégorie.',
    next: function (w, p) { return 'Prochain repère : ' + w + ' (' + p + 'e centile).'; },
    need: 'Indique ton poids de corps pour voir les repères.', med: 'médiane des compétiteurs', scale: 'Position parmi les compétiteurs',
    check: 'Ce max paraît trop élevé pour ce poids de corps. Vérifie les deux chiffres et l\u2019unité.',
    caveat: 'Ces repères ne tiennent pas compte de ta catégorie de poids. Dans l\u2019étude, le rapport au poids de corps baisse chez les athlètes les plus lourds.'
  } : {
    you: 'Where you stand', x: '× bodyweight', ref: 'Benchmarks at', bwof: 'bodyweight',
    pct: 'Percentile', ratio: '× BW', w: 'Weight', ord: function (n) { return n + 'th'; },
    below: function (w) { return 'You\u2019re below the 10th percentile of competitors in your group (' + w + '). That\u2019s normal if you don\u2019t compete. This data only includes competitive lifters.'; },
    between: function (a, b) { return 'You\u2019re between the ' + a + 'th and ' + b + 'th percentile of competitors in your group. You out-lift ' + a + '% of them.'; },
    above: 'You\u2019re above the 90th percentile of competitors in your group.',
    next: function (w, p) { return 'Next benchmark: ' + w + ' (' + p + 'th percentile).'; },
    need: 'Enter your bodyweight to see the benchmarks.', med: 'competitor median', scale: 'Position among competitors',
    check: 'That max looks too high for this bodyweight. Check both numbers and the unit.',
    caveat: 'These benchmarks don\u2019t account for your weight class. In the study, the bodyweight ratio drops for the heaviest athletes.'
  };
  var live = document.createElement('p');
  live.className = 'st-sr'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
  root.appendChild(live);
  function num(v) { v = parseFloat(String(v).replace(',', '.')); return isFinite(v) && v > 0 ? v : 0; }
  function dec(x) { var s = x.toFixed(2); return fr ? s.replace('.', ',') : s; }
  function wt(x) { return Math.round(x) + '\u00a0' + st.u; }
  function seg(sel, attr, key) {
    var bs = root.querySelectorAll(sel + ' button');
    Array.prototype.forEach.call(bs, function (b) {
      b.classList.toggle('on', b.getAttribute(attr) === st[key]);
      b.setAttribute('aria-pressed', b.getAttribute(attr) === st[key] ? 'true' : 'false');
      b.addEventListener('click', function () {
        var v = b.getAttribute(attr);
        if (key === 'u' && v !== st.u) {
          var k = v === 'lb' ? 2.20462 : 1 / 2.20462;
          if (num(bw.value)) bw.value = Math.round(num(bw.value) * k * 10) / 10;
          if (num(mx.value)) mx.value = Math.round(num(mx.value) * k * 10) / 10;
        }
        st[key] = v;
        Array.prototype.forEach.call(bs, function (o) {
          o.classList.toggle('on', o === b);
          o.setAttribute('aria-pressed', o === b ? 'true' : 'false');
        });
        render();
      });
    });
  }
  function render() {
    Array.prototype.forEach.call(root.querySelectorAll('.t-unit'), function (e) { e.textContent = st.u; });
    var d = data[st.s][age.value], b = num(bw.value), m = num(mx.value), h = '', say = '';
    if (!b) { out.innerHTML = '<p class="t-msg">' + T.need + '</p>'; live.textContent = T.need; return; }
    if (m && m / b > 6) { out.innerHTML = '<p class="t-msg">' + T.check + '</p>'; live.textContent = T.check; return; }
    var hi = -1;
    if (m) {
      var r = m / b, i;
      for (i = 0; i < 9; i++) if (Math.round(m) >= Math.round(d[i] * b)) hi = i;
      var pos;
      if (hi < 0) pos = Math.max(1.5, 10 * r / d[0]);
      else if (hi === 8) pos = Math.min(98.5, 90 + 10 * (r - d[8]) / (d[8] * 0.15));
      else pos = 10 * (hi + 1) + 10 * (r - d[hi]) / (d[hi + 1] - d[hi]);
      var msg = hi < 0 ? T.below(wt(d[0] * b)) : hi === 8 ? T.above : T.between(10 * (hi + 1), 10 * (hi + 2));
      if (hi >= 0 && hi < 8) msg += ' ' + T.next(wt(d[hi + 1] * b), 10 * (hi + 2));
      h += '<p class="t-k">' + T.you + '</p><p class="t-big"><b>' + dec(r) + '</b><i>' + T.x + '</i></p>' +
        '<div class="st-scale" role="img" aria-label="' + T.scale + '"><div class="st-track"><span style="width:' + pos.toFixed(1) + '%"></span><i style="left:' + pos.toFixed(1) + '%"></i></div>' +
        '<div class="st-ticks"><span>10</span><span>30</span><span>50</span><span>70</span><span>90</span></div></div>' +
        '<p class="t-msg">' + msg + '</p>';
      say = dec(r) + ' ' + T.x + '. ' + msg;
    } else {
      h += '<p class="t-k">' + T.ref + ' ' + wt(b) + ' ' + T.bwof + '</p><p class="t-big"><b>' + Math.round(d[4] * b) + '</b><i>' + st.u + ' · ' + T.med + '</i></p>';
    }
    h += '<table class="t-tab"><tr><th>' + T.pct + '</th><th>' + T.ratio + '</th><th>' + T.w + '</th></tr>';
    for (var j = 8; j >= 0; j--) {
      h += '<tr' + (j === hi ? ' class="t-work"' : '') + '><td>' + T.ord(10 * (j + 1)) + '</td><td>' + dec(d[j]) + '</td><td><b>' + wt(d[j] * b) + '</b></td></tr>';
    }
    out.innerHTML = h + '</table><p class="t-note st-caveat">' + T.caveat + '</p>';
    live.textContent = say;
  }
  seg('.st-sexe', 'data-s', 's');
  seg('.st-unit', 'data-u', 'u');
  [age, bw, mx].forEach(function (e) { e.addEventListener('input', render); e.addEventListener('change', render); });
  render();
})();
