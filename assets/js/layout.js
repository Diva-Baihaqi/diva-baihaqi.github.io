(function (root, factory) {
  var exported = factory(root);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
  root.DBLabsLayout = exported;
})(typeof globalThis !== 'undefined' ? globalThis : window, function (root) {
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function buildCommandItems(data, lang) {
    var dict = (data && data.i18n && (data.i18n[lang] || data.i18n.en)) || {};
    var tr = function (k) { return dict[k] || k; };
    var pick = function (obj) {
      if (typeof obj === 'string') return obj;
      return (obj && (obj[lang] || obj.en)) || '';
    };

    var items = [
      { id: 'page-home', group: 'pages', icon: 'home', label: tr('nav.home'), sub: 'index.html', href: 'index.html', keywords: 'home beranda start landing' },
      { id: 'page-about', group: 'pages', icon: 'person', label: tr('nav.about'), sub: 'about.html', href: 'about.html', keywords: 'about tentang bio skills stack' },
      { id: 'page-experience', group: 'pages', icon: 'work', label: tr('nav.experience'), sub: 'experience.html', href: 'experience.html', keywords: 'experience pengalaman career education bps umc' },
      { id: 'page-projects', group: 'pages', icon: 'folder_code', label: tr('nav.projects'), sub: 'projects.html', href: 'projects.html', keywords: 'projects proyek repos github portfolio' },
      { id: 'page-contact', group: 'pages', icon: 'mail', label: tr('nav.contact'), sub: 'contact.html', href: 'contact.html', keywords: 'contact kontak email hire freelance' },
    ];

    (data.projects || []).forEach(function (p) {
      items.push({
        id: 'proj-' + p.slug,
        group: 'projects',
        icon: 'terminal',
        label: pick(p.title),
        sub: p.repoName,
        projectSlug: p.slug,
        href: 'projects.html?project=' + encodeURIComponent(p.slug),
        keywords: [p.repoName, p.primaryLanguage, (p.stack || []).join(' '), pick(p.tagline)].join(' '),
      });
    });

    items.push(
      { id: 'act-theme', group: 'actions', icon: 'contrast', label: tr('cmdk.act.theme'), sub: 'Theme', action: 'toggle-theme', keywords: 'dark light mode theme tema gelap terang' },
      { id: 'act-lang', group: 'actions', icon: 'translate', label: tr('cmdk.act.lang'), sub: 'EN / ID', action: 'toggle-lang', keywords: 'language bahasa english indonesia en id' },
      { id: 'act-email', group: 'actions', icon: 'content_copy', label: tr('cmdk.act.email'), sub: 'Clipboard', action: 'copy-email', keywords: 'email copy gmail diva.babah' },
      { id: 'act-cv', group: 'actions', icon: 'description', label: tr('cmdk.act.cv'), sub: 'resume.html', href: 'resume.html', keywords: 'cv resume pdf print ats' }
    );

    return items;
  }

  function filterCommandItems(items, query) {
    var q = String(query || '').trim().toLowerCase();
    if (!q) return items.slice();
    return items.filter(function (item) {
      var hay = [item.label, item.sub, item.keywords].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  function showToast(message, icon) {
    if (typeof document === 'undefined') return;
    var stack = document.getElementById('toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'toast-stack';
      stack.className = 'toast-stack';
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    var toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML =
      '<span class="material-symbols-outlined text-accent" aria-hidden="true">' +
      escapeHtml(icon || 'check_circle') +
      '</span><span>' +
      escapeHtml(message) +
      '</span>';
    stack.appendChild(toast);
    setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 200ms ease, transform 200ms ease';
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 220);
    }, 3000);
  }

  function copyToClipboard(text, successMsg) {
    var done = function () {
      if (successMsg) showToast(successMsg, 'check_circle');
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        fallbackCopy(text);
        done();
      });
    } else {
      fallbackCopy(text);
      done();
    }
  }

  function fallbackCopy(text) {
    if (typeof document === 'undefined') return;
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }

  function toggleTheme() {
    if (typeof document === 'undefined') return 'dark';
    var next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('dblabs_theme', next); } catch (e) { /* ignore */ }
    syncThemeIcons();
    if (root.DBLabsMotion && typeof root.DBLabsMotion.spinIcon === 'function') {
      document.querySelectorAll('[data-theme-icon]').forEach(function (el) {
        root.DBLabsMotion.spinIcon(el);
      });
    }
    return next;
  }

  function syncThemeIcons() {
    if (typeof document === 'undefined') return;
    var isLight = document.documentElement.dataset.theme === 'light';
    document.querySelectorAll('[data-theme-icon]').forEach(function (el) {
      el.textContent = isLight ? 'dark_mode' : 'light_mode';
    });
  }

  function syncLangPills() {
    if (typeof document === 'undefined' || !root.DBLabsI18n) return;
    var lang = root.DBLabsI18n.getLang();
    document.querySelectorAll('[data-set-lang]').forEach(function (btn) {
      var active = btn.getAttribute('data-set-lang') === lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function renderNavbar(activePage) {
    var mount = document.getElementById('site-nav');
    if (!mount || !root.DBLabsI18n) return;
    var t = root.DBLabsI18n.t;
    var pages = [
      { key: 'home', href: 'index.html', label: t('nav.home') },
      { key: 'about', href: 'about.html', label: t('nav.about') },
      { key: 'experience', href: 'experience.html', label: t('nav.experience') },
      { key: 'projects', href: 'projects.html', label: t('nav.projects') },
      { key: 'contact', href: 'contact.html', label: t('nav.contact') },
    ];

    var linkHtml = pages.map(function (p) {
      var isActive = p.key === activePage;
      return (
        '<a class="nav-link' + (isActive ? ' is-active' : '') + '" href="' + p.href + '"' +
        (isActive ? ' aria-current="page"' : '') + '>' + escapeHtml(p.label) + '</a>'
      );
    }).join('');

    mount.innerHTML =
      '<div class="container nav-inner">' +
        '<a class="brand-link" href="index.html" aria-label="DBLabs. Home">' +
          '<span class="brand-mark" aria-hidden="true">DB</span>' +
          '<span>DBLabs<span class="brand-dot">.</span></span>' +
        '</a>' +
        '<div class="nav-links" role="navigation" aria-label="Primary">' + linkHtml + '</div>' +
        '<div class="nav-actions">' +
          '<button type="button" class="icon-btn nav-cmdk-btn" id="cmdk-trigger" aria-label="' + escapeHtml(t('nav.search')) + '" title="' + escapeHtml(t('nav.search')) + '">' +
            '<span class="material-symbols-outlined" aria-hidden="true">search</span>' +
            '<span class="cmdk-hint">Ctrl+K</span>' +
          '</button>' +
          '<div class="lang-pill" role="group" aria-label="Language">' +
            '<button type="button" data-set-lang="en">EN</button>' +
            '<button type="button" data-set-lang="id">ID</button>' +
          '</div>' +
          '<button type="button" class="icon-btn" id="theme-toggle" aria-label="' + escapeHtml(t('nav.theme')) + '" title="' + escapeHtml(t('nav.theme')) + '">' +
            '<span class="material-symbols-outlined" data-theme-icon aria-hidden="true">light_mode</span>' +
          '</button>' +
          '<a class="btn btn-primary btn-sm nav-cv-desktop" href="resume.html">' +
            '<span class="material-symbols-outlined" aria-hidden="true">description</span>' +
            '<span>' + escapeHtml(t('nav.cv')) + '</span>' +
          '</a>' +
          '<button type="button" class="icon-btn mobile-toggle" id="mobile-menu-btn" aria-expanded="false" aria-controls="mobile-drawer" aria-label="' + escapeHtml(t('nav.menu')) + '">' +
            '<span class="material-symbols-outlined" aria-hidden="true">menu</span>' +
          '</button>' +
        '</div>' +
      '</div>' +
      '<div class="mobile-drawer" id="mobile-drawer">' +
        '<div class="mobile-drawer-links">' + linkHtml + '</div>' +
        '<div class="mobile-drawer-footer">' +
          '<a class="btn btn-primary btn-sm" href="resume.html">' +
            '<span class="material-symbols-outlined" aria-hidden="true">description</span>' +
            '<span>' + escapeHtml(t('nav.cv')) + '</span>' +
          '</a>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="mobile-cmdk-btn">' +
            '<span class="material-symbols-outlined" aria-hidden="true">search</span>' +
            '<span>Ctrl+K</span>' +
          '</button>' +
        '</div>' +
      '</div>';

    syncThemeIcons();
    syncLangPills();

    var themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

    mount.querySelectorAll('[data-set-lang]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        root.DBLabsI18n.setLang(btn.getAttribute('data-set-lang'));
      });
    });

    var mobileBtn = document.getElementById('mobile-menu-btn');
    var drawer = document.getElementById('mobile-drawer');
    if (mobileBtn && drawer) {
      mobileBtn.addEventListener('click', function () {
        var open = drawer.classList.toggle('is-open');
        mobileBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        var icon = mobileBtn.querySelector('.material-symbols-outlined');
        if (icon) icon.textContent = open ? 'close' : 'menu';
      });
    }

    var cmdkTrigger = document.getElementById('cmdk-trigger');
    var mobileCmdk = document.getElementById('mobile-cmdk-btn');
    if (cmdkTrigger) cmdkTrigger.addEventListener('click', openCommandPalette);
    if (mobileCmdk) {
      mobileCmdk.addEventListener('click', function () {
        if (drawer) drawer.classList.remove('is-open');
        openCommandPalette();
      });
    }
    if (root.DBLabsMotion && typeof root.DBLabsMotion.refresh === 'function') {
      root.DBLabsMotion.refresh(mount);
    }
  }

  function renderFooter() {
    var mount = document.getElementById('site-footer');
    if (!mount || !root.DBLabsData || !root.DBLabsI18n) return;
    var data = root.DBLabsData.PORTFOLIO_DATA;
    var t = root.DBLabsI18n.t;
    var socials = data.profile.socials;

    mount.innerHTML =
      '<div class="container">' +
        '<div class="footer-grid">' +
          '<div>' +
            '<a class="brand-link" href="index.html">' +
              '<span class="brand-mark" aria-hidden="true">DB</span>' +
              '<span>DBLabs<span class="brand-dot">.</span></span>' +
            '</a>' +
            '<p style="margin-top:0.85rem;max-width:38ch;font-size:0.92rem;">' + escapeHtml(t('footer.tagline')) + '</p>' +
            '<div style="margin-top:0.9rem;">' +
              '<span class="badge badge-live"><span class="status-dot" aria-hidden="true"></span>' + escapeHtml(t('hero.status')) + '</span>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<div class="footer-heading">' + escapeHtml(t('footer.nav')) + '</div>' +
            '<ul class="footer-list">' +
              '<li><a href="index.html">' + escapeHtml(t('nav.home')) + '</a></li>' +
              '<li><a href="about.html">' + escapeHtml(t('nav.about')) + '</a></li>' +
              '<li><a href="experience.html">' + escapeHtml(t('nav.experience')) + '</a></li>' +
              '<li><a href="projects.html">' + escapeHtml(t('nav.projects')) + '</a></li>' +
              '<li><a href="contact.html">' + escapeHtml(t('nav.contact')) + '</a></li>' +
              '<li><a href="resume.html">' + escapeHtml(t('nav.cv')) + '</a></li>' +
            '</ul>' +
          '</div>' +
          '<div>' +
            '<div class="footer-heading">' + escapeHtml(t('footer.connect')) + '</div>' +
            '<ul class="footer-list">' +
              '<li><a href="mailto:' + escapeHtml(data.profile.email) + '">' + escapeHtml(data.profile.email) + '</a></li>' +
              '<li><a href="' + escapeHtml(socials.github) + '" target="_blank" rel="noopener noreferrer">GitHub (@Diva-Baihaqi)</a></li>' +
              '<li><a href="' + escapeHtml(socials.linkedin) + '" target="_blank" rel="noopener noreferrer">LinkedIn (diva-baihaqi)</a></li>' +
              '<li><a href="' + escapeHtml(socials.x) + '" target="_blank" rel="noopener noreferrer">X / Twitter (@divdev__)</a></li>' +
              '<li><a href="' + escapeHtml(socials.linktree) + '" target="_blank" rel="noopener noreferrer">Linktree (divdev_)</a></li>' +
            '</ul>' +
          '</div>' +
        '</div>' +
        '<div class="footer-bottom">' +
          '<span>' + escapeHtml(t('footer.rights')) + '</span>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="back-to-top">' +
            '<span class="material-symbols-outlined" aria-hidden="true">arrow_upward</span>' +
            '<span>' + escapeHtml(t('footer.top')) + '</span>' +
          '</button>' +
        '</div>' +
      '</div>';

    var topBtn = document.getElementById('back-to-top');
    if (topBtn) {
      topBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /* Command Palette */
  var cmdkState = { open: false, selectedIndex: 0, filtered: [], lastFocus: null };

  function ensureCommandPaletteDom() {
    var existing = document.getElementById('cmdk-backdrop');
    if (existing) return existing;
    var el = document.createElement('div');
    el.id = 'cmdk-backdrop';
    el.className = 'cmdk-backdrop';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Command Palette');
    el.innerHTML =
      '<div class="cmdk-panel">' +
        '<div class="cmdk-input-wrap">' +
          '<span class="material-symbols-outlined text-accent" aria-hidden="true">search</span>' +
          '<input id="cmdk-input" class="cmdk-input" type="text" autocomplete="off" spellcheck="false" />' +
          '<button type="button" class="icon-btn" id="cmdk-close" aria-label="Close"><span class="material-symbols-outlined" aria-hidden="true">close</span></button>' +
        '</div>' +
        '<div class="cmdk-list" id="cmdk-list" role="listbox"></div>' +
        '<div class="cmdk-foot">' +
          '<span id="cmdk-foot-hint"></span>' +
          '<span>DBLabs.</span>' +
        '</div>' +
      '</div>';
    document.body.appendChild(el);

    el.addEventListener('click', function (e) {
      if (e.target === el) closeCommandPalette();
    });
    document.getElementById('cmdk-close').addEventListener('click', closeCommandPalette);
    document.getElementById('cmdk-input').addEventListener('input', function (e) {
      cmdkState.selectedIndex = 0;
      renderCommandList(e.target.value);
    });
    return el;
  }

  function renderCommandList(query) {
    if (!root.DBLabsData || !root.DBLabsI18n) return;
    var data = root.DBLabsData.PORTFOLIO_DATA;
    var lang = root.DBLabsI18n.getLang();
    var t = root.DBLabsI18n.t;
    var input = document.getElementById('cmdk-input');
    var hint = document.getElementById('cmdk-foot-hint');
    var listEl = document.getElementById('cmdk-list');
    if (input) input.setAttribute('placeholder', t('cmdk.placeholder'));
    if (hint) hint.textContent = t('cmdk.foot.hint');

    var all = buildCommandItems(data, lang);
    var filtered = filterCommandItems(all, query);
    cmdkState.filtered = filtered;
    if (cmdkState.selectedIndex >= filtered.length) cmdkState.selectedIndex = 0;

    if (!filtered.length) {
      listEl.innerHTML = '<div style="padding:1.5rem;text-align:center;color:var(--text-muted);font-size:0.9rem;">' + escapeHtml(t('cmdk.empty')) + '</div>';
      return;
    }

    var groups = ['pages', 'projects', 'actions'];
    var groupLabels = {
      pages: t('cmdk.group.pages'),
      projects: t('cmdk.group.projects'),
      actions: t('cmdk.group.actions'),
    };
    var html = '';
    var flatIdx = 0;

    groups.forEach(function (g) {
      var groupItems = filtered.filter(function (x) { return x.group === g; });
      if (!groupItems.length) return;
      html += '<div class="cmdk-group-label">' + escapeHtml(groupLabels[g]) + '</div>';
      groupItems.forEach(function (item) {
        var idx = flatIdx++;
        var sel = idx === cmdkState.selectedIndex ? ' is-selected' : '';
        html +=
          '<button type="button" class="cmdk-item' + sel + '" data-cmdk-idx="' + idx + '" role="option">' +
            '<span class="cmdk-item-left">' +
              '<span class="material-symbols-outlined" aria-hidden="true">' + escapeHtml(item.icon) + '</span>' +
              '<span>' + escapeHtml(item.label) + '</span>' +
            '</span>' +
            '<span class="cmdk-item-sub">' + escapeHtml(item.sub) + '</span>' +
          '</button>';
      });
    });

    listEl.innerHTML = html;
    listEl.querySelectorAll('[data-cmdk-idx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        executeCommandItem(cmdkState.filtered[Number(btn.getAttribute('data-cmdk-idx'))]);
      });
    });
  }

  function executeCommandItem(item) {
    if (!item) return;
    closeCommandPalette();
    if (item.action === 'toggle-theme') {
      toggleTheme();
      return;
    }
    if (item.action === 'toggle-lang') {
      var next = root.DBLabsI18n.getLang() === 'en' ? 'id' : 'en';
      root.DBLabsI18n.setLang(next);
      return;
    }
    if (item.action === 'copy-email') {
      var email = root.DBLabsData.PORTFOLIO_DATA.profile.email;
      copyToClipboard(email, root.DBLabsI18n.t('contact.copied'));
      return;
    }
    if (item.projectSlug && root.DBLabsProjects && typeof root.DBLabsProjects.openModal === 'function') {
      root.DBLabsProjects.openModal(item.projectSlug);
      return;
    }
    if (item.href) {
      window.location.href = item.href;
    }
  }

  function openCommandPalette() {
    if (typeof document === 'undefined') return;
    var el = ensureCommandPaletteDom();
    cmdkState.lastFocus = document.activeElement;
    cmdkState.open = true;
    cmdkState.selectedIndex = 0;
    el.classList.add('is-open');
    var input = document.getElementById('cmdk-input');
    input.value = '';
    renderCommandList('');
    setTimeout(function () { input.focus(); }, 20);
  }

  function closeCommandPalette() {
    var el = document.getElementById('cmdk-backdrop');
    if (!el) return;
    cmdkState.open = false;
    el.classList.remove('is-open');
    if (cmdkState.lastFocus && typeof cmdkState.lastFocus.focus === 'function') {
      cmdkState.lastFocus.focus();
    }
  }

  function bindGlobalShortcuts() {
    if (typeof document === 'undefined') return;
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (cmdkState.open) closeCommandPalette();
        else openCommandPalette();
        return;
      }
      if (!cmdkState.open) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeCommandPalette();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (cmdkState.filtered.length) {
          cmdkState.selectedIndex = (cmdkState.selectedIndex + 1) % cmdkState.filtered.length;
          renderCommandList(document.getElementById('cmdk-input').value);
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (cmdkState.filtered.length) {
          cmdkState.selectedIndex = (cmdkState.selectedIndex - 1 + cmdkState.filtered.length) % cmdkState.filtered.length;
          renderCommandList(document.getElementById('cmdk-input').value);
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        executeCommandItem(cmdkState.filtered[cmdkState.selectedIndex]);
      }
    });
  }

  function initLayout(activePage) {
    renderNavbar(activePage);
    renderFooter();
    bindGlobalShortcuts();
    if (typeof document !== 'undefined') {
      document.addEventListener('dblabs:langchange', function () {
        renderNavbar(activePage);
        renderFooter();
        if (cmdkState.open) {
          renderCommandList(document.getElementById('cmdk-input').value);
        }
      });
    }
  }

  return {
    escapeHtml: escapeHtml,
    buildCommandItems: buildCommandItems,
    filterCommandItems: filterCommandItems,
    showToast: showToast,
    copyToClipboard: copyToClipboard,
    toggleTheme: toggleTheme,
    openCommandPalette: openCommandPalette,
    closeCommandPalette: closeCommandPalette,
    initLayout: initLayout,
  };
});
