// Kudra — interactions de la page d'accueil. Aucune donnée envoyée nulle part.
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fr = document.documentElement.lang === "fr";
  var calme = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nb = function (x) { return fr ? String(x).replace(".", ",") : String(x); };

  // Menus déroulants : survol à la souris, toucher sur tablette
  $$(".menu").forEach(function (m) {
    var b = $(".menu-b", m);
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      var ouvert = m.classList.toggle("open");
      b.setAttribute("aria-expanded", String(ouvert));
      $$(".menu").forEach(function (o) { if (o !== m) o.classList.remove("open"); });
    });
  });
  document.addEventListener("click", function () { $$(".menu.open").forEach(function (m) { m.classList.remove("open"); }); });

  // Menu mobile
  var burger = $(".burger"), sheet = $(".sheet");
  if (burger && sheet) {
    burger.addEventListener("click", function () { sheet.hidden = !sheet.hidden; burger.setAttribute("aria-expanded", String(!sheet.hidden)); });
    sheet.addEventListener("click", function (e) { if (e.target.closest("a")) { sheet.hidden = true; burger.setAttribute("aria-expanded", "false"); } });
  }

  // Barre d'action mobile : visible une fois le haut de page passé, cachée près de l'appel final
  var bar = $(".mbar"), hero = $(".hero"), fin = $(".final");
  if (bar && hero) {
    var maj = function () {
      var passe = hero.getBoundingClientRect().bottom < 100;
      var auFinal = fin && fin.getBoundingClientRect().top < innerHeight;
      bar.classList.toggle("on", passe && !auFinal);
    };
    addEventListener("scroll", maj, { passive: true }); maj();
  }

  // Téléphone du haut de page : 4 séries validées, puis la prochaine charge et sa raison
  var card = $("#hpCard"), sets = $$("#hpSets li");
  if (card) {
    var A = fr
      ? { k: "AUJOURD'HUI", load: "60", reps: "× 12", chip: "+1 rep", why: "Même charge : tu as fait 12, 12, 12, 11 la dernière fois. Une rep de plus sur la dernière série." }
      : { k: "TODAY", load: "115", reps: "× 12", chip: "+1 rep", why: "Same weight. You got 12, 12, 12, 11 last time, so go for one more rep on your last set." };
    var B = fr
      ? { k: "LA PROCHAINE FOIS", load: "62,5", reps: "× 8", chip: "+2,5 kg", why: "Tes 4 séries ont atteint 12 reps : la charge monte de 2,5 kg. Tu repars à 8 reps." }
      : { k: "NEXT TIME", load: "120", reps: "× 8", chip: "+5 lb", why: "You hit 12 reps on all 4 sets, so you're going up 5 lb. Start back at 8 reps." };
    var pose = function (s) {
      $("#hpK").textContent = s.k; $("#hpLoad").textContent = s.load; $("#hpReps").textContent = s.reps;
      $("#hpChip").textContent = s.chip; $("#hpWhy").textContent = s.why;
    };
    var cycle = function () {
      if (document.hidden) { setTimeout(cycle, 2000); return; }
      pose(A); card.classList.remove("pop"); sets.forEach(function (li) { li.classList.remove("ok"); });
      sets.forEach(function (li, i) { setTimeout(function () { li.classList.add("ok"); }, 1100 + i * 800); });
      setTimeout(function () {
        pose(B); card.classList.add("pop");
        var l = $("#hpLoad"); l.classList.remove("bump"); void l.offsetWidth; l.classList.add("bump");
      }, 4600);
      setTimeout(cycle, 9800);
    };
    if (calme) { pose(B); sets.forEach(function (li) { li.classList.add("ok"); }); } else cycle();
  }

  // Démo de la double progression (fourchette 8 à 12, 3 séries)
  var demo = $("#demo");
  if (demo) {
    var BAS = 8, HAUT = 12, CHARGE = fr ? 60 : 135, PAS = fr ? 2.5 : 5, U = fr ? " kg" : " lb", reps = [12, 12, 11];
    var calc = function () {
      var min = Math.min.apply(null, reps), charge = CHARGE, cible, delta, why;
      if (reps.every(function (r) { return r >= HAUT; })) {
        charge = CHARGE + PAS; cible = BAS; delta = "+" + nb(PAS) + U;
        why = fr ? "Tes 3 séries ont atteint " + HAUT + " reps : la charge monte de " + nb(PAS) + " kg. Tu repars à " + BAS + " reps."
                 : "You hit " + HAUT + " reps on all 3 sets, so you're going up " + PAS + " lb. Start back at " + BAS + " reps.";
      } else if (min < BAS) {
        cible = BAS; delta = fr ? "Même charge" : "Same weight";
        why = fr ? "Sous la fourchette cette fois. Une séance difficile ne change rien : même charge, vise " + BAS + " reps. Si ça se répète, Kudra proposera d'alléger."
                 : "You came up short this time, and that's fine. Same weight, and aim for " + BAS + " reps. If it keeps happening, Kudra will suggest going lighter.";
      } else {
        cible = min + 1; delta = fr ? "Même charge" : "Same weight";
        why = fr ? "Pas encore " + HAUT + " partout : on garde " + nb(CHARGE) + " kg et tu vises " + cible + " reps sur ta série la plus faible (" + min + " la dernière fois)."
                 : "You're not at " + HAUT + " on every set yet, so stay at " + CHARGE + " lb and go for " + cible + " reps on your weakest set (you got " + min + " last time).";
      }
      var l = $("#dLoad"), txt = nb(charge);
      if (l.textContent !== txt) { l.textContent = txt; l.classList.remove("bump"); void l.offsetWidth; l.classList.add("bump"); }
      $("#dReps").textContent = "× " + cible; $("#dDelta").textContent = delta; $("#dWhy").textContent = why;
      $$("output[data-i]", demo).forEach(function (o) { o.textContent = reps[+o.dataset.i]; });
    };
    demo.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-i]"); if (!b) return;
      var i = +b.dataset.i; reps[i] = Math.max(4, Math.min(15, reps[i] + (+b.dataset.d))); calc();
    });
    calc();
  }

  // Formule Pro : annuel, 6 mois, mensuel ou à vie (les prix sont dans la page, pas ici)
  var seg = $("#seg");
  if (seg) $$("button", seg).forEach(function (x) { x.setAttribute("aria-pressed", x.classList.contains("on") ? "true" : "false"); });
  if (seg) seg.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    $$("button", seg).forEach(function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    $("#pPrice").textContent = b.dataset.price; $("#pPer").textContent = b.dataset.per; $("#pNote").textContent = b.dataset.note;
  });
})();

/* Accessibilité : lien « aller au contenu », premier arrêt de la touche Tab */
(function(){var m=document.querySelector('main');if(!m||document.querySelector('.skip'))return;if(!m.id)m.id='contenu';m.setAttribute('tabindex','-1');var a=document.createElement('a');a.className='skip';a.href='#'+m.id;a.textContent=(document.documentElement.lang||'en').slice(0,2)==='fr'?'Aller au contenu':'Skip to content';a.addEventListener('click',function(e){e.preventDefault();m.focus({preventScroll:true});m.scrollIntoView()});document.body.insertBefore(a,document.body.firstChild)})();
(function(){document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;var b=document.querySelector('.burger[aria-expanded="true"]');if(b){b.click();b.focus();return}var a=document.activeElement;if(a&&a.closest&&a.closest('.menu'))a.blur()})})();
