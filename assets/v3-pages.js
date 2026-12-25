// Kudra — pages intérieures 3.0 : barre de lecture, sommaire, vignettes d'index. Rien n'est envoyé.
(function () {
  var fr = document.documentElement.lang === "fr";
  var main = document.querySelector("main"); if (!main) return;

  // Barre de lecture
  var bar = document.createElement("div"); bar.className = "v3-bar"; document.body.appendChild(bar);
  var maj = function () { var h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, scrollY / h) : 0) + ")"; };
  addEventListener("scroll", maj, { passive: true }); maj();

  // Sommaire des articles longs (guides, blog, comparatifs, programmes)
  var art = document.querySelector("main.a2 .wrap");
  if (art) {
    var h2 = [].filter.call(art.querySelectorAll("h2"), function (h) { return !h.closest(".cta-box,.tldr,.app-band,aside,.faq"); });
    if (h2.length >= 4) {
      var toc = document.createElement("nav"); toc.className = "v3-toc"; toc.setAttribute("aria-label", fr ? "Sommaire" : "On this page");
      var s = "<p>" + (fr ? "Dans cette page" : "On this page") + "</p><ol>";
      h2.forEach(function (h, i) { if (!h.id) h.id = "s" + (i + 1); s += '<li><a href="#' + h.id + '">' + h.textContent.replace(/^\d+\.\s*/, "") + "</a></li>"; });
      toc.innerHTML = s + "</ol>";
      var anchor = art.querySelector(".app-band") || art.querySelector(".tldr") || art.querySelector(".updated") || art.querySelector("h1");
      anchor.parentNode.insertBefore(toc, anchor.nextSibling);
    }
  }

  // Vignettes des index (blog, guides) : une bande de couleur et un mot-repère par rubrique
  var chemin = location.pathname, rub = "Guide";
  [[/programmes|programs/, "Programme", "Program"], [/fonctionnalites|features/, "Fonction", "Feature"], [/comparatifs|compare/, "Comparatif", "Comparison"], [/usages|use-cases/, "Usage", "Use case"], [/outils|tools/, "Outil", "Tool"], [/blog/, "Article", "Article"]].forEach(function (r) { if (r[0].test(chemin)) rub = fr ? r[1] : r[2]; });
  var teintes = [[82, 90], [48, 95], [200, 80], [160, 70], [280, 60], [18, 90], [340, 70]];
  [].forEach.call(document.querySelectorAll(".guide-list .guide-card"), function (c) {
    if (c.querySelector(".v3-cover")) return;
    var meta = c.querySelector(".muted"), t = meta ? meta.textContent.split("·").pop().trim() : "";
    var h = c.querySelector("h2,h3"); if (!h) return;
    var key = t || h.textContent, n = 0; for (var i = 0; i < key.length; i++) n = (n * 31 + key.charCodeAt(i)) % 997;
    var c1 = teintes[n % teintes.length];
    var num = (h.textContent.match(/\d+/) || [""])[0];
    var cov = document.createElement("div"); cov.className = "v3-cover"; cov.setAttribute("aria-hidden", "true");
    cov.style.setProperty("--h", c1[0]); cov.style.setProperty("--s", c1[1] + "%");
    var bars = "", m = 7, tt = h.textContent; for (var q = 0; q < tt.length; q++) m = (m * 31 + tt.charCodeAt(q)) % 997; for (var k = 0; k < 7; k++) { m = (m * 73 + 11) % 997; bars += '<u style="height:' + (22 + k * 9 + (m % 16)) + '%"></u>'; }
    cov.innerHTML = (num ? "<b>" + num + "</b>" : '<span class="v3-bars">' + bars + "</span>") + "<i>" + (t || rub) + "</i>";
    var ph = {"Débuter": "debuter", "Getting started": "debuter", "Progresser": "progresser", "Getting stronger": "progresser", "Comprendre": "comprendre", "The science": "comprendre", "Maison": "maison", "Home gym": "maison", "Nutrition": "nutrition", "Récupérer": "recuperer", "Recovery": "recuperer", "Technique": "technique"}[t];
    var lib = ph ? t : (fr ? {guides: "Guide", programmes: "Programme"} : {guides: "Guide", programs: "Program"})[(chemin.match(/guides|programmes|programs/) || [""])[0]] || rub;
    ph = c.getAttribute("data-ph") || ph; if (ph) t = lib;
    if (ph) { cov.classList.add("v3-ph"); cov.style.backgroundImage = "linear-gradient(180deg,rgba(10,10,12,.15),rgba(10,10,12,.82)),url(/assets/photos/" + ph + "-s.jpg)"; cov.innerHTML = "<i>" + t + "</i>"; }
    c.insertBefore(cov, c.firstChild); c.classList.add("v3-card");
  });

  // ---------- Gabarits 3.0 ----------
  var store = document.querySelector('main a[href*="apps.apple.com"]');
  var href = store ? store.getAttribute("href") : "https://apps.apple.com/app/id6845976033";
  var T = fr ? { toc: "Dans cette page", app: "Ta prochaine charge, calculée", sub: "Gratuit sur iPhone et Apple Watch. Chaque charge expliquée en une phrase.", dl: "Télécharger", dlsub: "Gratuit · Sans compte, sans pub", une: "À la une", close: "Fermer" }
             : { toc: "On this page", app: "Your next weight, calculated", sub: "Free on iPhone and Apple Watch. Every weight explained in one sentence.", dl: "Get the app", dlsub: "Free · No account, no ads", une: "Featured", close: "Close" };

  // Articles : colonne de texte + rail fixe (sommaire qui suit la lecture, carte de l'app)
  if (art && art.classList.contains("narrow")) {
    var col = document.createElement("div"); col.className = "v3-col";
    while (art.firstChild) col.appendChild(art.firstChild);
    art.appendChild(col);
    var heads = [].filter.call(col.querySelectorAll("h2[id]"), function (h) { return !h.closest(".cta-box,.tldr,.app-band,aside,.faq,.v3-toc"); });
    var rail = document.createElement("aside"); rail.className = "v3-rail";
    var r = "";
    if (heads.length >= 4) {
      r += '<p class="v3-rail-t">' + T.toc + "</p><ol>";
      heads.forEach(function (h) { r += '<li><a href="#' + h.id + '">' + h.textContent.replace(/^\d+\.\s*/, "") + "</a></li>"; });
      r += "</ol>";
    }
    r += '<div class="v3-app"><img src="/assets/icon-192.png" width="48" height="48" alt=""><b>' + T.app + "</b><span>" + T.sub + '</span><a href="' + href.replace(/&/g, "&amp;") + '">' + T.dl + "</a></div>";
    rail.innerHTML = r; art.appendChild(rail); art.classList.add("v3-two");
    var liens = rail.querySelectorAll("ol a");
    if (liens.length && "IntersectionObserver" in window) {
      var actif = function (id) { [].forEach.call(liens, function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + id); }); };
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) actif(e.target.id); }); }, { rootMargin: "-90px 0px -65% 0px" });
      heads.forEach(function (h) { io.observe(h); });
    }
  }

  // Programmes : la liste « Niveau / Fréquence / Durée » devient des tuiles
  [].forEach.call(document.querySelectorAll("main .tldr"), function (t) {
    if (t.children.length !== 1 || t.firstElementChild.tagName !== "UL") return;
    var lis = t.querySelectorAll("li"), ok = lis.length >= 3 && lis.length <= 6, out = "";
    [].forEach.call(lis, function (li) {
      var st = li.firstElementChild;
      if (!st || st.tagName !== "STRONG" || li.textContent.length > 70) { ok = false; return; }
      out += "<div><small>" + st.textContent + "</small><b>" + li.textContent.slice(st.textContent.length).replace(/^\s*:\s*/, "") + "</b></div>";
    });
    if (ok) { t.innerHTML = out; t.classList.add("v3-stats"); }
  });

  // Comparatifs : le duel en tête de page
  var c2 = document.querySelector("main.c2 h1");
  if (c2) {
    var mm = c2.textContent.match(/^Kudra\s+(?:ou|vs\.?|or)\s+(.+?)\s*[:?]/i);
    if (mm) {
      var vs = document.createElement("div"); vs.className = "v3-vs"; vs.setAttribute("aria-hidden", "true");
      vs.innerHTML = '<span><img src="/assets/icon-192.png" width="34" height="34" alt="">Kudra</span><i>VS</i><span><em>' + mm[1].charAt(0) + "</em></span>";
      vs.lastChild.appendChild(document.createTextNode(mm[1]));
      c2.parentNode.insertBefore(vs, c2);
    }
  }

  // Index : première carte à la une
  var liste = document.querySelector("main.i2 .guide-list");
  if (liste && liste.querySelectorAll(":scope > a.guide-card").length >= 5) {
    var une = liste.querySelector(":scope > a.guide-card"), et = une.querySelector(".v3-cover i");
    une.classList.add("v3-une"); if (et) et.setAttribute("data-une", T.une);
  }

  // Apparition douce des cartes
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var vu = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("v3-vu"); vu.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    [].forEach.call(document.querySelectorAll("main .guide-card, main .cta-box, main .related li, main .v3-stats > div"), function (el) {
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.classList.add("v3-in"); vu.observe(el);
    });
  }

  // (Barre de téléchargement mobile retirée : le bouton de l'en-tête reste visible en permanence.)

  // Fiches exercices : erreurs en cartes d'alerte, prescription en encadré, repères en pastilles
  var e2 = document.querySelector("main.e2");
  if (e2) {
    [].forEach.call(e2.querySelectorAll(".narrow > h2"), function (h) {
      var nx = h.nextElementSibling; if (!nx) return;
      if (/erreur|mistake/i.test(h.textContent) && nx.tagName === "UL") nx.classList.add("v3-err");
      if (/s[ée]ries? et r[ée]p|sets and reps|how many sets/i.test(h.textContent) && nx.tagName === "P") {
        nx.classList.add("v3-rx"); var st = nx.querySelector("strong");
        if (st) { var big = document.createElement("b"); big.className = "v3-rx-n"; big.textContent = st.textContent.replace(/\s*\(.*?\)\s*/g, " ").trim(); nx.insertBefore(big, nx.firstChild); }
      }
    });
    var ft = e2.querySelector(".eh-t .facts-table");
    if (ft) {
      var puces = document.createElement("div"); puces.className = "v3-puces";
      [].forEach.call(ft.rows, function (r, k) { if (k < 2) return; puces.innerHTML += "<span><small>" + r.cells[0].textContent + "</small>" + r.cells[1].textContent + "</span>"; r.hidden = true; });
      if (puces.children.length) ft.parentNode.insertBefore(puces, ft.nextSibling);
    }
  }
  // Pages fonctionnalités et usages : sections numérotées
  var f2 = document.querySelector("main.f2:not(.m2) .wrap.narrow");
  if (f2) { var k2 = 0; [].forEach.call(f2.querySelectorAll(":scope > h2"), function (h) { if (h.closest(".faq,.cta-box")) return; k2++; h.setAttribute("data-n", (k2 < 10 ? "0" : "") + k2); h.classList.add("v3-num"); }); }
})();

/* Accessibilité : lien « aller au contenu », premier arrêt de la touche Tab */
(function(){var m=document.querySelector('main');if(!m||document.querySelector('.skip'))return;if(!m.id)m.id='contenu';m.setAttribute('tabindex','-1');var a=document.createElement('a');a.className='skip';a.href='#'+m.id;a.textContent=(document.documentElement.lang||'en').slice(0,2)==='fr'?'Aller au contenu':'Skip to content';a.addEventListener('click',function(e){e.preventDefault();m.focus({preventScroll:true});m.scrollIntoView()});document.body.insertBefore(a,document.body.firstChild)})();
(function(){document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;var b=document.querySelector('.burger[aria-expanded="true"]');if(b){b.click();b.focus();return}var a=document.activeElement;if(a&&a.closest&&a.closest('.menu'))a.blur()})})();
