// Applique le thème (clair/sombre) et le style (gaming/élégant) avant l'affichage, pour éviter un flash.
(function () {
  try {
    var d = document.documentElement;
    var t = localStorage.getItem('theme');
    if (t !== 'light' && t !== 'dark') t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    d.dataset.theme = t;
    var s = localStorage.getItem('skin');
    d.dataset.skin = s === 'elegant' ? 'elegant' : 'gx';
  } catch (e) {}
})();
