// Kudra — couche 3.0. Aucune donnée envoyée nulle part.
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fr = document.documentElement.lang === "fr";
  var calme = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Barre de lecture en haut de page
  var bar = $(".v3-bar");
  if (bar) {
    var majBar = function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, scrollY / h) : 0) + ")";
    };
    addEventListener("scroll", majBar, { passive: true }); majBar();
  }

  // Téléphone vivant : trois semaines sur le même exercice, avec les phrases de l'app
  var lv = $("#lv");
  if (!lv) return;
  var W = fr ? [
    { prev: "70 × 11", last: "70 × 11, 11, 11, 10", load: "70", reps: "11", chip: "+1 rep", why: "Même charge : tu as fait 11-11-11-10. Une rep de plus sur la dernière série.", pr: "" },
    { prev: "70 × 12", last: "70 × 12, 12, 12, 11", load: "70", reps: "12", chip: "+1 rep", why: "Même charge : tu as fait 12-12-12-11. Encore une rep sur la dernière série et on monte.", pr: "" },
    { prev: "70 × 12", last: "70 × 12, 12, 12, 12", load: "72,5", reps: "10", chip: "+2,5 kg", why: "+2,5 kg : tu as fait 4×12 la dernière fois. On repart à 10 reps.", pr: "1 rep de plus sur une série et c'est un nouveau record.", up: 1 }
  ] : [
    { prev: "155 × 11", last: "155 × 11, 11, 11, 10", load: "155", reps: "11", chip: "+1 rep", why: "Same weight: you did 11-11-11-10. One more rep on the last set.", pr: "" },
    { prev: "155 × 12", last: "155 × 12, 12, 12, 11", load: "155", reps: "12", chip: "+1 rep", why: "Same weight: you did 12-12-12-11. One more rep on the last set and we go up.", pr: "" },
    { prev: "155 × 12", last: "155 × 12, 12, 12, 12", load: "160", reps: "10", chip: "+5 lb", why: "+5 lb: you did 4×12 last time. Back to 10 reps.", pr: "1 more rep on one set and it's a new record.", up: 1 }
  ];
  var rows = $$(".lv-row", lv), tabs = $$(".wk button"), wk = $(".wk"), rest = $(".lv-rest", lv), ring = $(".lv-ring .p", lv), clock = $(".lv-rest b", lv);
  var card = $(".lv-card", lv), elW = $("#lvW"), elR = $("#lvR"), f1 = $(".hero-v .f1"), segs = $$(".lv-seg i", lv), chrono = $("#lvT");
  var timers = [], cur = 0, DUR = 6400;
  var later = function (f, t) { timers.push(setTimeout(f, t)); };
  var stop = function () { timers.forEach(clearTimeout); timers = []; };
  var mmss = function (s) { return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); };

  function pose(i, anime) {
    var w = W[i]; cur = i;
    tabs.forEach(function (b, k) { b.setAttribute("aria-pressed", String(k === i)); });
    elW.textContent = w.load; elR.textContent = "× " + w.reps;
    if (anime) { elW.classList.remove("roll"); void elW.offsetWidth; elW.classList.add("roll"); }
    $(".lv-chip", lv).textContent = w.chip; $(".lv-why", lv).textContent = w.why;
    var pr = $(".lv-pr", lv); pr.textContent = w.pr ? "🏅 " + w.pr : ""; pr.classList.toggle("on", !!w.pr);
    $(".lv-last b", lv).textContent = w.last;
    card.classList.toggle("pop", !!w.up);
    if (f1) f1.classList.toggle("on", !!w.up);
    rows.forEach(function (r, k) {
      r.className = "lv-row" + (k === 0 ? " cur" : " todo");
      r.children[1].textContent = w.prev; r.children[2].textContent = w.load; r.children[3].textContent = w.reps;
    });
    segs.forEach(function (s, k) { s.classList.toggle("on", k < 2); });
    rest.classList.remove("on");
  }

  function joue(i) {
    stop(); pose(i, true);
    if (calme) { rows.forEach(function (r) { r.className = "lv-row ok"; }); return; }
    wk.style.setProperty("--wk-dur", DUR + "ms");
    var b = tabs[i]; b.setAttribute("aria-pressed", "false"); void b.offsetWidth; b.setAttribute("aria-pressed", "true");
    rows.forEach(function (r, k) {
      later(function () {
        r.className = "lv-row ok";
        if (rows[k + 1]) rows[k + 1].className = "lv-row cur";
        segs.forEach(function (s, n) { s.classList.toggle("on", n < 3 + k); });
        if (k < rows.length - 1) repos(); else rest.classList.remove("on");
      }, 900 + k * 1300);
    });
    later(function () { joue((i + 1) % W.length); }, DUR);
  }

  function repos() {
    var s = 90; rest.classList.add("on"); clock.textContent = mmss(s); ring.style.transition = "none"; ring.style.strokeDashoffset = "0";
    void ring.getBoundingClientRect(); ring.style.transition = "stroke-dashoffset 1.1s linear"; ring.style.strokeDashoffset = "100.5";
    for (var n = 1; n <= 9; n++) (function (n) { later(function () { clock.textContent = mmss(Math.max(0, 90 - n * 10)); }, n * 120); })(n);
  }

  // Chronomètre de séance en tête d'écran
  var t0 = 25;
  if (chrono && !calme) setInterval(function () { if (!document.hidden) { t0++; chrono.textContent = mmss(t0); } }, 1000);

  tabs.forEach(function (b, i) { b.addEventListener("click", function () { joue(i); }); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else joue(cur); });
  // Ne joue que lorsque le téléphone est à l'écran
  if ("IntersectionObserver" in window) {
    var vu = false;
    new IntersectionObserver(function (e) {
      if (e[0].isIntersecting && !vu) { vu = true; joue(cur); }
      else if (!e[0].isIntersecting && vu) { vu = false; stop(); }
    }, { threshold: .25 }).observe(lv);
    pose(0, false);
  } else joue(0);
})();

/* Accessibilité : lien « aller au contenu », premier arrêt de la touche Tab */
(function(){var m=document.querySelector('main');if(!m||document.querySelector('.skip'))return;if(!m.id)m.id='contenu';m.setAttribute('tabindex','-1');var a=document.createElement('a');a.className='skip';a.href='#'+m.id;a.textContent=(document.documentElement.lang||'en').slice(0,2)==='fr'?'Aller au contenu':'Skip to content';a.addEventListener('click',function(e){e.preventDefault();m.focus({preventScroll:true});m.scrollIntoView()});document.body.insertBefore(a,document.body.firstChild)})();
(function(){document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;var b=document.querySelector('.burger[aria-expanded="true"]');if(b){b.click();b.focus();return}var a=document.activeElement;if(a&&a.closest&&a.closest('.menu'))a.blur()})})();
