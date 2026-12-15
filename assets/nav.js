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
