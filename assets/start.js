// Kudra — quiz « Find your starting weight » (/start/, /fr/start/). Tout est calculé dans la page : rien n'est envoyé ni enregistré.
// Logique reprise de l'app (PointsDeDepart.chargeDepart et premierEssai) : 1RM estimé (Epley) à partir d'une série connue,
// charge visée au milieu de la fourchette de reps, arrondie vers le bas. Sans série connue : calibration (« une charge que tu
// peux soulever N fois proprement »). La charge se recalcule à chaque séance, jamais série par série.
(function () {
  var q = document.getElementById("quiz"); if (!q) return;
  var fr = document.documentElement.lang === "fr";
  var T = function (en, f) { return fr ? f : en; };
  var src = (new URLSearchParams(location.search).get("src") || "direct").replace(/[^a-z0-9-]/gi, "").slice(0, 30) || "direct";
  var STORE = "https://apps.apple.com/app/apple-store/id6845976033?pt=129973341&ct=start-" + (fr ? "fr-" : "") + src + "&mt=8";
  // Interrupteur App Store : true = bouton de téléchargement, false = « Coming soon on iPhone ».
  var LIVE = q.getAttribute("data-live") !== "no";

  var EX = {
    bench:   { n: T("Bench press", "Développé couché"), k: "bar" },
    squat:   { n: T("Squat", "Squat"), k: "bar" },
    dead:    { n: T("Deadlift", "Soulevé de terre"), k: "bar" },
    row:     { n: T("Barbell row", "Rowing barre"), k: "bar" },
    ohp:     { n: T("Overhead press", "Développé militaire"), k: "bar" },
    dbpress: { n: T("Dumbbell press", "Développé haltères"), k: "db", e: [15, 6] },
    dbrow:   { n: T("Dumbbell row", "Rowing haltère"), k: "db", e: [20, 8] },
    goblet:  { n: T("Goblet squat", "Squat goblet"), k: "db1", e: [20, 8] },
    dbrdl:   { n: T("Dumbbell Romanian deadlift", "Soulevé de terre roumain haltères"), k: "db", e: [20, 8] },
    dbohp:   { n: T("Dumbbell shoulder press", "Développé épaules haltères"), k: "db", e: [10, 4] }
  };
  var LIEUX = { gym: ["bench", "squat", "dead", "dbpress", "row"], db: ["dbpress", "dbrow", "goblet", "dbrdl", "dbohp"], bar: ["bench", "squat", "dead", "row", "ohp"] };
  var U0 = fr ? "kg" : "lb", s = { u: U0 };
  var nb = function (x) { var v = String(Math.round(x * 100) / 100); return fr ? v.replace(".", ",") : v; };
  var btn = function (v, t, sub) { return '<button type="button" class="q-opt" data-v="' + v + '"><b>' + t + "</b>" + (sub ? "<span>" + sub + "</span>" : "") + "</button>"; };

  var ETAPES = [
    { k: "lieu", q: T("Where do you train?", "Où tu t'entraînes ?"),
      o: function () { return btn("gym", T("At the gym", "En salle")) + btn("db", T("At home, with dumbbells", "À la maison, avec des haltères")) + btn("bar", T("At home, with a barbell", "À la maison, avec une barre")); } },
    { k: "ex", q: T("Which exercise?", "Quel exercice ?"),
      o: function () { return LIEUX[s.lieu].map(function (k) { return btn(k, EX[k].n); }).join(""); } },
    { k: "su", q: T("Have you done it in the last few weeks?", "Tu l'as fait ces dernières semaines ?"),
      o: function () { return btn("oui", T("Yes, I remember a set", "Oui, je me souviens d'une série"), T("Weight and reps", "Charge et répétitions")) + btn("non", T("No, or not sure", "Non, ou je ne sais plus")); } }
  ];

  var fourchette = function () { return [8, 12]; };
  var barre = function () { return s.u === "lb" ? 45 : 20; };
  var pas = function (ex) { return ex.k === "bar" ? (s.u === "lb" ? 5 : 2.5) : (s.u === "lb" ? 5 : 2); };
  var unite = function (ex) { return s.u + (ex.k === "db" ? T(" each hand", " par main") : ""); };

  var barreProg = function (i) {
    var p = Math.round((i / ETAPES.length) * 100);
    return '<div class="q-bar" aria-hidden="true"><i style="width:' + p + '%"></i></div>';
  };
  var seg = function () { return '<div class="q-seg" role="group" aria-label="lb / kg"><button type="button" data-u="lb"' + (s.u === "lb" ? ' class="on"' : "") + '>lb</button><button type="button" data-u="kg"' + (s.u === "kg" ? ' class="on"' : "") + ">kg</button></div>"; };
  var stepper = function (id, val, lab) { return '<label><span>' + lab + '</span><div class="q-step"><button type="button" data-step="' + id + '" data-d="-1" aria-label="−">−</button><input id="' + id + '" type="number" inputmode="decimal" min="0" step="any" value="' + val + '"><button type="button" data-step="' + id + '" data-d="1" aria-label="+">+</button></div></label>'; };
  var retour = function () { return '<button type="button" class="q-back" data-back="1">← ' + T("Back", "Retour") + "</button>"; };

  var ecran = function (i) {
    var e = ETAPES[i];
    q.innerHTML = barreProg(i) + '<p class="q-k">' + (i + 1) + " / " + ETAPES.length + "</p><h2 class=\"q-q\">" + e.q + '</h2><div class="q-opts">' + e.o() + "</div>" + (i ? retour() : "");
    q.setAttribute("data-step", i);
    var b = q.querySelector(".q-opt"); if (b && i) b.focus({ preventScroll: true });
  };

  var saisie = function () {
    var ex = EX[s.ex], u = unite(ex);
    q.setAttribute("data-step", "saisie");
    var w0 = s.w || (ex.k === "bar" ? (s.u === "lb" ? 135 : 60) : (s.u === "lb" ? 30 : 14));
    q.innerHTML = barreProg(ETAPES.length) + '<p class="q-k">' + ex.n + '</p><h2 class="q-q">' + T("Your best recent set", "Ta meilleure série récente") + "</h2>" + seg() +
      '<div class="q-in">' + stepper("qW", nb(w0).replace(",", "."), T("Weight", "Charge") + " (" + u + ")") + stepper("qR", s.r || 8, T("Clean reps", "Reps propres")) + "</div>" +
      '<p class="q-msg" id="qMsg"></p><button type="button" class="btn btn-primary q-go" data-go="1">' + T("Show my starting weight", "Voir ma charge de départ") + "</button>" + retour();
  };

  var resultat = function () {
    var ex = EX[s.ex], f = fourchette(), mid = (f[0] + f[1]) / 2, p = pas(ex), u = unite(ex), html = "", sauts = s.u === "lb" ? "5 lb" : (ex.k === "bar" ? "2.5 kg" : "2 kg");
    if (fr) sauts = sauts.replace(".", ",");
    if (s.su === "oui") {
      var rm = s.w * (1 + s.r / 30), cible = rm / (1 + mid / 30), c = Math.floor(cible / p + 1e-9) * p;
      var mini = ex.k === "bar" ? barre() : p;
      var sous = c < mini; if (sous) c = mini;
      html = '<p class="q-k">' + T("YOUR STARTING WEIGHT", "TA CHARGE DE DÉPART") + " · " + ex.n.toUpperCase() + '</p><p class="q-big"><b>' + nb(c) + "</b><i>" + u + "</i></p>" +
        '<p class="q-sets">' + T("3 sets of " + f[0] + " to " + f[1] + " reps", "3 séries de " + f[0] + " à " + f[1] + " reps") + "</p>" +
        '<p class="q-why">' + T("From your set of " + nb(s.w) + " × " + s.r + ", rounded down: better to start a little light.", "D'après ta série de " + nb(s.w) + " × " + s.r + ", arrondi vers le bas : mieux vaut démarrer un peu léger.") +
        (sous ? " " + T(ex.k === "bar" ? "That's the empty bar: perfect to start." : "That's the lightest sensible weight to start.", ex.k === "bar" ? "C'est la barre à vide : parfait pour commencer." : "C'est la plus petite charge sensée pour commencer.") : "") + "</p>";
    } else {
      var n = Math.max(f[0], f[1] - 2), premier;
      if (ex.k === "bar") premier = T("Start with the empty bar (" + barre() + " " + s.u + ") for " + n + " reps. If it was easy, add " + (s.u === "lb" ? "10 lb" : "5 kg") + ", rest 2 minutes, and try again. Stop when the last reps slow down but stay clean: that's your starting weight.",
                                        "Commence avec la barre à vide (" + barre() + " " + s.u + ") pour " + n + " reps. Si c'était facile, ajoute " + (s.u === "lb" ? "10 lb" : "5 kg") + ", repose-toi 2 minutes et recommence. Arrête quand les dernières reps ralentissent tout en restant propres : c'est ta charge de départ.");
      else premier = T("First try: about " + ex.e[s.u === "lb" ? 0 : 1] + " " + u + " for " + n + " reps. If it was easy, go one dumbbell up, rest 2 minutes, and try again. Stop when the last reps slow down but stay clean.",
                       "Premier essai : environ " + nb(ex.e[s.u === "lb" ? 0 : 1]) + " " + u + " pour " + n + " reps. Si c'était facile, prends l'haltère au-dessus, repose-toi 2 minutes et recommence. Arrête quand les dernières reps ralentissent tout en restant propres.");
      html = '<p class="q-k">' + T("YOUR FIRST WORKOUT", "TA PREMIÈRE SÉANCE") + " · " + ex.n.toUpperCase() + '</p><p class="q-big q-mid"><b>' + T("A weight you can lift " + n + " times with clean form", "Une charge que tu peux soulever " + n + " fois proprement") + "</b></p>" +
        '<p class="q-why">' + premier + "</p>";
    }
    html += '<div class="q-rule"><p class="q-k">' + T("THEN, EVERY WORKOUT", "ENSUITE, À CHAQUE SÉANCE") + "</p><ol>" +
      "<li>" + T("Keep the same weight and add reps, up to " + f[1] + " on every set.", "Garde la même charge et ajoute des reps, jusqu'à " + f[1] + " sur chaque série.") + "</li>" +
      "<li>" + T("All sets at " + f[1] + "? Next workout, add the smallest jump (" + sauts + ") and start again from " + f[0] + ".", "Toutes les séries à " + f[1] + " ? À la séance suivante, ajoute le plus petit saut (" + sauts + ") et repars de " + f[0] + ".") + "</li>" +
      "<li>" + T("Form slips? Stay at this weight. Pain? Stop and get it checked.", "La technique se dégrade ? Garde ce poids. Une douleur ? Arrête et fais-toi examiner.") + "</li></ol>" +
      '<p class="q-note">' + T("This is called double progression. General guidance, not coaching. Form first.", "C'est la double progression. Conseils généraux, pas du coaching. La technique d'abord.") + "</p></div>" +
      '<div class="q-cta"><p><b>' + T("Kudra tells you what to lift next time, and why.", "Kudra te dit quoi soulever la prochaine fois, et pourquoi.") + "</b>" +
      T("It recalculates your weights after every workout, from your own sets. Free on iPhone and Apple Watch, no account.", "Il recalcule tes charges après chaque séance, à partir de tes propres séries. Gratuit sur iPhone et Apple Watch, sans compte.") + "</p>" +
      (LIVE ? '<a class="badge-store" href="' + STORE + '"><img src="/assets/store/app-store-' + (fr ? "fr" : "en") + '.svg" width="180" height="60" alt="' + T("Download on the App Store", "Télécharger dans l'App Store") + '"></a>'
            : '<p class="q-soon">' + T("Coming soon on iPhone", "Bientôt sur iPhone") + "</p>") + "</div>" +
      '<div class="q-end"><button type="button" class="btn btn-ghost" data-again="1">' + T("Another exercise", "Un autre exercice") + '</button><button type="button" class="q-back" data-restart="1">' + T("Start over", "Recommencer") + "</button></div>";
    q.setAttribute("data-step", "fin");
    q.innerHTML = seg() + html;
    q.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  var suite = function (i) { if (i < ETAPES.length) ecran(i); else if (s.su === "oui") saisie(); else resultat(); };

  q.addEventListener("click", function (e) {
    var o = e.target.closest(".q-opt"), st = q.getAttribute("data-step");
    var ub = e.target.closest("[data-u]");
    if (ub) {
      var nu = ub.getAttribute("data-u"); if (nu === s.u) return;
      var f = nu === "kg" ? 0.45359237 : 1 / 0.45359237, ex = EX[s.ex];
      if (st === "saisie") { var wi = document.getElementById("qW"), wv = parseFloat(String(wi.value).replace(",", ".")); s.r = Math.round(parseFloat(document.getElementById("qR").value)) || 8; s.u = nu; s.w = wv > 0 ? Math.round(wv * f / pas(ex)) * pas(ex) : 0; saisie(); }
      else { if (s.w) s.w = Math.round(s.w * f * 2) / 2; s.u = nu; resultat(); }
      return;
    }
    var sb = e.target.closest("[data-step]");
    if (sb && sb.tagName === "BUTTON") {
      var inp = document.getElementById(sb.getAttribute("data-step")), d = +sb.getAttribute("data-d"), v = parseFloat(String(inp.value).replace(",", ".")) || 0;
      var stp = inp.id === "qR" ? 1 : pas(EX[s.ex]);
      inp.value = Math.max(inp.id === "qR" ? 1 : 0, Math.round((v + d * stp) * 100) / 100); return;
    }
    if (o) { var i = +st; s[ETAPES[i].k] = o.getAttribute("data-v"); suite(i + 1); return; }
    if (e.target.closest("[data-back]")) { ecran(st === "saisie" ? ETAPES.length - 1 : Math.max(0, +st - 1)); return; }
    if (e.target.closest("[data-restart]")) { s = { u: U0 }; ecran(0); return; }
    if (e.target.closest("[data-again]")) { s.w = 0; s.r = 0; ecran(1); return; }
    if (e.target.closest("[data-go]")) {
      var w = parseFloat(String(document.getElementById("qW").value).replace(",", ".")), r = Math.round(parseFloat(document.getElementById("qR").value));
      if (!(w > 0) || !(r >= 1) || r > 12) { document.getElementById("qMsg").textContent = T("Enter a weight and between 1 and 12 reps. More than 12? Choose “No, or not sure”.", "Indique une charge et entre 1 et 12 reps. Plus de 12 ? Choisis « Non, ou je ne sais plus »."); return; }
      s.w = w; s.r = r; resultat();
    }
  });
  q.addEventListener("keydown", function (e) { if (e.key === "Enter" && q.getAttribute("data-step") === "saisie") { var g = q.querySelector("[data-go]"); if (g) g.click(); } });
  ecran(0);
})();
