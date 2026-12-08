(function (root, factory) {
  var exported = factory(root);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
  root.DBLabsI18n = exported;
})(typeof globalThis !== 'undefined' ? globalThis : window, function (root) {
  function resolveTranslation(dict, lang, key) {
    if (!dict) return key;
    var active = lang === 'id' ? 'id' : 'en';
    if (dict[active] && Object.prototype.hasOwnProperty.call(dict[active], key)) {
      return dict[active][key];
    }
    if (dict.en && Object.prototype.hasOwnProperty.call(dict.en, key)) {
      return dict.en[key];
    }
    return key;
  }

  function pick(localized, lang) {
    if (localized == null) return '';
    if (typeof localized === 'string') return localized;
    var active = lang === 'id' ? 'id' : 'en';
    return localized[active] != null ? localized[active] : (localized.en != null ? localized.en : '');
  }

  function getLang() {
    if (typeof document !== 'undefined' && document.documentElement) {
      var l = document.documentElement.dataset.lang;
      if (l === 'id' || l === 'en') return l;
    }
    return 'en';
  }

  function t(key, langOverride) {
    var data = root.DBLabsData && root.DBLabsData.PORTFOLIO_DATA;
    var lang = langOverride || getLang();
    return resolveTranslation(data ? data.i18n : null, lang, key);
  }

  function applyTranslations(container) {
    if (typeof document === 'undefined') return;
    var scope = container || document;
    var lang = getLang();

    scope.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'), lang);
    });
    scope.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder'), lang));
    });
    scope.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'), lang));
    });
  }

  function setLang(nextLang) {
    var lang = nextLang === 'id' ? 'id' : 'en';
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.lang = lang;
      document.documentElement.lang = lang;
    }
    try {
      localStorage.setItem('dblabs_lang', lang);
    } catch (e) {
      /* ignore storage errors */
    }
    applyTranslations();
    if (typeof document !== 'undefined' && typeof CustomEvent !== 'undefined') {
      document.dispatchEvent(new CustomEvent('dblabs:langchange', { detail: { lang: lang } }));
    }
    return lang;
  }

  return {
    resolveTranslation: resolveTranslation,
    pick: pick,
    getLang: getLang,
    setLang: setLang,
    t: t,
    applyTranslations: applyTranslations,
  };
});
