(function (root, factory) {
  var exported = factory(root);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
  root.DBLabsProjects = exported;
})(typeof globalThis !== 'undefined' ? globalThis : window, function (root) {
  function pickText(val, lang) {
    if (val == null) return '';
    if (typeof val === 'string') return val;
    var active = lang === 'id' ? 'id' : 'en';
    return val[active] != null ? val[active] : (val.en || '');
  }

  function filterProjects(items, options) {
    var opts = options || {};
    var category = opts.category || 'all';
    var query = String(opts.query || '').trim().toLowerCase();
    var lang = opts.lang || 'en';

    return (items || []).filter(function (p) {
      var catOk = category === 'all' || (Array.isArray(p.categories) && p.categories.indexOf(category) !== -1);
      if (!catOk) return false;
      if (!query) return true;
      var haystack = [
        p.repoName,
        p.primaryLanguage,
        pickText(p.title, lang),
        pickText(p.tagline, lang),
        pickText(p.summary, lang),
        (p.stack || []).join(' '),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.indexOf(query) !== -1;
    });
  }

  function filterForks(items, query, lang) {
    var q = String(query || '').trim().toLowerCase();
    if (!q) return (items || []).slice();
    return (items || []).filter(function (f) {
      var haystack = [
        f.repoName,
        pickText(f.topic, lang),
        pickText(f.description, lang),
        (f.tags || []).join(' '),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.indexOf(q) !== -1;
    });
  }

  function getProjectBySlug(items, slug) {
    if (!slug) return null;
    var target = String(slug).toLowerCase();
    for (var i = 0; i < (items || []).length; i++) {
      if (items[i].slug.toLowerCase() === target) return items[i];
    }
    return null;
  }

  function extractProjectSlugFromSearch(search) {
    if (!search) return null;
    try {
      var params = new URLSearchParams(search);
      var slug = params.get('project');
      return slug ? slug.trim() : null;
    } catch (e) {
      return null;
    }
  }

  function statusBadgeClass(status) {
    if (status === 'live' || status === 'flagship') return 'badge badge-live';
    if (status === 'open-source') return 'badge badge-info';
    return 'badge';
  }

  function statusLabel(status, lang) {
    var map = {
      flagship: { en: 'Flagship', id: 'Unggulan' },
      live: { en: 'Live Demo', id: 'Demo Aktif' },
      completed: { en: 'Completed', id: 'Selesai' },
      'open-source': { en: 'Open Source', id: 'Open Source' },
    };
    return pickText(map[status] || { en: status, id: status }, lang);
  }

  function buildProjectCardHtml(p, lang) {
    var esc = root.DBLabsLayout.escapeHtml;
    var t = root.DBLabsI18n.t;
    var cover = p.screenshots[0];
    var stackTags = p.stack.slice(0, 4).map(function (s) {
      return '<span class="tag">' + esc(s) + '</span>';
    }).join('');
    var extraCount = p.stack.length > 4 ? '<span class="tag tag-accent">+' + (p.stack.length - 4) + '</span>' : '';

    var liveLink = p.liveUrl
      ? '<a class="text-link" href="' + esc(p.liveUrl) + '" target="_blank" rel="noopener noreferrer">' +
          '<span class="material-symbols-outlined" aria-hidden="true">open_in_new</span>' +
          '<span>' + esc(t('projects.card.demo')) + '</span>' +
        '</a>'
      : '';

    return (
      '<article class="card card-interactive tilt-card project-card">' +
        '<div class="project-media" data-open-project="' + esc(p.slug) + '" role="button" tabindex="0" aria-label="' + esc(pickText(p.title, lang)) + '">' +
          '<img src="' + esc(cover.src) + '" alt="' + esc(pickText(cover.caption, lang)) + '" loading="lazy" />' +
          '<div class="project-media-badges">' +
            '<span class="' + statusBadgeClass(p.status) + '">' + esc(statusLabel(p.status, lang)) + '</span>' +
            '<span class="badge">' + esc(p.year) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="project-body">' +
          '<div class="project-header-row">' +
            '<h3 class="project-title">' + esc(pickText(p.title, lang)) + '</h3>' +
          '</div>' +
          '<div class="project-meta-row">' +
            '<span class="project-meta-item"><span class="material-symbols-outlined" style="font-size:1rem;" aria-hidden="true">code</span>' + esc(p.primaryLanguage) + '</span>' +
            '<span class="project-meta-item"><span class="material-symbols-outlined" style="font-size:1rem;" aria-hidden="true">star</span><span data-repo-stars="' + esc(p.repoName) + '">' + esc(p.stars) + '</span></span>' +
          '</div>' +
          '<p class="project-summary">' + esc(pickText(p.tagline, lang)) + '</p>' +
          '<div class="tag-list">' + stackTags + extraCount + '</div>' +
          '<div class="project-footer">' +
            '<button type="button" class="btn btn-primary btn-sm" data-open-project="' + esc(p.slug) + '">' +
              '<span class="material-symbols-outlined" aria-hidden="true">visibility</span>' +
              '<span>' + esc(t('projects.card.case')) + '</span>' +
            '</button>' +
            '<div class="project-links">' +
              '<a class="text-link" href="' + esc(p.githubUrl) + '" target="_blank" rel="noopener noreferrer">' +
                '<span class="material-symbols-outlined" aria-hidden="true">code</span>' +
                '<span>' + esc(t('projects.card.github')) + '</span>' +
              '</a>' +
              liveLink +
            '</div>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function buildForkCardHtml(f, lang) {
    var esc = root.DBLabsLayout.escapeHtml;
    var t = root.DBLabsI18n.t;
    var tags = f.tags.map(function (tg) { return '<span class="tag">' + esc(tg) + '</span>'; }).join('');
    return (
      '<article class="card card-interactive card-pad" style="display:flex;flex-direction:column;gap:0.85rem;">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.75rem;">' +
          '<div>' +
            '<h3 style="font-size:1.12rem;">' + esc(f.repoName) + '</h3>' +
            '<div class="mono text-accent" style="font-size:0.76rem;margin-top:0.2rem;">' + esc(pickText(f.topic, lang)) + '</div>' +
          '</div>' +
          '<span class="badge badge-info">Fork</span>' +
        '</div>' +
        '<p style="font-size:0.92rem;flex:1 1 auto;">' + esc(pickText(f.description, lang)) + '</p>' +
        '<div class="tag-list">' + tags + '</div>' +
        '<div style="padding-top:0.75rem;border-top:1px solid var(--border-subtle);">' +
          '<a class="text-link" href="' + esc(f.githubUrl) + '" target="_blank" rel="noopener noreferrer">' +
            '<span class="material-symbols-outlined" aria-hidden="true">open_in_new</span>' +
            '<span>' + esc(t('projects.forks.open')) + '</span>' +
          '</a>' +
        '</div>' +
      '</article>'
    );
  }

  /* Case Study Modal + Screenshot Lightbox */
  var modalState = { slug: null, shotIndex: 0, lastFocus: null };

  function ensureModalDom() {
    if (document.getElementById('case-study-modal')) return;
    var modal = document.createElement('div');
    modal.id = 'case-study-modal';
    modal.className = 'modal-backdrop';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = '<div class="modal-dialog" id="case-study-dialog"></div>';
    document.body.appendChild(modal);

    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });

    var lb = document.createElement('div');
    lb.id = 'screenshot-lightbox';
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Screenshot preview');
    lb.innerHTML =
      '<button type="button" class="icon-btn lightbox-close" id="lightbox-close" aria-label="Close"><span class="material-symbols-outlined" aria-hidden="true">close</span></button>' +
      '<img id="lightbox-img" src="" alt="" />' +
      '<div class="lightbox-caption" id="lightbox-caption"></div>';
    document.body.appendChild(lb);

    lb.addEventListener('click', function (e) {
      if (e.target === lb) closeLightbox();
    });
    document.getElementById('lightbox-close').addEventListener('click', closeLightbox);

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var lbEl = document.getElementById('screenshot-lightbox');
      if (lbEl && lbEl.classList.contains('is-open')) {
        closeLightbox();
      } else if (modalState.slug) {
        closeModal();
      }
    });
  }

  function openLightbox(src, caption) {
    var lb = document.getElementById('screenshot-lightbox');
    if (!lb) return;
    document.getElementById('lightbox-img').src = src;
    document.getElementById('lightbox-img').alt = caption;
    document.getElementById('lightbox-caption').textContent = caption;
    lb.classList.add('is-open');
  }

  function closeLightbox() {
    var lb = document.getElementById('screenshot-lightbox');
    if (lb) lb.classList.remove('is-open');
  }

  function renderModalContent() {
    if (!modalState.slug || !root.DBLabsData || !root.DBLabsI18n || !root.DBLabsLayout) return;
    var project = getProjectBySlug(root.DBLabsData.PORTFOLIO_DATA.projects, modalState.slug);
    if (!project) return;
    var lang = root.DBLabsI18n.getLang();
    var t = root.DBLabsI18n.t;
    var esc = root.DBLabsLayout.escapeHtml;
    var activeShot = project.screenshots[modalState.shotIndex] || project.screenshots[0];

    var thumbsHtml = project.screenshots.length > 1
      ? '<div class="modal-thumbs">' +
          project.screenshots.map(function (s, idx) {
            var active = idx === modalState.shotIndex ? ' is-active' : '';
            return (
              '<button type="button" class="modal-thumb' + active + '" data-shot-idx="' + idx + '" aria-label="' + esc(pickText(s.caption, lang)) + '">' +
                '<img src="' + esc(s.src) + '" alt="' + esc(pickText(s.caption, lang)) + '" />' +
              '</button>'
            );
          }).join('') +
        '</div>'
      : '';

    var metricsHtml = (project.metrics || []).map(function (m) {
      return (
        '<div class="modal-metric-box">' +
          '<div class="modal-metric-val">' + esc(m.value) + '</div>' +
          '<div class="modal-metric-lbl">' + esc(pickText(m.label, lang)) + '</div>' +
        '</div>'
      );
    }).join('');

    var featuresHtml = (pickText(project.features, lang) || []).map(function (f) {
      return '<li>' + esc(f) + '</li>';
    }).join('');

    var stackHtml = project.stack.map(function (s) {
      return '<span class="tag tag-accent">' + esc(s) + '</span>';
    }).join('');

    var liveBtn = project.liveUrl
      ? '<a class="btn btn-secondary btn-sm" href="' + esc(project.liveUrl) + '" target="_blank" rel="noopener noreferrer">' +
          '<span class="material-symbols-outlined" aria-hidden="true">open_in_new</span>' +
          '<span>' + esc(t('projects.card.demo')) + '</span>' +
        '</a>'
      : '';

    var dialog = document.getElementById('case-study-dialog');
    dialog.innerHTML =
      '<div class="modal-head">' +
        '<div>' +
          '<div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.25rem;">' +
            '<span class="' + statusBadgeClass(project.status) + '">' + esc(statusLabel(project.status, lang)) + '</span>' +
            '<span class="mono text-muted" style="font-size:0.76rem;">' + esc(project.repoName) + ' · ' + esc(project.year) + '</span>' +
          '</div>' +
          '<h2 style="font-size:1.35rem;">' + esc(pickText(project.title, lang)) + '</h2>' +
        '</div>' +
        '<button type="button" class="icon-btn" id="modal-close-btn" aria-label="' + esc(t('modal.close')) + '">' +
          '<span class="material-symbols-outlined" aria-hidden="true">close</span>' +
        '</button>' +
      '</div>' +
      '<div class="modal-content">' +
        '<div>' +
          '<div class="modal-gallery-main" id="modal-zoom-trigger">' +
            '<img class="modal-img-swap" src="' + esc(activeShot.src) + '" alt="' + esc(pickText(activeShot.caption, lang)) + '" />' +
            '<span class="modal-zoom-pill"><span class="material-symbols-outlined" style="font-size:1rem;" aria-hidden="true">zoom_in</span>' + esc(t('modal.zoom')) + '</span>' +
          '</div>' +
          '<div class="mono text-muted" style="font-size:0.78rem;margin-top:0.5rem;">' + esc(pickText(activeShot.caption, lang)) + '</div>' +
          (thumbsHtml ? '<div style="margin-top:0.75rem;">' + thumbsHtml + '</div>' : '') +
        '</div>' +
        '<p style="font-size:0.98rem;color:var(--text-primary);">' + esc(pickText(project.summary, lang)) + '</p>' +
        '<div class="modal-metrics">' + metricsHtml + '</div>' +
        '<div class="modal-ps-grid">' +
          '<div class="modal-ps-card"><h4>' + esc(t('modal.problem')) + '</h4><p style="font-size:0.9rem;">' + esc(pickText(project.problem, lang)) + '</p></div>' +
          '<div class="modal-ps-card"><h4>' + esc(t('modal.solution')) + '</h4><p style="font-size:0.9rem;">' + esc(pickText(project.solution, lang)) + '</p></div>' +
        '</div>' +
        '<div>' +
          '<h3 style="font-size:1.05rem;margin-bottom:0.6rem;">' + esc(t('modal.features')) + '</h3>' +
          '<ul class="modal-feature-list">' + featuresHtml + '</ul>' +
        '</div>' +
        '<div>' +
          '<h3 style="font-size:1.05rem;margin-bottom:0.6rem;">' + esc(t('modal.stack')) + '</h3>' +
          '<div class="tag-list">' + stackHtml + '</div>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:0.75rem;padding-top:1rem;border-top:1px solid var(--border-subtle);">' +
          '<a class="btn btn-primary btn-sm" href="' + esc(project.githubUrl) + '" target="_blank" rel="noopener noreferrer">' +
            '<span class="material-symbols-outlined" aria-hidden="true">code</span>' +
            '<span>' + esc(t('projects.card.github')) + ' — ' + esc(project.repoName) + '</span>' +
          '</a>' +
          liveBtn +
        '</div>' +
      '</div>';

    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
    document.getElementById('modal-zoom-trigger').addEventListener('click', function () {
      openLightbox(activeShot.src, pickText(activeShot.caption, lang));
    });
    dialog.querySelectorAll('[data-shot-idx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        modalState.shotIndex = Number(btn.getAttribute('data-shot-idx'));
        renderModalContent();
      });
    });
  }

  function openModal(slug) {
    if (typeof document === 'undefined' || !root.DBLabsData) return;
    var project = getProjectBySlug(root.DBLabsData.PORTFOLIO_DATA.projects, slug);
    if (!project) return;
    ensureModalDom();
    modalState.lastFocus = document.activeElement;
    modalState.slug = project.slug;
    modalState.shotIndex = 0;
    renderModalContent();
    var backdrop = document.getElementById('case-study-modal');
    backdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    var closeBtn = document.getElementById('modal-close-btn');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    var backdrop = document.getElementById('case-study-modal');
    if (backdrop) backdrop.classList.remove('is-open');
    document.body.style.overflow = '';
    modalState.slug = null;
    if (modalState.lastFocus && typeof modalState.lastFocus.focus === 'function') {
      modalState.lastFocus.focus();
    }
  }

  function bindCardTriggers(container) {
    if (!container) return;
    container.querySelectorAll('[data-open-project]').forEach(function (el) {
      var slug = el.getAttribute('data-open-project');
      el.addEventListener('click', function () { openModal(slug); });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal(slug);
        }
      });
    });
  }

  function initFeatured() {
    var mount = document.getElementById('featured-projects-grid');
    if (!mount || !root.DBLabsData || !root.DBLabsI18n) return;
    var render = function () {
      var lang = root.DBLabsI18n.getLang();
      var featured = root.DBLabsData.PORTFOLIO_DATA.projects.filter(function (p) { return p.featured; });
      mount.innerHTML = featured.map(function (p) { return buildProjectCardHtml(p, lang); }).join('');
      bindCardTriggers(mount);
      if (root.DBLabsMotion && typeof root.DBLabsMotion.refresh === 'function') {
        root.DBLabsMotion.refresh(mount);
      }
      if (modalState.slug) renderModalContent();
    };
    render();
    document.addEventListener('dblabs:langchange', render);
  }

  function initCatalog() {
    var grid = document.getElementById('projects-catalog-grid');
    if (!grid || !root.DBLabsData || !root.DBLabsI18n) return;

    var state = { tab: 'original', category: 'all', query: '' };
    var searchInput = document.getElementById('projects-search');
    var chipsWrap = document.getElementById('projects-filter-chips');
    var forksNote = document.getElementById('forks-note-bar');
    var origCount = document.getElementById('tab-count-original');
    var forkCount = document.getElementById('tab-count-forks');

    if (origCount) origCount.textContent = String(root.DBLabsData.PORTFOLIO_DATA.projects.length);
    if (forkCount) forkCount.textContent = String(root.DBLabsData.PORTFOLIO_DATA.forks.length);

    function render() {
      var lang = root.DBLabsI18n.getLang();
      var t = root.DBLabsI18n.t;
      var esc = root.DBLabsLayout.escapeHtml;

      document.querySelectorAll('[data-source-tab]').forEach(function (btn) {
        var active = btn.getAttribute('data-source-tab') === state.tab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      if (chipsWrap) chipsWrap.style.display = state.tab === 'original' ? 'flex' : 'none';
      if (forksNote) forksNote.style.display = state.tab === 'forks' ? 'block' : 'none';

      document.querySelectorAll('[data-category-filter]').forEach(function (chip) {
        chip.classList.toggle('is-active', chip.getAttribute('data-category-filter') === state.category);
      });

      if (state.tab === 'original') {
        var list = filterProjects(root.DBLabsData.PORTFOLIO_DATA.projects, {
          category: state.category,
          query: state.query,
          lang: lang,
        });
        if (!list.length) {
          grid.className = '';
          grid.innerHTML =
            '<div class="card empty-state">' +
              '<span class="material-symbols-outlined text-accent" style="font-size:2.2rem;" aria-hidden="true">search_off</span>' +
              '<h3>' + esc(t('projects.empty.title')) + '</h3>' +
              '<p>' + esc(t('projects.empty.sub')) + '</p>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="reset-project-filters">' + esc(t('projects.empty.reset')) + '</button>' +
            '</div>';
          var resetBtn = document.getElementById('reset-project-filters');
          if (resetBtn) {
            resetBtn.addEventListener('click', function () {
              state.category = 'all';
              state.query = '';
              if (searchInput) searchInput.value = '';
              render();
            });
          }
        } else {
          grid.className = 'grid grid-2';
          grid.innerHTML = list.map(function (p) { return buildProjectCardHtml(p, lang); }).join('');
          bindCardTriggers(grid);
        }
      } else {
        var forks = filterForks(root.DBLabsData.PORTFOLIO_DATA.forks, state.query, lang);
        if (!forks.length) {
          grid.className = '';
          grid.innerHTML =
            '<div class="card empty-state">' +
              '<h3>' + esc(t('projects.empty.title')) + '</h3>' +
              '<p>' + esc(t('projects.empty.sub')) + '</p>' +
            '</div>';
        } else {
          grid.className = 'grid grid-3';
          grid.innerHTML = forks.map(function (f) { return buildForkCardHtml(f, lang); }).join('');
        }
      }

      if (root.DBLabsMotion && typeof root.DBLabsMotion.refresh === 'function') {
        root.DBLabsMotion.refresh(grid);
      }
      if (modalState.slug) renderModalContent();
    }

    document.querySelectorAll('[data-source-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.tab = btn.getAttribute('data-source-tab');
        render();
      });
    });

    document.querySelectorAll('[data-category-filter]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        state.category = chip.getAttribute('data-category-filter');
        render();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', function (e) {
        state.query = e.target.value;
        render();
      });
    }

    render();
    document.addEventListener('dblabs:langchange', render);

    var deepSlug = extractProjectSlugFromSearch(window.location.search);
    if (deepSlug) {
      openModal(deepSlug);
    }
  }

  return {
    filterProjects: filterProjects,
    filterForks: filterForks,
    getProjectBySlug: getProjectBySlug,
    extractProjectSlugFromSearch: extractProjectSlugFromSearch,
    initFeatured: initFeatured,
    initCatalog: initCatalog,
    openModal: openModal,
    closeModal: closeModal,
  };
});
