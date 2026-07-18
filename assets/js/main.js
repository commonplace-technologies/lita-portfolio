(function () {
  var root = document.documentElement;
  var btn = document.getElementById('theme-toggle');
  if (!btn) return;

  function currentlyDark() {
    var stored = root.getAttribute('data-theme');
    if (stored) return stored === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function syncLabel() {
    btn.textContent = currentlyDark() ? 'Light' : 'Dark';
  }

  btn.addEventListener('click', function () {
    var next = currentlyDark() ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    syncLabel();
  });

  var stored = localStorage.getItem('theme');
  if (stored) root.setAttribute('data-theme', stored);
  syncLabel();
})();
