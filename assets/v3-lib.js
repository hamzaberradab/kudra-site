// Kudra — bibliothèque d'exercices 3.0 : recherche, filtres et cartes. Rien n'est envoyé.
(function () {
  var lists = [].slice.call(document.querySelectorAll("ul.ex-list")); if (!lists.length) return;
  var fr = document.documentElement.lang === "fr";
  var L = fr ? { ph: "Chercher un exercice (ex. développé, curl, squat)", all: "Tout", eq: "Tout le matériel", n1: " exercice", n: " exercices", none: "Aucun exercice ne correspond. Essaie un autre mot.", vid: "Vidéo" }
             : { ph: "Search an exercise (e.g. bench, curl, squat)", all: "All", eq: "All equipment", n1: " exercise", n: " exercises", none: "No exercise matches. Try another word.", vid: "Video" };
  var norm = function (s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); };
  var groups = [], eqs = {};
  lists.forEach(function (ul) {
    var h = ul.previousElementSibling; if (!h || h.tagName !== "H2") return;
    var g = h.textContent.trim(); groups.push({ g: g, h: h, ul: ul });
    ul.classList.add("v3-grid");
    [].forEach.call(ul.children, function (li) {
      var a = li.querySelector("a"), e = li.querySelector(".muted"); if (!a) return;
      var eq = e ? e.textContent.trim() : "";
      li.dataset.g = g; li.dataset.e = eq; li.dataset.q = norm(a.textContent + " " + g + " " + eq);
      if (eq) eqs[eq] = 1;
      li.addEventListener("click", function (ev) { if (ev.target.tagName !== "A") a.click(); });
    });
  });
  var bar = document.createElement("div"); bar.className = "v3-lib";
  bar.innerHTML = '<input type="search" class="v3-q" placeholder="' + L.ph + '" aria-label="' + L.ph + '" autocomplete="off">' +
    '<div class="v3-chips" data-f="g"><button type="button" class="on" data-v="">' + L.all + "</button>" + groups.map(function (x) { return '<button type="button" data-v="' + x.g + '">' + x.g + "</button>"; }).join("") + "</div>" +
    '<div class="v3-chips v3-eq" data-f="e"><button type="button" class="on" data-v="">' + L.eq + "</button>" + Object.keys(eqs).sort().map(function (x) { return '<button type="button" data-v="' + x + '">' + x + "</button>"; }).join("") + "</div>" +
    '<p class="v3-count" aria-live="polite"></p><p class="v3-none" hidden>' + L.none + "</p>";
  groups[0].h.parentNode.insertBefore(bar, groups[0].h);
  var sel = { g: "", e: "", q: "" };
  function apply() {
    var n = 0;
    groups.forEach(function (x) {
      var vis = 0;
      [].forEach.call(x.ul.children, function (li) {
        var ok = (!sel.g || li.dataset.g === sel.g) && (!sel.e || li.dataset.e === sel.e) && (!sel.q || li.dataset.q.indexOf(sel.q) > -1);
        li.hidden = !ok; if (ok) vis++;
      });
      x.h.hidden = x.ul.hidden = !vis; n += vis;
    });
    bar.querySelector(".v3-count").textContent = n + (n > 1 ? L.n : L.n1);
    bar.querySelector(".v3-none").hidden = n > 0;
  }
  bar.querySelector(".v3-q").addEventListener("input", function () { sel.q = norm(this.value.trim()); apply(); });
  [].forEach.call(bar.querySelectorAll(".v3-chips"), function (c) {
    c.addEventListener("click", function (ev) {
      var b = ev.target.closest("button"); if (!b) return;
      [].forEach.call(c.children, function (x) { x.classList.toggle("on", x === b); });
      sel[c.dataset.f] = b.dataset.v; apply();
    });
  });
  apply();
})();
