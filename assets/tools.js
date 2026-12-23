// Kudra — outils gratuits. Tout est calculé dans la page : rien n'est envoyé.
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
  var tool = box.getAttribute("data-tool");
  var msg = function (t) { return '<p class="t-msg">' + t + "</p>"; };

  // Unité : kg ou lb
  var poseUnite = function (u, init) {
    unit = u;
    $$("[data-u]").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-u") === u); b.setAttribute("aria-pressed", String(b.getAttribute("data-u") === u)); });
    $$(".t-unit").forEach(function (e) { e.textContent = u; });
    var bar = $("#tBar");
    if (bar) bar.innerHTML = BARS[u].map(function (b) { return '<option value="' + b + '">' + nb(b) + " " + u + "</option>"; }).join("");
    var pl = $("#tPlates");
    if (pl) pl.innerHTML = PLATES[u].map(function (p) { return '<label class="t-chk"><input type="checkbox" value="' + p + '" checked><span>' + nb(p) + "</span></label>"; }).join("");
    var w = $("#tW");
    if (w && !init) {
      if (tool === "plates") w.value = DEF[u].t;
      else if (tool === "double") w.value = u === "kg" ? 60 : 135;
      else if (tool === "protein") w.value = u === "kg" ? 75 : 165;
      else w.value = DEF[u].w;
    }
    var std = $("#tStepStd");
    if (std) std.textContent = "+" + nb(pas()) + " " + u;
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

  var MUSCLES = fr
    ? [["chest", "Pectoraux"], ["back", "Dos"], ["shoulders", "Épaules"], ["quads", "Quadriceps"], ["hams", "Ischio-jambiers"], ["glutes", "Fessiers"], ["biceps", "Biceps"], ["triceps", "Triceps"], ["calves", "Mollets"], ["abs", "Abdos"]]
    : [["chest", "Chest"], ["back", "Back"], ["shoulders", "Shoulders"], ["quads", "Quads"], ["hams", "Hamstrings"], ["glutes", "Glutes"], ["biceps", "Biceps"], ["triceps", "Triceps"], ["calves", "Calves"], ["abs", "Abs"]];
  var PRESET = {
    ppl: { chest: 12, back: 14, shoulders: 12, quads: 12, hams: 10, glutes: 8, biceps: 10, triceps: 10, calves: 6, abs: 6 },
    ul: { chest: 10, back: 12, shoulders: 10, quads: 10, hams: 8, glutes: 8, biceps: 8, triceps: 8, calves: 6, abs: 4 }
  };
  var RANGES = { beg: [6, 10], mid: [10, 15], adv: [15, 20] };

  var rest = { total: 90, left: 90, run: false, id: null, done: false, end: 0 };
  var fmt = function (s) {
    s = Math.max(0, Math.round(s));
    var m = Math.floor(s / 60), r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + r;
  };
  var beep = function () {
    if (!$("#tBeep") || !$("#tBeep").checked) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
      var ctx = new Ctx(), o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = 880; g.gain.value = 0.12;
      o.connect(g); g.connect(ctx.destination); o.start();
      setTimeout(function () { try { o.stop(); ctx.close(); } catch (e) {} }, 420);
    } catch (e) {}
  };
  var restShow = function () {
    var out = $("#tOut"); if (!out) return;
    var k = rest.done ? (fr ? "REPOS TERMINÉ" : "TIME'S UP") : (rest.run ? (fr ? "REPOS EN COURS" : "RESTING") : (fr ? "PRÊT" : "READY"));
    out.classList.toggle("t-done", rest.done);
    out.innerHTML = '<p class="t-k">' + k + '</p><p class="t-big t-clock"><b>' + fmt(rest.left) + "</b></p>" +
      (rest.done ? msg(fr ? "C'est le moment de reprendre. Respire, puis lance ta série." : "Time to go again. Breathe, then start your set.") : msg(fr ? "Démarre le chrono après ta série. Tu peux ajouter 15 s si tu as besoin d'un peu plus." : "Start the timer after your set. Add 15 seconds if you need more."));
  };
  // Le temps restant vient de l'heure de fin (Date.now), pas d'un compteur :
  // il reste juste même si le navigateur ralentit les minuteries d'un onglet en arrière-plan.
  var restSync = function () {
    if (!rest.run) return;
    rest.left = (rest.end - Date.now()) / 1000;
    if (rest.left <= 0) {
      rest.left = 0; rest.run = false; rest.done = true;
      if (rest.id) { clearInterval(rest.id); rest.id = null; }
      beep();
    }
  };
  var restTick = function () { restSync(); restShow(); };
  var restSet = function (sec) {
    rest.total = sec; rest.left = sec; rest.done = false;
    if (rest.run) { rest.run = false; if (rest.id) { clearInterval(rest.id); rest.id = null; } }
    restShow();
  };

  var outils = {
    // 1RM estimé, formule d'Epley
    "1rm": function () {
      var w = val($("#tW")), r = Math.round(val($("#tR"))), out = $("#tOut");
      if (!(w > 0) || !(r >= 1) || r > 20) { out.innerHTML = msg(fr ? "Indique une charge et un nombre de reps entre 1 et 20." : "Enter a weight and a number of reps between 1 and 20."); return; }
      var max = r === 1 ? w : w * (1 + r / 30), p = unit === "kg" ? 0.5 : 1;
      var rows = [100, 95, 90, 85, 80, 75, 70, 65, 60].map(function (pc) {
        var reps = pc === 100 ? 1 : Math.round(30 * (100 / pc - 1));
        return "<tr><td>" + pc + (fr ? " %" : "%") + "</td><td><b>" + nb(arrondi(max * pc / 100, p)) + "</b> " + unit + "</td><td>" + (pc === 100 ? "1" : "≈ " + reps) + "</td></tr>";
      }).join("");
      out.innerHTML = '<p class="t-k">' + (fr ? "TON 1RM ESTIMÉ" : "YOUR ESTIMATED 1RM") + '</p><p class="t-big"><b>' + nb(arrondi(max, p)) + "</b><i>" + unit + "</i></p>" +
        (r > 10 ? msg(fr ? "Au-delà de 10 reps, l'estimation devient moins fiable. Refais le calcul avec une série plus lourde si tu peux." : "Above 10 reps, the estimate gets less accurate. Try again with a heavier set if you can.") : "") +
        '<table class="t-tab"><thead><tr><th>' + (fr ? "Intensité" : "Intensity") + "</th><th>" + (fr ? "Charge" : "Weight") + "</th><th>" + (fr ? "Reps possibles" : "Reps you can expect") + "</th></tr></thead><tbody>" + rows + "</tbody></table>";
    },
    // Disques à charger
    "plates": function () {
      var t = val($("#tW")), bar = val($("#tBar")), out = $("#tOut");
      var dispo = $$("#tPlates input:checked").map(function (c) { return parseFloat(c.value); });
      if (!(t > 0)) { out.innerHTML = msg(fr ? "Indique la charge totale visée." : "Enter the total weight you want."); return; }
      if (t < bar) { out.innerHTML = msg(fr ? "La charge visée est plus légère que la barre (" + nb(bar) + " " + unit + ")." : "That's lighter than the bar (" + nb(bar) + " " + unit + ")."); return; }
      var c = charger(t, bar, dispo), txt = c.liste.length ? c.liste.map(nb).join(" + ") : (fr ? "barre seule" : "just the bar");
      var ecart = Math.round((t - c.total) * 100) / 100;
      out.innerHTML = '<p class="t-k">' + (fr ? "PAR CÔTÉ" : "PER SIDE") + '</p><p class="t-big t-mid"><b>' + txt + "</b>" + (c.liste.length ? "<i>" + unit + "</i>" : "") + "</p>" + dessin(c.liste) +
        '<p class="t-sum">' + (fr ? "Total sur la barre : " : "Total on the bar: ") + "<b>" + nb(c.total) + " " + unit + "</b> (" + (fr ? "barre de " : "bar ") + nb(bar) + " " + unit + ")</p>" +
        (ecart > 0 ? msg(fr ? "Impossible d'obtenir exactement " + nb(t) + " " + unit + " avec ces disques : il manque " + nb(ecart) + " " + unit + ". C'est la charge la plus proche sans dépasser." : "You can't load exactly " + nb(t) + " " + unit + " with these plates. This is the closest you can get without going over, " + nb(ecart) + " " + unit + " short.") : "");
    },
    // Séries d'échauffement
    "warmup": function () {
      var w = val($("#tW")), bar = val($("#tBar")), out = $("#tOut"), p = pas();
      if (!(w > 0)) { out.innerHTML = msg(fr ? "Indique ta charge de travail." : "Enter your working weight."); return; }
      if (w < bar) { out.innerHTML = msg(fr ? "Ta charge de travail est plus légère que la barre (" + nb(bar) + " " + unit + ")." : "Your working weight is lighter than the bar (" + nb(bar) + " " + unit + ")."); return; }
      var plan = [[0, 10], [0.5, 5], [0.7, 3], [0.85, 2]], vu = {}, rows = "", n = 0;
      plan.forEach(function (s) {
        var c = s[0] === 0 ? bar : Math.max(bar, arrondi(w * s[0], p));
        if (c >= w || vu[c]) return; vu[c] = 1; n++;
        var ch = charger(c, bar, PLATES[unit]), d = ch.liste.length ? ch.liste.map(nb).join(" + ") : (fr ? "barre seule" : "just the bar");
        rows += "<tr><td>" + n + "</td><td><b>" + nb(c) + "</b> " + unit + "</td><td>× " + s[1] + '</td><td class="t-dim">' + d + "</td></tr>";
      });
      if (!n) { out.innerHTML = msg(fr ? "À cette charge, quelques reps légères suffisent : pas besoin de montée progressive." : "At this weight, a few easy reps are all you need. No need to ramp up."); return; }
      rows += '<tr class="t-work"><td>→</td><td><b>' + nb(w) + "</b> " + unit + "</td><td>" + (fr ? "ta série" : "your set") + '</td><td class="t-dim">' + (charger(w, bar, PLATES[unit]).liste.map(nb).join(" + ") || "") + "</td></tr>";
      out.innerHTML = '<p class="t-k">' + (fr ? "TON ÉCHAUFFEMENT" : "YOUR WARM-UP") + '</p><table class="t-tab"><thead><tr><th>#</th><th>' + (fr ? "Charge" : "Weight") + "</th><th>Reps</th><th>" + (fr ? "Disques par côté" : "Plates per side") + "</th></tr></thead><tbody>" + rows + "</tbody></table>" +
        '<p class="t-sum">' + (fr ? "Repos court entre les séries d'échauffement (30 à 60 s), puis 2 à 3 minutes avant ta première vraie série." : "Short rest between warm-up sets (30 to 60 seconds), then 2 to 3 minutes before your first real set.") + "</p>";
    },
    // Double progression
    "double": function () {
      var out = $("#tOut"), W = val($("#tW")), nSets = parseInt($("#tSets").value, 10) || 3;
      var lo = val($("#tLo")), hi = val($("#tHi")), p = unit === "kg" ? 0.5 : 1;
      $$(".t-reps input").forEach(function (inp, i) { inp.hidden = i >= nSets; inp.disabled = i >= nSets; });
      var custom = $("#tStep") && $("#tStep").value === "custom";
      var customRow = $("#tStepCustomRow"); if (customRow) customRow.hidden = !custom;
      var S = custom ? val($("#tStepCustom")) : pas();
      if (!(W > 0)) { out.innerHTML = msg(fr ? "Indique ta charge actuelle." : "Enter your current weight."); return; }
      if (!(lo >= 1) || lo !== Math.round(lo) || !(hi > lo) || hi !== Math.round(hi) || hi > 50) { out.innerHTML = msg(fr ? "Indique une fourchette valide, par exemple 8 à 12." : "Enter a valid rep range, for example 8 to 12."); return; }
      var reps = [], i, r;
      for (i = 1; i <= nSets; i++) {
        r = val($("#tR" + i));
        if (!(r >= 0) || r !== Math.round(r) || r > 50) { out.innerHTML = msg(fr ? "Indique les reps de chaque série (entre 0 et 50)." : "Enter the reps for each set (between 0 and 50)."); return; }
        reps.push(r);
      }
      if (!(S > 0)) { out.innerHTML = msg(fr ? "Indique un palier supérieur à 0." : "Enter a weight jump greater than 0."); return; }
      var m = Math.min.apply(null, reps), prevRow = $("#tPrevRow"), prev = $("#tPrev") && $("#tPrev").checked;
      if (prevRow) prevRow.hidden = !(m < lo);
      var W2 = W, cibles = reps.slice(), k, sum, why, note = "", nWeak = 0;
      var join = function (a) { return a.map(function (x) { return typeof x === "string" ? x : String(x); }).join(fr ? ", " : ", "); };
      if (m >= hi) {
        var two = m >= hi + 3;
        W2 = arrondi(W + (two ? 2 : 1) * S, p);
        cibles = reps.map(function () { return lo; });
        k = fr ? "PROCHAINE SÉANCE · ON MONTE" : "NEXT WORKOUT · GO UP";
        sum = fr ? "Vise " + lo + " reps sur chaque série." : "Aim for " + lo + " reps on every set.";
        why = two
          ? (fr ? "Toutes tes séries dépassent largement " + hi + " : la charge était trop légère. Tu peux monter de deux paliers (+" + nb(2 * S) + " " + unit + ")." : "Every set went well past " + hi + ", so the weight was too light. Go up two jumps (+" + nb(2 * S) + " " + unit + ").")
          : (fr ? "Tu as tout validé : toutes tes séries ont atteint " + hi + ". Monte de " + nb(S) + " " + unit + " et repars du bas de la fourchette." : "You did it. Every set hit " + hi + ". Add " + nb(S) + " " + unit + " and start again from the bottom of the range.");
        if (Math.abs(W2 / S - Math.round(W2 / S)) > 1e-6) note = fr ? "Arrondis à la charge que tu peux réellement mettre." : "Round to the closest weight you can load.";
      } else if (m < lo) {
        if (!prev) {
          cibles = reps.map(function (x) { return Math.max(x, lo); });
          k = fr ? "PROCHAINE SÉANCE · ON STABILISE" : "NEXT WORKOUT · STAY PUT";
          sum = fr ? "Vise au moins " + lo + " reps sur chaque série : " + join(cibles) + "." : "Aim for at least " + lo + " reps on every set: " + join(cibles) + ".";
          why = fr ? "Une séance en dessous de la fourchette, ça arrive à tout le monde. Garde la charge et reviens dans la fourchette." : "Everyone has an off day. Keep the same weight and get back into your range.";
        } else {
          var far = m <= lo - 3;
          W2 = arrondi(W * (far ? 0.9 : 0.95), p);
          if (W2 >= W) W2 = Math.max(0, arrondi(W - S, p));
          cibles = reps.map(function () { return lo; });
          k = fr ? "PROCHAINE SÉANCE · ON ALLÈGE" : "NEXT WORKOUT · GO LIGHTER";
          sum = fr ? "Vise " + lo + " reps sur chaque série." : "Aim for " + lo + " reps on every set.";
          why = fr ? "Deux séances de suite en dessous de la fourchette avec la même charge : baisse d'environ 5 % (10 % si tu en es très loin) et repars du bas de la fourchette." : "You came up short two workouts in a row at the same weight. Drop about 5% (10% if you were way off) and start back at the bottom of the range.";
          if (Math.abs(W2 / S - Math.round(W2 / S)) > 1e-6) note = fr ? "Arrondis à la charge que tu peux réellement mettre." : "Round to the closest weight you can load.";
        }
      } else {
        var weakest = Infinity;
        reps.forEach(function (x) { if (x < weakest) weakest = x; });
        for (i = reps.length - 1; i >= 0; i--) if (reps[i] === weakest) { nWeak = i; break; }
        cibles = reps.map(function (x, idx) {
          if (idx === nWeak) return Math.min(x + 1, hi);
          return x > hi ? (fr ? "au moins " + hi : "at least " + hi) : x;
        });
        k = fr ? "PROCHAINE SÉANCE · MÊME CHARGE" : "NEXT WORKOUT · SAME WEIGHT";
        sum = fr ? "Vise " + join(cibles) + "." : "Aim for " + join(cibles) + ".";
        why = fr ? "Tu es dans la fourchette. Même charge, et une rep de plus sur ta série la plus faible (série " + (nWeak + 1) + ")." : "You're in the range. Keep the same weight and go for one more rep on your weakest set (set " + (nWeak + 1) + ").";
      }
      var rows = reps.map(function (x, idx) {
        var c = cibles[idx];
        return "<tr><td>" + (idx + 1) + "</td><td>" + x + "</td><td><b>" + c + "</b></td></tr>";
      }).join("");
      out.innerHTML = '<p class="t-k">' + k + '</p><p class="t-big"><b>' + nb(W2) + "</b><i>" + unit + "</i></p>" +
        '<p class="t-sum">' + sum + "</p>" + msg(why) + (note ? msg(note) : "") +
        '<table class="t-tab"><thead><tr><th>' + (fr ? "Série" : "Set") + "</th><th>" + (fr ? "Dernière fois" : "Last time") + "</th><th>" + (fr ? "Cible" : "Target") + "</th></tr></thead><tbody>" + rows + "</tbody></table>";
    },
    // RPE / RIR et 1RM ajusté
    "rpe": function () {
      var out = $("#tOut"), W = val($("#tW")), reps = Math.round(val($("#tR"))), rpe = val($("#tRpe")), rir = val($("#tRir"));
      var src = box.getAttribute("data-src") || "rpe";
      if (src === "rir") { if (!(rir >= 0) || rir > 5) { out.innerHTML = msg(fr ? "Indique un RIR entre 0 et 5." : "Enter an RIR between 0 and 5."); return; } rpe = 10 - rir; }
      else { if (!(rpe >= 5) || rpe > 10) { out.innerHTML = msg(fr ? "Indique un RPE entre 5 et 10." : "Enter an RPE between 5 and 10."); return; } rir = 10 - rpe; }
      if ($("#tRpe") && src !== "rpe") $("#tRpe").value = String(Math.round(rpe * 2) / 2);
      if ($("#tRir") && src !== "rir") $("#tRir").value = String(Math.round(rir * 2) / 2);
      if (!(W > 0) || !(reps >= 1) || reps > 20) { out.innerHTML = msg(fr ? "Indique une charge et un nombre de reps entre 1 et 20." : "Enter a weight and a number of reps between 1 and 20."); return; }
      var eq = reps + rir, p = unit === "kg" ? 0.5 : 1;
      var max = eq <= 1 ? W : W * (1 + eq / 30);
      var feel = rir <= 0 ? (fr ? "à fond" : "all-out") : rir <= 1 ? (fr ? "dur" : "hard") : rir <= 2 ? (fr ? "correct" : "solid") : rir <= 3 ? (fr ? "facile" : "easy") : (fr ? "trop facile pour une série de travail" : "too easy for a working set");
      var cols = [10, 9, 8, 7], rlist = [1, 3, 5, 8, 10];
      var head = "<tr><th>" + (fr ? "Reps" : "Reps") + "</th>" + cols.map(function (c) { return "<th>RPE " + c + "<br>RIR " + (10 - c) + "</th>"; }).join("") + "</tr>";
      var body = rlist.map(function (rp) {
        return "<tr><td>" + rp + "</td>" + cols.map(function (c) {
          var e = rp + (10 - c), load = e <= 1 ? max : max / (1 + e / 30);
          return "<td><b>" + nb(arrondi(load, p)) + "</b></td>";
        }).join("") + "</tr>";
      }).join("");
      out.innerHTML = '<p class="t-k">' + (fr ? "CONVERSION" : "CONVERSION") + '</p><p class="t-sum"><b>RPE ' + nb(rpe) + "</b> = <b>RIR " + nb(rir) + "</b> · " + feel + "</p>" +
        '<p class="t-k" style="margin-top:16px">' + (fr ? "1RM AJUSTÉ AU RIR" : "1RM ADJUSTED FOR RIR") + '</p><p class="t-big"><b>' + nb(arrondi(max, p)) + "</b><i>" + unit + "</i></p>" +
        msg(fr ? "On compte les reps faites plus le RIR, puis on applique la formule d'Epley comme le calculateur de 1RM." : "We add your RIR to the reps you did, then run it through the Epley formula, just like our 1RM calculator.") +
        (eq > 10 ? msg(fr ? "Au-delà d'environ 10 reps équivalentes, l'estimation devient moins fiable." : "Above about 10 equivalent reps, the estimate gets less reliable.") : "") +
        '<p class="t-sum">' + (fr ? "Charges cibles (" + unit + ") selon le RPE visé :" : "Target weights (" + unit + ") for the RPE you want:") + "</p>" +
        '<table class="t-tab"><thead>' + head + "</thead><tbody>" + body + "</tbody></table>";
    },
    // Minuteur de repos
    "rest": function () { restShow(); },
    // Séries par muscle / semaine
    "sets": function () {
      var out = $("#tOut"), mode = ($("#tMode") && $("#tMode").value) || "muscle";
      var lvl = ($("#tLvl") && $("#tLvl").value) || "mid", rg = RANGES[lvl] || RANGES.mid;
      var tot = {}; MUSCLES.forEach(function (m) { tot[m[0]] = 0; });
      var muscleBox = $("#tMuscles"), exoBox = $("#tExos");
      if (muscleBox) muscleBox.hidden = mode !== "muscle";
      if (exoBox) exoBox.hidden = mode !== "exo";
      if (mode === "muscle") {
        MUSCLES.forEach(function (m) {
          var v = val($("#tM-" + m[0]));
          if (v > 0) tot[m[0]] += v;
        });
      } else {
        $$(".t-exo").forEach(function (row) {
          var s = val(row.querySelector("[data-sets]")), prim = row.querySelector("[data-prim]"), sec = row.querySelector("[data-sec]");
          if (!(s > 0) || !prim) return;
          if (tot[prim.value] != null) tot[prim.value] += s;
          if (sec && sec.value && tot[sec.value] != null) tot[sec.value] += s * 0.5;
        });
      }
      var any = MUSCLES.some(function (m) { return tot[m[0]] > 0; });
      if (!any) { out.innerHTML = msg(fr ? "Indique tes séries de la semaine, ou choisis un exemple." : "Enter your weekly sets, or pick a preset."); return; }
      var rows = MUSCLES.map(function (m) {
        var n = Math.round(tot[m[0]] * 10) / 10, st, lab;
        if (n === 0) { st = "t-dim"; lab = fr ? "—" : "n/a"; }
        else if (n < rg[0]) { st = ""; lab = fr ? "sous la fourchette" : "below the range"; }
        else if (n > rg[1]) { st = ""; lab = fr ? "au-dessus de la fourchette" : "above the range"; }
        else { st = "t-work"; lab = fr ? "dans la fourchette" : "in the range"; }
        return '<tr class="' + st + '"><td>' + m[1] + "</td><td><b>" + nb(n) + "</b></td><td>" + rg[0] + "–" + rg[1] + '</td><td class="t-dim">' + lab + "</td></tr>";
      }).join("");
      out.innerHTML = '<p class="t-k">' + (fr ? "SÉRIES PAR MUSCLE" : "SETS PER MUSCLE") + "</p>" +
        '<p class="t-sum">' + (fr ? "Fourchette visée : " : "Target range: ") + "<b>" + rg[0] + "–" + rg[1] + "</b> " + (fr ? "séries par muscle et par semaine." : "sets per muscle per week.") + "</p>" +
        '<table class="t-tab"><thead><tr><th>' + (fr ? "Muscle" : "Muscle") + "</th><th>" + (fr ? "Séries" : "Sets") + "</th><th>" + (fr ? "Repère" : "Guide") + "</th><th></th></tr></thead><tbody>" + rows + "</tbody></table>" +
        msg(fr ? "Seules les séries difficiles comptent. Un polyarticulaire compte 1 série pour le muscle principal et ½ pour un secondaire." : "Only hard sets count. A compound lift counts as 1 set for the main muscle and ½ for a secondary one.");
    },
    // Protéines
    "protein": function () {
      var out = $("#tOut"), W = val($("#tW")), goal = ($("#tGoal") && $("#tGoal").value) || "gain", act = ($("#tAct") && $("#tAct").value) || "mod";
      var meals = parseInt(($("#tMeals") && $("#tMeals").value) || "4", 10);
      if (!(W > 0)) { out.innerHTML = msg(fr ? "Indique ton poids." : "Enter your body weight."); return; }
      var kg = unit === "kg" ? W : W * 0.45359237;
      if (kg < 30 || kg > 250) { out.innerHTML = msg(fr ? "Indique un poids plausible, entre 30 et 250 kg (ou l'équivalent en lb)." : "Enter a weight between 66 and 551 lb (30 to 250 kg)."); return; }
      var lo, hi, mid;
      if (goal === "cut") { lo = 2.0; hi = 2.4; mid = 2.2; }
      else if (goal === "keep") { lo = 1.4; hi = 1.8; mid = 1.6; }
      else { lo = 1.6; hi = 2.2; mid = 1.8; }
      if (act === "low") { lo -= 0.1; hi -= 0.1; mid -= 0.1; }
      if (act === "high") { lo += 0.1; hi += 0.1; mid += 0.1; }
      lo = Math.max(1.2, lo); hi = Math.min(2.6, hi);
      var gLo = Math.round(kg * lo), gHi = Math.round(kg * hi), gMid = Math.round(kg * mid);
      var perLo = Math.round(gLo / meals), perHi = Math.round(gHi / meals);
      out.innerHTML = '<p class="t-k">' + (fr ? "PROTÉINES PAR JOUR" : "PROTEIN PER DAY") + '</p><p class="t-big t-mid"><b>' + gLo + "–" + gHi + "</b><i>g</i></p>" +
        '<p class="t-sum">' + (fr ? "Repère central : " : "Target: ") + "<b>" + gMid + " g</b> (" + (unit === "lb" ? nb(Math.round(mid * 0.45359237 * 100) / 100) + (fr ? " g/lb, " : " g per lb, ") : "") + nb(mid) + " g/kg). " +
        (fr ? "Par repas, sur " + meals + " repas : " : "Per meal, over " + meals + " meals: ") + "<b>" + perLo + "–" + perHi + " g</b>.</p>" +
        msg(fr ? "La recherche situe le plateau des bénéfices autour de 1,6 g/kg. En sèche, on vise un peu plus haut (environ 2,2 g/kg), comme dans Kudra." : (unit === "lb" ? "Research shows the benefits level off around 0.7 g per pound of body weight (1.6 g/kg). If you're cutting, go a little higher, about 1 g per pound (2.2 g/kg), like Kudra does." : "Research shows the benefits level off around 1.6 g/kg. If you're cutting, go a little higher (about 2.2 g/kg), like Kudra does.")) +
        msg(fr ? "Repères pour un adulte en bonne santé. En cas de surpoids important, base-toi plutôt sur ton poids cible." : "These are guidelines for healthy adults. If you have a lot of weight to lose, use your goal weight instead.");
    }
  };

  var calc = outils[tool]; if (!calc) return;
  poseUnite(unit, true);

  if (tool === "rpe") {
    box.setAttribute("data-src", "rpe");
    if ($("#tRpe")) $("#tRpe").addEventListener("input", function () { box.setAttribute("data-src", "rpe"); });
    if ($("#tRir")) $("#tRir").addEventListener("input", function () { box.setAttribute("data-src", "rir"); });
  }
  if (tool === "sets") {
    var applyPreset = function (name) {
      var p = PRESET[name]; if (!p) return;
      if ($("#tMode")) $("#tMode").value = "muscle";
      MUSCLES.forEach(function (m) { var el = $("#tM-" + m[0]); if (el) el.value = p[m[0]]; });
      calc();
    };
    $$("[data-preset]").forEach(function (b) { b.addEventListener("click", function () { applyPreset(b.getAttribute("data-preset")); }); });
  }
  if (tool === "rest") {
    restSet(90);
    $$("[data-sec]").forEach(function (b) {
      b.addEventListener("click", function () {
        var custom = $("#tCustomRow");
        $$("[data-sec]").forEach(function (x) { x.classList.toggle("on", x === b); });
        if (b.getAttribute("data-sec") === "custom") { if (custom) custom.hidden = false; var c = val($("#tCustom")); restSet(c > 0 ? Math.min(600, Math.round(c)) : 90); }
        else { if (custom) custom.hidden = true; restSet(parseInt(b.getAttribute("data-sec"), 10)); }
      });
    });
    var startBtn = $("#tStart"), pauseBtn = $("#tPause"), plusBtn = $("#tPlus"), resetBtn = $("#tReset");
    if (startBtn) startBtn.addEventListener("click", function () {
      if (rest.done || rest.left <= 0) rest.left = rest.total;
      rest.done = false; rest.run = true;
      rest.end = Date.now() + rest.left * 1000;
      if (rest.id) clearInterval(rest.id);
      rest.id = setInterval(restTick, 250);
      restShow();
    });
    if (pauseBtn) pauseBtn.addEventListener("click", function () {
      restSync();
      rest.run = false; if (rest.id) { clearInterval(rest.id); rest.id = null; } restShow();
    });
    if (plusBtn) plusBtn.addEventListener("click", function () {
      restSync();
      rest.left += 15; rest.done = false;
      if (rest.run) rest.end += 15000;
      restShow();
    });
    // Au retour sur l'onglet, on recale tout de suite l'affichage sur l'heure.
    document.addEventListener("visibilitychange", function () { if (!document.hidden && rest.run) restTick(); });
    if (resetBtn) resetBtn.addEventListener("click", function () { restSet(rest.total); });
    if ($("#tCustom")) $("#tCustom").addEventListener("input", function () {
      var c = val($("#tCustom")); if (c > 0) restSet(Math.min(600, Math.round(c)));
    });
  }

  box.addEventListener("click", function (e) { var b = e.target.closest("[data-u]"); if (b) { poseUnite(b.getAttribute("data-u")); calc(); } });
  box.addEventListener("input", calc); box.addEventListener("change", calc);
  calc();
})();
