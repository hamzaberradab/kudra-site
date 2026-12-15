// Kudra — outils gratuits (1RM, disques, échauffement). Tout est calculé dans la page : rien n'est envoyé.
(function () {
  var box = document.querySelector("[data-tool]"); if (!box) return;
  var fr = document.documentElement.lang === "fr";
  var $ = function (s) { return box.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(box.querySelectorAll(s)); };
  var unit = box.getAttribute("data-unit") || (fr ? "kg" : "lb");
  var BARS = { kg: [20, 15, 10], lb: [45, 35, 15] };
  var PLATES = { kg: [25, 20, 15, 10, 5, 2.5, 1.25], lb: [45, 35, 25, 10, 5, 2.5] };
  var DEF = { kg: { w: 80, t: 100 }, lb: { w: 185, t: 225 } };
  var nb = function (x) { var s = String(Math.round(x * 100) / 100); return fr ? s.replace(".", ",") : s; };
  var val = function (el) { return el ? parseFloat(String(el.value).replace(",", ".")) : NaN; };
  var pas = function () { return unit === "kg" ? 2.5 : 5; };
  var arrondi = function (x, p) { return Math.round(x / p) * p; };

  // Unité : kg ou lb
  var poseUnite = function (u, init) {
    unit = u;
    $$("[data-u]").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-u") === u); b.setAttribute("aria-pressed", String(b.getAttribute("data-u") === u)); });
    $$(".t-unit").forEach(function (e) { e.textContent = u; });
    var bar = $("#tBar");
    if (bar) bar.innerHTML = BARS[u].map(function (b) { return '<option value="' + b + '">' + nb(b) + " " + u + "</option>"; }).join("");
    var pl = $("#tPlates");
    if (pl) pl.innerHTML = PLATES[u].map(function (p) { return '<label class="t-chk"><input type="checkbox" value="' + p + '" checked><span>' + nb(p) + "</span></label>"; }).join("");
    var w = $("#tW"); if (w && !init) w.value = box.getAttribute("data-tool") === "plates" ? DEF[u].t : DEF[u].w;
  };

  // Disques par côté : la charge la plus proche sans dépasser, avec le moins de disques possible
  var charger = function (total, bar, dispo) {
    var T = Math.floor(((total - bar) / 2) * 4 + 1e-6); if (T < 0) return null;
    var p = dispo.map(function (x) { return Math.round(x * 4); }), best = [0], prev = [-1], n, i;
    for (n = 1; n <= T; n++) {
      best[n] = Infinity; prev[n] = -1;
      for (i = 0; i < p.length; i++) if (p[i] <= n && best[n - p[i]] + 1 < best[n]) { best[n] = best[n - p[i]] + 1; prev[n] = i; }
    }
    n = T; while (n > 0 && best[n] === Infinity) n--;
    var liste = [], m = n; while (m > 0) { liste.push(dispo[prev[m]]); m -= p[prev[m]]; }
    liste.sort(function (a, b) { return b - a; });
    return { liste: liste, total: bar + (n / 4) * 2 };
  };
  var dessin = function (liste) {
    var max = PLATES[unit][0];
    var d = function (x) { return '<i style="height:' + Math.round(34 + 62 * Math.sqrt(x / max)) + "px;width:" + (x >= 10 ? 13 : 9) + 'px"></i>'; };
    var g = liste.slice().reverse().map(d).join(""), dr = liste.map(d).join("");
    return '<div class="t-bar" aria-hidden="true">' + g + "<span></span>" + dr + "</div>";
  };

  var outils = {
    // 1RM estimé, formule d'Epley
    "1rm": function () {
      var w = val($("#tW")), r = Math.round(val($("#tR"))), out = $("#tOut");
      if (!(w > 0) || !(r >= 1) || r > 20) { out.innerHTML = '<p class="t-msg">' + (fr ? "Indique une charge et un nombre de reps entre 1 et 20." : "Enter a weight and a number of reps between 1 and 20.") + "</p>"; return; }
      var max = r === 1 ? w : w * (1 + r / 30), p = unit === "kg" ? 0.5 : 1;
      var rows = [100, 95, 90, 85, 80, 75, 70, 65, 60].map(function (pc) {
        var reps = pc === 100 ? 1 : Math.round(30 * (100 / pc - 1));
        return "<tr><td>" + pc + " %</td><td><b>" + nb(arrondi(max * pc / 100, p)) + "</b> " + unit + "</td><td>" + (pc === 100 ? "1" : "≈ " + reps) + "</td></tr>";
      }).join("");
      out.innerHTML = '<p class="t-k">' + (fr ? "TON 1RM ESTIMÉ" : "YOUR ESTIMATED 1RM") + '</p><p class="t-big"><b>' + nb(arrondi(max, p)) + "</b><i>" + unit + "</i></p>" +
        (r > 10 ? '<p class="t-msg">' + (fr ? "Au-delà de 10 reps, l'estimation devient moins fiable. Refais le calcul avec une série plus lourde si tu peux." : "Above 10 reps the estimate gets less reliable. Redo it with a heavier set if you can.") + "</p>" : "") +
        '<table class="t-tab"><thead><tr><th>' + (fr ? "Intensité" : "Intensity") + "</th><th>" + (fr ? "Charge" : "Weight") + "</th><th>" + (fr ? "Reps possibles" : "Reps you can expect") + "</th></tr></thead><tbody>" + rows + "</tbody></table>";
    },
    // Disques à charger
    "plates": function () {
      var t = val($("#tW")), bar = val($("#tBar")), out = $("#tOut");
      var dispo = $$("#tPlates input:checked").map(function (c) { return parseFloat(c.value); });
      if (!(t > 0)) { out.innerHTML = '<p class="t-msg">' + (fr ? "Indique la charge totale visée." : "Enter the total weight you want.") + "</p>"; return; }
      if (t < bar) { out.innerHTML = '<p class="t-msg">' + (fr ? "La charge visée est plus légère que la barre (" + nb(bar) + " " + unit + ")." : "That's lighter than the bar (" + nb(bar) + " " + unit + ").") + "</p>"; return; }
      var c = charger(t, bar, dispo), txt = c.liste.length ? c.liste.map(nb).join(" + ") : (fr ? "barre seule" : "just the bar");
      var ecart = Math.round((t - c.total) * 100) / 100;
      out.innerHTML = '<p class="t-k">' + (fr ? "PAR CÔTÉ" : "PER SIDE") + '</p><p class="t-big t-mid"><b>' + txt + "</b>" + (c.liste.length ? "<i>" + unit + "</i>" : "") + "</p>" + dessin(c.liste) +
        '<p class="t-sum">' + (fr ? "Total sur la barre : " : "Total on the bar: ") + "<b>" + nb(c.total) + " " + unit + "</b> (" + (fr ? "barre de " : "bar ") + nb(bar) + " " + unit + ")</p>" +
        (ecart > 0 ? '<p class="t-msg">' + (fr ? "Impossible d'obtenir exactement " + nb(t) + " " + unit + " avec ces disques : il manque " + nb(ecart) + " " + unit + ". C'est la charge la plus proche sans dépasser." : "You can't load exactly " + nb(t) + " " + unit + " with these plates: this is " + nb(ecart) + " " + unit + " short, the closest without going over.") + "</p>" : "");
    },
    // Séries d'échauffement
    "warmup": function () {
      var w = val($("#tW")), bar = val($("#tBar")), out = $("#tOut"), p = pas();
      if (!(w > 0)) { out.innerHTML = '<p class="t-msg">' + (fr ? "Indique ta charge de travail." : "Enter your working weight.") + "</p>"; return; }
      if (w < bar) { out.innerHTML = '<p class="t-msg">' + (fr ? "Ta charge de travail est plus légère que la barre (" + nb(bar) + " " + unit + ")." : "Your working weight is lighter than the bar (" + nb(bar) + " " + unit + ").") + "</p>"; return; }
      var plan = [[0, 10], [0.5, 5], [0.7, 3], [0.85, 2]], vu = {}, rows = "", n = 0;
      plan.forEach(function (s) {
        var c = s[0] === 0 ? bar : Math.max(bar, arrondi(w * s[0], p));
        if (c >= w || vu[c]) return; vu[c] = 1; n++;
        var ch = charger(c, bar, PLATES[unit]), d = ch.liste.length ? ch.liste.map(nb).join(" + ") : (fr ? "barre seule" : "just the bar");
        rows += "<tr><td>" + n + "</td><td><b>" + nb(c) + "</b> " + unit + "</td><td>× " + s[1] + '</td><td class="t-dim">' + d + "</td></tr>";
      });
      if (!n) { out.innerHTML = '<p class="t-msg">' + (fr ? "À cette charge, quelques reps légères suffisent : pas besoin de montée progressive." : "At this weight a few easy reps are enough: no ramp needed.") + "</p>"; return; }
      rows += '<tr class="t-work"><td>→</td><td><b>' + nb(w) + "</b> " + unit + "</td><td>" + (fr ? "ta série" : "your set") + '</td><td class="t-dim">' + (charger(w, bar, PLATES[unit]).liste.map(nb).join(" + ") || "") + "</td></tr>";
      out.innerHTML = '<p class="t-k">' + (fr ? "TON ÉCHAUFFEMENT" : "YOUR WARM-UP") + '</p><table class="t-tab"><thead><tr><th>#</th><th>' + (fr ? "Charge" : "Weight") + "</th><th>Reps</th><th>" + (fr ? "Disques par côté" : "Plates per side") + "</th></tr></thead><tbody>" + rows + "</tbody></table>" +
        '<p class="t-sum">' + (fr ? "Repos court entre les séries d'échauffement (30 à 60 s), puis 2 à 3 minutes avant ta première vraie série." : "Short rest between warm-up sets (30 to 60 s), then 2 to 3 minutes before your first real set.") + "</p>";
    }
  };
  var calc = outils[box.getAttribute("data-tool")]; if (!calc) return;
  poseUnite(unit, true);
  box.addEventListener("click", function (e) { var b = e.target.closest("[data-u]"); if (b) { poseUnite(b.getAttribute("data-u")); calc(); } });
  box.addEventListener("input", calc); box.addEventListener("change", calc);
  calc();
})();
