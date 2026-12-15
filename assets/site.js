// Kudra — petites interactions du site. Aucune donnée envoyée nulle part.
(function () {
  document.documentElement.classList.add("js");
  var fr = document.documentElement.lang === "fr";

  // Apparition douce au défilement
  var els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add("in"); }); }

  // Barre d'action mobile : visible une fois le haut de page passé, cachée près de l'appel final
  var bar = document.querySelector(".mbar"), hero = document.querySelector(".hero"), fin = document.querySelector(".final");
  if (bar && hero) {
    var maj = function () {
      var passe = hero.getBoundingClientRect().bottom < 80;
      var auFinal = fin && fin.getBoundingClientRect().top < innerHeight;
      bar.classList.toggle("on", passe && !auFinal);
    };
    addEventListener("scroll", maj, { passive: true }); maj();
  }

  // Démo de la double progression (fourchette 8 à 12, 60 kg, 3 séries)
  var demo = document.getElementById("demo");
  if (!demo) return;
  var BAS = 8, HAUT = 12, CHARGE = fr ? 60 : 135, PAS = fr ? 2.5 : 5, U = fr ? " kg" : " lb";
  var reps = [12, 11, 10];
  var outs = demo.querySelectorAll("output[data-i]");
  var loadEl = document.getElementById("d-load"), deltaEl = document.getElementById("d-delta"), whyEl = document.getElementById("d-why");
  var kg = function (x) { return fr ? String(x).replace(".", ",") : String(x); };

  function calc() {
    var min = Math.min.apply(null, reps), charge = CHARGE, cible, delta, why;
    if (reps.every(function (r) { return r >= HAUT; })) {
      charge = CHARGE + PAS; cible = BAS;
      delta = "+" + kg(PAS) + U;
      why = fr ? "Tes 3 séries ont atteint " + HAUT + " reps : la charge monte de " + kg(PAS) + " kg. Tu repars à " + BAS + " reps."
               : "All 3 sets reached " + HAUT + " reps: the weight goes up " + kg(PAS) + " lb. You restart at " + BAS + " reps.";
    } else if (min < BAS) {
      cible = BAS;
      delta = fr ? "Même charge" : "Same weight";
      why = fr ? "Sous la fourchette cette fois. Une séance difficile ne change rien : même charge, vise " + BAS + " reps. Si ça se répète, Kudra proposera d'alléger."
               : "Below the range this time. One tough workout changes nothing: same weight, aim for " + BAS + " reps. If it keeps happening, Kudra will suggest going lighter.";
    } else {
      cible = min + 1;
      delta = fr ? "Même charge" : "Same weight";
      why = fr ? "Pas encore " + HAUT + " partout : on garde " + kg(CHARGE) + " kg et tu vises " + cible + " reps sur ta série la plus faible (" + min + " la dernière fois)."
               : "Not " + HAUT + " on every set yet: you stay at " + kg(CHARGE) + " lb and aim for " + cible + " reps on your weakest set (" + min + " last time).";
    }
    var txt = kg(charge) + '<small>' + U + ' × ' + cible + '</small>';
    if (loadEl.innerHTML !== txt) { loadEl.innerHTML = txt; loadEl.classList.remove("bump"); void loadEl.offsetWidth; loadEl.classList.add("bump"); }
    deltaEl.textContent = delta; whyEl.textContent = why;
    outs.forEach(function (o) { o.textContent = reps[+o.dataset.i]; });
  }
  demo.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-i]"); if (!b) return;
    var i = +b.dataset.i; reps[i] = Math.max(4, Math.min(15, reps[i] + (+b.dataset.d))); calc();
  });
  calc();
})();

/* Comparatif replié sur mobile pour raccourcir la page */
(function () {
  if (window.matchMedia && window.matchMedia("(max-width: 700px)").matches) {
    document.querySelectorAll("details.compare").forEach(function (d) { d.removeAttribute("open"); });
  }
})();

/* Accueil : écrans qui défilent dans l'iPhone, appareils qui se redressent, vidéos à la demande */
(function () {
  var calme = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".screens[data-cycle]").forEach(function (box) {
    var imgs = box.querySelectorAll("img"), i = 0;
    if (calme || imgs.length < 2) return;
    setInterval(function () {
      if (document.hidden) return;
      imgs[i].classList.remove("on"); i = (i + 1) % imgs.length; imgs[i].classList.add("on");
    }, +box.dataset.cycle || 3800);
  });
  var cibles = document.querySelectorAll(".tilt, .reveal-row");
  if (!("IntersectionObserver" in window) || calme) { cibles.forEach(function (el) { el.classList.add("in"); }); }
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -12% 0px" });
    cibles.forEach(function (el) { io.observe(el); });
  }
  // <div class="device" data-video="/assets/video/x.mp4"> : la vidéo remplace la capture quand elle est visible
  document.querySelectorAll(".device[data-video]").forEach(function (dv) {
    if (calme || !("IntersectionObserver" in window)) return;
    var img = dv.querySelector("img"), v = null;
    // la vidéo n'est créée qu'à l'approche de l'écran : rien n'est chargé au premier affichage
    new IntersectionObserver(function (es, o) {
      if (!es[0].isIntersecting || v) return;
      o.disconnect();
      v = document.createElement("video");
      v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "auto";
      v.poster = dv.dataset.poster || img.currentSrc || img.src; v.src = dv.dataset.video; v.className = "dv-video";
      v.setAttribute("aria-hidden", "true");
      // la capture reste affichée tant que la vidéo n'a pas commencé : jamais d'écran noir
      dv.appendChild(v);
      v.addEventListener("playing", function () { v.classList.add("on"); }, { once: true });
      new IntersectionObserver(function (es2) {
        es2.forEach(function (e) { if (e.isIntersecting) { v.play().catch(function () {}); } else { v.pause(); } });
      }, { threshold: .35 }).observe(dv);
    }, { rootMargin: "300px 0px" }).observe(dv);
  });
})();
