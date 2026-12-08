(function () {
  try {
    var savedTheme = localStorage.getItem('dblabs_theme');
    var prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    var theme = savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : (prefersLight ? 'light' : 'dark');
    document.documentElement.dataset.theme = theme;

    var savedLang = localStorage.getItem('dblabs_lang');
    var lang = savedLang === 'id' || savedLang === 'en' ? savedLang : 'en';
    document.documentElement.dataset.lang = lang;
    document.documentElement.lang = lang;
  } catch (e) {
    document.documentElement.dataset.theme = 'dark';
    document.documentElement.dataset.lang = 'en';
    document.documentElement.lang = 'en';
  }
})();
