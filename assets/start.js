// Kudra — questionnaire « Your plan in 1 minute » (/start/, /fr/start/). Tout est calculé dans la page : rien n'est envoyé ni enregistré.
// Le plan suit les règles du générateur de l'app (GenerateurPlan.swift), sans IA :
//  - répartition selon les jours (2-3 : corps entier ; 4 : haut/bas ; 5 : poussée, tirage, jambes + haut/bas) ;
//  - la séance tient dans la durée choisie (GenerateurPlan.ajuster, app 2.0) ;
//  - séries, reps et repos selon l'objectif et le niveau (prescription) ;
//  - exercices calculés par plan_quiz.py à partir de la base de l'app (start-plan.js).
// Charges de départ (facultatif) : PointsDeDepart.chargeDepart (1RM Epley, milieu de la fourchette, arrondi vers le bas).
// Sans charge connue : premierEssai (« une charge que tu peux soulever (max − 2) fois proprement »).
(function () {
  var q = document.getElementById("quiz"), D = window.KUDRA_PLANS; if (!q || !D) return;
  var fr = document.documentElement.lang === "fr";
  var T = function (en, f) { return fr ? f : en; };
  var src = (new URLSearchParams(location.search).get("src") || "direct").replace(/[^a-z0-9-]/gi, "").slice(0, 30) || "direct";
  var STORE = "https://apps.apple.com/app/apple-store/id6845976033?pt=129973341&ct=start-" + (fr ? "fr-" : "") + src + "&mt=8";
  var LIVE = q.getAttribute("data-live") !== "no";
  var U0 = fr ? "kg" : "lb", s = { u: U0, w: {} };
  var nb = function (x) { var v = String(Math.round(x * 100) / 100); return fr ? v.replace(".", ",") : v; };
  // Typographie française : espace insécable avant : ; ? ! » et après «.
  var typo = function (h) { return fr ? h.replace(/ ([:;?!»])/g, "&nbsp;$1").replace(/« /g, "«&nbsp;") : h; };
  var esc = function (t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;"); };

  // Libellés repris de l'app (Extra.xcstrings, Parcours.xcstrings).
  var BUT = { muscle: [T("Build muscle", "Prendre du muscle"), T("More muscle size", "Plus de volume musculaire")],
              force: [T("Get stronger", "Devenir plus fort"), T("Lift heavier", "Soulever plus lourd")],
              forme: [T("Stay fit", "Rester en forme"), T("Stay strong and fit", "Rester solide et en forme")] };
  var NIV = { debutant: [T("Less than a year", "Moins d'un an"), T("Beginner", "Débutant")],
              intermediaire: [T("1 to 3 years", "1 à 3 ans"), T("Intermediate", "Intermédiaire")],
              avance: [T("More than 3 years", "Plus de 3 ans"), T("Advanced", "Avancé")] };
  var LIEU = { gym: [T("At the gym", "En salle de sport"), T("Barbells, machines, cables", "Barres, machines, poulies")],
               db: [T("At home, with dumbbells", "À la maison, avec des haltères"), T("Dumbbells and a bench", "Haltères et un banc")],
               bar: [T("At home, with a barbell", "À la maison, avec une barre"), T("Barbell, rack, bench, dumbbells", "Barre, rack, banc, haltères")] };
  var SPLIT = { 2: "full", 3: "full", 4: "haut_bas", 5: "ppl_hb" };
  var SPLIT_NOM = { full: T("Full body", "Corps entier"), haut_bas: T("Upper / Lower", "Haut / Bas"), ppl_hb: T("Push / Pull / Legs + Upper / Lower", "Poussée / Tirage / Jambes + Haut / Bas") };
  var SPLIT_SUB = { 2: T("Full body A / B", "Corps entier A / B"), 3: T("Full body A / B / C", "Corps entier A / B / C"), 4: T("Upper / Lower, twice", "Haut / Bas, deux fois"), 5: T("Push, pull, legs, upper, lower", "Poussée, tirage, jambes, haut, bas") };
  var SEANCE = { full_a: T("Full body A", "Corps entier A"), full_b: T("Full body B", "Corps entier B"), full_c: T("Full body C", "Corps entier C"),
                 haut_a: T("Upper body A", "Haut du corps A"), bas_a: T("Lower body A", "Bas du corps A"), haut_b: T("Upper body B", "Haut du corps B"), bas_b: T("Lower body B", "Bas du corps B"),
                 push: T("Push A", "Poussée A"), pull: T("Pull A", "Tirage A"), legs: T("Legs A", "Jambes A") };
  var COURT = { full_a: T("Full<br>A", "Corps<br>A"), full_b: T("Full<br>B", "Corps<br>B"), full_c: T("Full<br>C", "Corps<br>C"),
                haut_a: T("Upper<br>A", "Haut<br>A"), bas_a: T("Lower<br>A", "Bas<br>A"), haut_b: T("Upper<br>B", "Haut<br>B"), bas_b: T("Lower<br>B", "Bas<br>B"),
                push: T("Push", "Pous&shy;sée"), pull: T("Pull", "Tirage"), legs: T("Legs", "Jambes") };
  // Jours proposés (modifiables dans l'app). 0 = lundi.
  var JOURS = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4] };
  var JNOM = fr ? ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"] : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  var PRINCIPAL = { squat: 1, charniere: 1, pousseeH: 1, tirageH: 1, pousseeV: 1, tirageV: 1, unilateral: 1 };

  // GenerateurPlan.prescription
  var presc = function (m, but, niv) {
    var deb = niv === "debutant", pr = !!PRINCIPAL[m], p;
    if (but === "force") p = pr ? (deb ? [3, 6, 8, 150] : [4, 4, 6, 180]) : [3, 8, 10, 90];
    else if (but === "muscle") p = pr ? [niv === "avance" ? 4 : 3, 6, 10, 120] : [3, 10, 15, 75];
    else p = pr ? [deb ? 2 : 3, 10, 12, 90] : [2, 12, 15, 60];
    if (m === "abdos") { p[1] = 12; p[2] = 20; }
    if (deb) p[0] = Math.min(p[0], 3);
    return { series: p[0], min: p[1], max: p[2], repos: p[3] };
  };
  var nomEx = function (id) { return D.noms[id][fr ? 0 : 1]; };
  var matEx = function (id) { return D.noms[id][2]; };
  var charge = function (id) { return ["barre", "barre_ez", "haltere", "machine", "poulie", "kettlebell"].indexOf(matEx(id)) >= 0; };
  var pas = function (id) { var m = matEx(id); return s.u === "lb" ? 5 : (m === "haltere" ? 2 : (m === "kettlebell" ? 4 : 2.5)); };
  var mini = function (id) { var m = matEx(id); return m === "barre" ? (s.u === "lb" ? 45 : 20) : pas(id); };
  var unite = function (id) { return s.u + (matEx(id) === "haltere" ? T(" per dumbbell", " par haltère") : ""); };
  var repos = function (sec) { var m = Math.floor(sec / 60), r = sec % 60; return m + ":" + (r < 10 ? "0" : "") + r; };

  // MonPlan.dureeSec : 5 min d'échauffement + par exercice (séries × 45 s + repos entre séries + 60 s).
  var dureeSec = function (ls) { return ls.reduce(function (t, l) { var k = Math.max(l.series, 1); return t + k * 45 + (k - 1) * l.repos + 60; }, 300); };
  // GenerateurPlan.ajuster (2.0) : la durée choisie tient, arrondi d'affichage compris (« ~45 min » jusqu'à 47 min 29).
  var ajuster = function (ls, dureeMin) {
    var budget = Number(dureeMin) * 60 + 149, k = Math.min(3, ls.length);
    while (k < ls.length && dureeSec(ls.slice(0, k + 1)) <= budget) k++;
    var l = ls.slice(0, k).map(function (x) { var c = {}; for (var a in x) c[a] = x[a]; return c; });
    [[false, 2], [true, 3]].forEach(function (pp) {
      var change = true;
      while (dureeSec(l) > budget && change) {
        change = false;
        for (var i = l.length - 1; i >= 0; i--) {
          if (!!PRINCIPAL[l[i].m] === pp[0] && l[i].series > pp[1]) { l[i].series--; change = true; if (dureeSec(l) <= budget) break; }
        }
      }
    });
    if (dureeSec(l) > budget && ls.length >= 2 && dureeSec(ls.slice(0, 2)) <= budget) return ls.slice(0, 2);
    return l;
  };
  var plan = function () {
    var brut = D.plans[s.niv + "|" + s.lieu + "|" + s.jours];
    return brut.map(function (se) {
      // Comme GenerateurPlan.generer (2.0) : tous les mouvements du modèle ; un mouvement impossible avec le matériel
      // est noté comme retiré (élément manquant) ; puis la séance est ajustée à la durée.
      var lignes = [], retires = [];
      se[1].forEach(function (l) {
        if (!l[1]) { retires.push(l[2]); return; }
        var p = presc(l[0], s.but, s.niv); p.m = l[0]; p.id = l[1]; lignes.push(p);
      });
      return { cle: se[0], lignes: ajuster(lignes, s.duree), retires: retires };
    });
  };
  // GenerateurPlan.nombreExercices (2.0) : estimation sur « corps entier A », selon l'objectif et le niveau choisis.
  var nbExos = function (dureeMin) {
    var ls = ["squat", "pousseeH", "tirageV", "charniere", "lateral", "biceps", "abdos"].map(function (m) { var p = presc(m, s.but || "muscle", s.niv || "intermediaire"); p.m = m; return p; });
    return ajuster(ls, dureeMin);
  };
  var tuile = function (m) {
    var l = nbExos(m), e = Math.round(dureeSec(l) / 60);
    return l.length + " " + T("exercises", "exercices") + (e <= m - 5 ? " · ~" + e + " min" : "");
  };
  // Mouvements de base de la 1re séance dont on peut demander une charge (3 au plus).
  var bases = function () { return plan()[0].lignes.filter(function (l) { return PRINCIPAL[l.m] && charge(l.id); }).slice(0, 3); };

  var btn = function (v, t, sub, extra) { return '<button type="button" class="q-opt' + (extra || "") + '" data-v="' + v + '"><b>' + t + "</b>" + (sub ? "<span>" + sub + "</span>" : "") + "</button>"; };
  var ETAPES = [
    { k: "but", q: T("What's your main goal?", "Quel est ton objectif principal ?"),
      o: function () { return ["muscle", "force", "forme"].map(function (k) { return btn(k, BUT[k][0], BUT[k][1]); }).join(""); } },
    { k: "niv", q: T("How long have you been lifting?", "Tu fais de la muscu depuis combien de temps ?"), sub: T("Regularly, not counting long breaks.", "Régulièrement, sans compter les longues pauses."),
      o: function () { return ["debutant", "intermediaire", "avance"].map(function (k) { return btn(k, NIV[k][0], NIV[k][1]); }).join(""); } },
    { k: "lieu", q: T("Where do you train?", "Où tu t'entraînes ?"),
      o: function () { return ["gym", "db", "bar"].map(function (k) { return btn(k, LIEU[k][0], LIEU[k][1]); }).join(""); } },
    { k: "jours", q: T("How many days a week?", "Combien de jours par semaine ?"), g: 1,
      o: function () { return [2, 3, 4, 5].map(function (j) { return btn(j, j + " " + T("days", "jours"), SPLIT_SUB[j], " q-tile"); }).join(""); } },
    { k: "duree", q: T("How long per workout?", "Combien de temps par séance ?"), sub: T("Warm-up included.", "Échauffement compris."), g: 1,
      o: function () { return [30, 45, 60, 75].map(function (m) { return btn(m, m + " min", tuile(m), " q-tile"); }).join(""); } }
  ];
  var TOTAL = ETAPES.length + 1;

  var barreProg = function (i) { return '<div class="q-bar" aria-hidden="true"><i style="width:' + Math.round((i / TOTAL) * 100) + '%"></i></div>'; };
  var seg = function () { return '<div class="q-seg" role="group" aria-label="lb / kg"><button type="button" data-u="lb"' + (s.u === "lb" ? ' class="on"' : "") + '>lb</button><button type="button" data-u="kg"' + (s.u === "kg" ? ' class="on"' : "") + ">kg</button></div>"; };
  var retour = function () { return '<button type="button" class="q-back" data-back="1">← ' + T("Back", "Retour") + "</button>"; };
  var focus = function () { var b = q.querySelector(".q-opt, .q-go"); if (b) b.focus({ preventScroll: true }); };

  var tete = document.querySelector(".q-head");
  var ecran = function (i) {
    if (tete) tete.hidden = false;
    var e = ETAPES[i];
    q.innerHTML = typo(barreProg(i) + '<p class="q-k">' + T("Question", "Question") + " " + (i + 1) + " / " + TOTAL + '</p><h2 class="q-q">' + e.q + "</h2>" +
      (e.sub ? '<p class="q-sub">' + e.sub + "</p>" : "") + '<div class="q-opts' + (e.g ? " q-grid" : "") + '">' + e.o() + "</div>" + (i ? retour() : ""));
    q.setAttribute("data-step", i);
    var sel = s[e.k] != null ? q.querySelector('.q-opt[data-v="' + s[e.k] + '"]') : null; if (sel) sel.classList.add("on");
    if (i) focus();
  };

  // Étape 6, facultative : une série récente sur 1 à 3 mouvements de base.
  var saisie = function () {
    q.setAttribute("data-step", "saisie");
    var b = bases();
    if (!b.length) { resultat(); return; }
    var lignes = b.map(function (l) {
      var v = s.w[l.id] || {};
      return '<div class="q-lift"><p class="q-lift-n">' + esc(nomEx(l.id)) + "<span>" + unite(l.id) + "</span></p>" +
        '<div class="q-lift-in"><input type="number" inputmode="decimal" min="0" step="any" data-w="' + l.id + '" placeholder="' + T("Weight", "Charge") + '" value="' + (v.w ? nb(v.w).replace(",", ".") : "") + '" aria-label="' + T("Weight", "Charge") + " " + esc(nomEx(l.id)) + '">' +
        '<span class="q-x">×</span><input type="number" inputmode="numeric" min="1" max="12" step="1" data-r="' + l.id + '" placeholder="' + T("Reps", "Reps") + '" value="' + (v.r || "") + '" aria-label="' + T("Reps", "Reps") + " " + esc(nomEx(l.id)) + '"></div></div>';
    }).join("");
    q.innerHTML = typo(barreProg(ETAPES.length) + '<p class="q-k">' + T("Question", "Question") + " " + TOTAL + " / " + TOTAL + " · " + T("optional", "facultatif") + "</p>" +
      '<h2 class="q-q">' + T("Know one of your weights?", "Tu connais une de tes charges ?") + "</h2>" +
      '<p class="q-sub">' + T("A recent set with clean reps, on any of these. Kudra turns it into a starting weight. Leave blank if you don't know.", "Une série récente, en reps propres, sur un de ces mouvements. Kudra en tire une charge de départ. Laisse vide si tu ne sais pas.") + "</p>" +
      seg() + '<div class="q-lifts">' + lignes + "</div>" + '<p class="q-msg" id="qMsg"></p>' +
      '<button type="button" class="btn btn-primary q-go" data-go="1">' + T("Show my plan", "Voir mon plan") + "</button>" +
      '<div class="q-skip">' + retour() + '<button type="button" class="q-back" data-skip="1">' + T("Skip this step", "Passer cette étape") + " →</button></div>");
    q.querySelector(".q-go").focus({ preventScroll: true });
  };

  var lireSaisie = function () {
    var w = {}, ok = true;
    q.querySelectorAll("[data-w]").forEach(function (i) {
      var id = i.getAttribute("data-w"), r = q.querySelector('[data-r="' + id + '"]');
      var wv = parseFloat(String(i.value).replace(",", ".")), rv = Math.round(parseFloat(r.value));
      if (!i.value && !r.value) return;
      if (!(wv > 0) || !(rv >= 1) || rv > 12) { ok = false; return; }
      w[id] = { w: wv, r: rv };
    });
    return ok ? w : null;
  };

  // PointsDeDepart.chargeDepart : 1RM (Epley), charge visée au milieu de la fourchette, arrondie vers le bas.
  var depart = function (l) {
    var v = s.w[l.id]; if (!v) return null;
    var mid = (l.min + l.max) / 2, rm = v.w * (1 + v.r / 30), c = Math.floor(rm / (1 + mid / 30) / pas(l.id) + 1e-9) * pas(l.id);
    return Math.max(c, mini(l.id));
  };

  var pourquoi = function (p) {
    var j = +s.jours, sp = SPLIT[j], out = [];
    var pl = plan(), ns = pl.map(function (se) { return se.lignes.length; }), a = Math.min.apply(null, ns), z = Math.max.apply(null, ns), nn = a === z ? String(a) : a + T(" to ", " à ") + z;
    if (sp === "full" && a <= 2) out.push(T("You train " + j + " days. In " + s.duree + " min with these sets you get " + nn + " big lifts per workout: not the whole body every time. With more time, every workout covers the whole body.", "Tu as " + j + " jours. En " + s.duree + " min avec ces séries, tu fais " + nn + " gros mouvements par séance : pas tout le corps à chaque fois. Avec plus de temps, chaque séance travaille tout le corps."));
    else if (sp === "full") out.push(T("You train " + j + " days: full body every workout, so each muscle gets " + j + " sessions a week.", "Tu as " + j + " jours : corps entier à chaque séance, chaque muscle travaillé " + j + " fois par semaine."));
    if (sp === "haut_bas") out.push(T("You train 4 days: upper and lower body alternate, every muscle twice a week.", "Tu as 4 jours : haut et bas du corps en alternance, chaque muscle 2 fois par semaine."));
    if (sp === "ppl_hb") out.push(T("You train 5 days: push, pull, legs, then upper and lower body.", "Tu as 5 jours : poussée, tirage, jambes, puis haut et bas du corps."));
    var pp = presc("squat", s.but, s.niv), pa = presc("lateral", s.but, s.niv);
    out.push(T("Your goal is “" + BUT[s.but][0] + "”: " + pp.min + " to " + pp.max + " reps on the big lifts, " + pa.min + " to " + pa.max + " on the rest.",
               "Ton objectif est « " + BUT[s.but][0] + " » : " + pp.min + " à " + pp.max + " reps sur les gros mouvements, " + pa.min + " à " + pa.max + " sur le reste."));
    var est = Math.round(Math.max.apply(null, pl.map(function (se) { return dureeSec(se.lignes); })) / 60);
    if (est <= +s.duree - 5) out.push(T("You have " + s.duree + " min: your workout takes about " + est + ", with " + nn + " exercises, warm-up and rest included.", "Tu as " + s.duree + " min : ta séance en prend environ " + est + ", avec " + nn + " exercices, échauffement et repos compris."));
    else out.push(T("You have " + s.duree + " min: " + nn + " exercises per workout, warm-up and rest included.", "Tu as " + s.duree + " min : " + nn + " exercices par séance, échauffement et repos compris."));
    if (s.niv === "debutant") out.push(s.lieu === "gym" ? T("You're starting out: machines and dumbbells first, easier to learn than the barbell.", "Tu débutes : machines et haltères d'abord, plus simples à apprendre que la barre.") : T("You're starting out: simple moves first, easy to learn.", "Tu débutes : des mouvements simples d'abord, faciles à apprendre."));
    if (s.lieu !== "gym") out.push(T("Every exercise fits your equipment: " + LIEU[s.lieu][1].toLowerCase() + ".", "Chaque exercice tient compte de ton matériel : " + LIEU[s.lieu][1].toLowerCase() + "."));
    return out;
  };

  var ligneHtml = function (l, detail) {
    var c = detail ? depart(l) : null, d = "";
    if (detail) {
      if (c != null) d = '<span class="q-load">' + nb(c) + " " + unite(l.id) + "</span>";
      else if (charge(l.id)) d = '<span class="q-cal">' + T("Find a weight for " + (l.max - 2) + " clean reps", "Trouve une charge pour " + (l.max - 2) + " reps propres") + "</span>";
      else d = '<span class="q-cal">' + (matEx(l.id) === "elastique" ? T("Resistance band", "Élastique") : T("Bodyweight", "Poids du corps")) + "</span>";
    }
    return '<li><div class="q-ex"><b>' + esc(nomEx(l.id)) + "</b>" + d + '</div><div class="q-sr"><b>' + l.series + " × " + l.min + "–" + l.max + "</b><span>" + T("rest", "repos") + " " + repos(l.repos) + "</span></div></li>";
  };

  // Texte de l'app (plan.card.removedExercises) : « 1 exercice retiré : matériel manquant (poulie). »
  var retiresHtml = function (se) {
    if (!se.retires.length) return "";
    var noms = []; se.retires.forEach(function (id) { var nm = D.materiel[id][fr ? 0 : 1].toLowerCase(); if (noms.indexOf(nm) < 0) noms.push(nm); });
    var k = se.retires.length;
    return '<p class="q-removed">' + T(k + (k > 1 ? " exercises" : " exercise") + " removed: missing equipment (" + noms.join(", ") + ").",
                                       k + (k > 1 ? " exercices retirés" : " exercice retiré") + " : matériel manquant (" + noms.join(", ") + ").") + "</p>";
  };

  var resultat = function () {
    q.setAttribute("data-step", "fin");
    var p = plan(), j = +s.jours, sp = SPLIT[j], jours = JOURS[j];
    var semaine = '<div class="q-week">' + JNOM.map(function (nom, d) {
      var k = jours.indexOf(d), se = k >= 0 ? p[k % p.length] : null;
      return '<div class="q-day' + (se ? " on" : "") + '"><span>' + nom + "</span><b>" + (se ? COURT[se.cle] : T("Rest", "Repos")) + "</b></div>";
    }).join("") + "</div>";
    var s1 = p[0], connues = s1.lignes.some(function (l) { return depart(l) != null; });
    var autres = p.slice(1).map(function (se) {
      return '<details class="q-more"><summary>' + SEANCE[se.cle] + "<span>" + se.lignes.length + " " + T("exercises", "exercices") + '</span></summary><ol class="q-list">' + se.lignes.map(function (l) { return ligneHtml(l, false); }).join("") + "</ol>" + retiresHtml(se) + "</details>";
    }).join("");
    var h = seg() +
      '<p class="q-k">' + T("Your Kudra plan", "Ton plan Kudra") + "</p>" +
      '<h2 class="q-title">' + SPLIT_NOM[sp] + '<span>' + j + " " + T("days a week", "jours par semaine") + " · " + s.duree + " min · " + BUT[s.but][0].toLowerCase() + "</span></h2>" +
      '<ul class="q-whys">' + pourquoi(p).map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>" +
      '<h3 class="q-h">' + T("Your week", "Ta semaine") + "</h3>" + semaine +
      '<p class="q-note">' + T("Suggested days. Pick your own in the app.", "Jours proposés. Tu choisis les tiens dans l'app.") + "</p>" +
      '<h3 class="q-h">' + T("Workout 1", "Séance 1") + " · " + SEANCE[s1.cle] + "</h3>" +
      '<ol class="q-list q-first">' + s1.lignes.map(function (l) { return ligneHtml(l, true); }).join("") + "</ol>" + retiresHtml(s1) +
      '<p class="q-note">' + (connues ? T("Starting weights come from your set, rounded down: better to start a little light.", "Les charges de départ viennent de ta série, arrondies vers le bas : mieux vaut démarrer un peu léger.") + " " : "") +
        T("No weight yet? Start light, and the app sets the next one from what you log.", "Pas encore de charge ? Commence léger, l'app fixe la suivante d'après ce que tu notes.") + "</p>" +
      (autres ? '<h3 class="q-h">' + T("The other workouts", "Les autres séances") + "</h3>" + autres : "") +
      '<div class="q-rule"><p class="q-k">' + T("Then, every workout", "Ensuite, à chaque séance") + "</p><ol>" +
        "<li>" + T("Keep the same weight and add reps, up to the top of the range on every set.", "Garde la même charge et ajoute des reps, jusqu'au haut de la fourchette sur chaque série.") + "</li>" +
        "<li>" + T("Top of the range on every set? Next workout, add the smallest jump (" + (s.u === "lb" ? "5 lb" : "2 or 2.5 kg") + ") and start again from the bottom.", "Le haut de la fourchette sur chaque série ? À la séance suivante, ajoute le plus petit saut (" + (s.u === "lb" ? "5 lb" : "2 ou 2,5 kg") + ") et repars du bas.") + "</li>" +
        "<li>" + T("Form slips? Stay at this weight. Pain? Stop and get it checked.", "La technique se dégrade ? Garde ce poids. Une douleur ? Arrête et fais-toi examiner.") + "</li></ol>" +
        '<p class="q-note">' + T("This is called double progression. General guidance, not coaching. Form first.", "C'est la double progression. Conseils généraux, pas du coaching. La technique d'abord.") + "</p></div>" +
      '<div class="q-cta"><p><b>' + T("Kudra builds this plan for you", "Kudra construit ce plan pour toi") + "</b>" +
        T("Answer the same questions in the app and it builds this plan, then tells you what to lift every workout, from your own sets. Free on iPhone, no account.",
          "Réponds aux mêmes questions dans l'app : elle construit ce plan, puis te dit quoi soulever à chaque séance, d'après tes propres séries. Gratuit sur iPhone, sans compte.") + "</p>" +
        (LIVE ? '<a class="btn btn-primary q-store" href="' + STORE + '">' + T("Get this plan in Kudra, free", "Ce plan dans Kudra, gratuit") + "</a>" +
                '<p class="q-fine">' + T("In the app you can also choose your days, tick your exact equipment and list areas to protect, so a few exercises may differ.", "Dans l'app, tu peux aussi choisir tes jours, cocher ton matériel exact et indiquer des zones à ménager : quelques exercices peuvent alors changer.") + "</p>"
              : '<p class="q-soon">' + T("Coming soon on iPhone", "Bientôt sur iPhone") + "</p>") + "</div>" +
      '<div class="q-end"><button type="button" class="q-back" data-back="1">← ' + T("Change my answers", "Changer mes réponses") + '</button><button type="button" class="btn btn-ghost" data-restart="1">' + T("Start over", "Recommencer") + "</button></div>";
    q.innerHTML = typo(h);
    // Au résultat, l'intro de la page laisse la place au plan.
    if (tete) tete.hidden = true;
    var t = q.querySelector(".q-title"); window.scrollTo({ top: Math.max(0, t.getBoundingClientRect().top + window.scrollY - 130), behavior: "smooth" });
  };

  var suite = function (i) { if (i < ETAPES.length) ecran(i); else saisie(); };

  q.addEventListener("click", function (e) {
    var st = q.getAttribute("data-step");
    var ub = e.target.closest("[data-u]");
    if (ub) {
      var nu = ub.getAttribute("data-u"); if (nu === s.u) return;
      var f = nu === "kg" ? 0.45359237 : 1 / 0.45359237;
      if (st === "saisie") {
        q.querySelectorAll("[data-w]").forEach(function (i) { var v = parseFloat(String(i.value).replace(",", ".")); if (v > 0) { var old = s.u; s.u = nu; var p = pas(i.getAttribute("data-w")); s.u = old; i.value = Math.round(v * f / p) * p; } });
        var keep = {}; q.querySelectorAll("[data-w]").forEach(function (i) { var r = q.querySelector('[data-r="' + i.getAttribute("data-w") + '"]'); keep[i.getAttribute("data-w")] = [i.value, r.value]; });
        s.u = nu; saisie();
        Object.keys(keep).forEach(function (id) { q.querySelector('[data-w="' + id + '"]').value = keep[id][0]; q.querySelector('[data-r="' + id + '"]').value = keep[id][1]; });
      } else {
        Object.keys(s.w).forEach(function (id) { s.w[id].w = Math.round(s.w[id].w * f * 2) / 2; });
        s.u = nu; resultat();
      }
      return;
    }
    var o = e.target.closest(".q-opt");
    if (o) { var i = +st; s[ETAPES[i].k] = o.getAttribute("data-v"); suite(i + 1); return; }
    if (e.target.closest("[data-back]")) { if (st === "fin" && bases().length) saisie(); else ecran(st === "saisie" || st === "fin" ? ETAPES.length - 1 : Math.max(0, +st - 1)); return; }
    if (e.target.closest("[data-restart]")) { s = { u: U0, w: {} }; ecran(0); q.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (e.target.closest("[data-skip]")) { s.w = {}; resultat(); return; }
    if (e.target.closest("[data-go]")) {
      var w = lireSaisie();
      if (!w) { document.getElementById("qMsg").textContent = T("Enter a weight and between 1 and 12 reps, or leave the line empty.", "Indique une charge et entre 1 et 12 reps, ou laisse la ligne vide."); return; }
      s.w = w; resultat();
    }
  });
  q.addEventListener("keydown", function (e) { if (e.key === "Enter" && q.getAttribute("data-step") === "saisie") { var g = q.querySelector("[data-go]"); if (g) g.click(); } });
  ecran(0);
})();
