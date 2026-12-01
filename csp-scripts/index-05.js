function syncBrowserTheme(light) {
  var root = document.documentElement;
  var scheme = light ? 'light' : 'dark';
  var color = light ? '#e4e7ef' : '#05060a';
  root.classList.toggle('light-mode', light);
  root.style.colorScheme = scheme;
  root.style.backgroundColor = color;

  var metas = document.querySelectorAll('meta[name="theme-color"]');
  if (metas.length) {
    if (metas[0].content !== color) metas[0].content = color;
    if (metas[0].hasAttribute('media')) metas[0].removeAttribute('media');
    for (var i = 1; i < metas.length; i++) metas[i].remove();
  }
}

(function () {
  var light = false;
  try { light = localStorage.getItem('theme') === 'light'; } catch (e) {}
  if (document.body) document.body.classList.toggle('light-mode', light);
  syncBrowserTheme(light);
}());
