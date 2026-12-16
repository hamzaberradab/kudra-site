// Kudra — menu des pages (déroulants et menu mobile). Aucune donnée envoyée nulle part.
(function () {
  var menus = Array.prototype.slice.call(document.querySelectorAll(".menu"));
  menus.forEach(function (m) {
    var b = m.querySelector(".menu-b");
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      var ouvert = m.classList.toggle("open");
      b.setAttribute("aria-expanded", String(ouvert));
      menus.forEach(function (o) { if (o !== m) o.classList.remove("open"); });
    });
  });
  document.addEventListener("click", function () { menus.forEach(function (m) { m.classList.remove("open"); }); });
  var burger = document.querySelector(".burger"), sheet = document.querySelector(".sheet");
  if (burger && sheet) {
    burger.addEventListener("click", function () { sheet.hidden = !sheet.hidden; burger.setAttribute("aria-expanded", String(!sheet.hidden)); });
    sheet.addEventListener("click", function (e) { if (e.target.closest("a")) { sheet.hidden = true; burger.setAttribute("aria-expanded", "false"); } });
  }
})();

/* Bandeau temporaire (16/12/2026) : app pas encore distribuée dans l'Union européenne. À retirer dès que la fiche App Store française répond. */
(function(){if(document.documentElement.lang!=="fr")return;var t=document.querySelector("header.top");if(!t||document.getElementById("ue-info"))return;var b=document.createElement("div");b.id="ue-info";b.setAttribute("role","status");b.style.cssText="background:#C6F432;color:#0A0A0A;font-size:13.5px;line-height:1.35;font-weight:600;text-align:center;padding:8px 14px";b.textContent="Kudra arrive très bientôt en France et dans l'Union européenne. Déjà disponible au Canada, en Suisse, au Maroc, au Royaume-Uni et aux États-Unis.";t.parentNode.insertBefore(b,t);})();
