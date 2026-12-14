(function () {
  var box = document.querySelector('.ex-filters'); if (!box) return;
  box.hidden = false;
  var sel = { g: '', m: '' };
  function apply() {
    var n = 0;
    document.querySelectorAll('.ex-list li').forEach(function (li) {
      var ok = (!sel.g || li.dataset.g === sel.g) && (!sel.m || li.dataset.m === sel.m);
      li.hidden = !ok; if (ok) n++;
    });
    document.querySelectorAll('.ex-group').forEach(function (s) { s.hidden = !s.querySelector('li:not([hidden])'); });
    box.querySelector('.ex-count').textContent = n + (n > 1 ? ' exercices' : ' exercice');
  }
  box.querySelectorAll('.chips').forEach(function (c) {
    c.addEventListener('click', function (ev) {
      var b = ev.target.closest('.fchip'); if (!b) return;
      c.querySelectorAll('.fchip').forEach(function (x) { x.classList.toggle('on', x === b); });
      sel[c.dataset.f] = b.dataset.v; apply();
    });
  });
  apply();
})();
