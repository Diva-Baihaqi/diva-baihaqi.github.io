(function (root, factory) {
  var exported = factory(root);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
  root.DBLabsMain = exported;
})(typeof globalThis !== 'undefined' ? globalThis : window, function (root) {
  function validateInquiry(payload) {
    var errors = {};
    var name = String((payload && payload.name) || '').trim();
    var email = String((payload && payload.email) || '').trim();
    var message = String((payload && payload.message) || '').trim();

    if (name.length < 2) errors.name = 'contact.form.errName';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'contact.form.errEmail';
    if (message.length < 10) errors.message = 'contact.form.errMsg';

    return { valid: Object.keys(errors).length === 0, errors: errors };
  }

  function formatInquiryText(payload) {
    return [
      'Topic: ' + String(payload.topic || 'General Inquiry'),
      'From: ' + String(payload.name || '') + ' (' + String(payload.email || '') + ')',
      '',
      String(payload.message || ''),
    ].join('\n');
  }

  function buildMailtoUrl(recipientEmail, payload) {
    var safeRecipient = String(recipientEmail || '').trim();
    var subject = '[DBLabs Portfolio] ' + String(payload.topic || 'Inquiry') + ' — ' + String(payload.name || '');
    var body = formatInquiryText(payload);
    return (
      'mailto:' +
      safeRecipient +
      '?subject=' +
      encodeURIComponent(subject) +
      '&body=' +
      encodeURIComponent(body)
    );
  }

  function initScrollReveal() {
    if (typeof document === 'undefined') return;
    var els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    if (typeof IntersectionObserver === 'undefined') {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    els.forEach(function (el) { obs.observe(el); });
  }

  function getNextRoleIndex(current, total) {
    if (!total || total <= 0) return 0;
    return (current + 1) % total;
  }

  function buildDecodeFrame(targetText, revealedCount, scrambleChar) {
    var text = String(targetText || '');
    var count = Math.max(0, Math.min(revealedCount, text.length));
    if (count >= text.length) return text;
    var head = scrambleChar || '_';
    return text.slice(0, count) + head;
  }

  var roleController = null;
  function initHeroTyping() {
    if (typeof document === 'undefined' || !root.DBLabsData || !root.DBLabsI18n) return;
    var target = document.getElementById('typing-text');
    if (!target) return;

    if (roleController && typeof roleController.destroy === 'function') {
      roleController.destroy();
      roleController = null;
    }

    var capsule = document.getElementById('hero-role-capsule');
    var iconEl = document.getElementById('role-icon');
    var dotsWrap = document.getElementById('role-dots');
    var progressEl = document.getElementById('role-progress');
    var lang = root.DBLabsI18n.getLang();
    var profile = root.DBLabsData.PORTFOLIO_DATA.profile;
    var items = Array.isArray(profile.roleItems) && profile.roleItems.length
      ? profile.roleItems
      : (profile.roles[lang] || profile.roles.en).map(function (label) {
          return { icon: 'terminal', accent: 'emerald', label: { en: label, id: label } };
        });

    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+/<>_';
    var timers = [];
    var rafId = null;
    var destroyed = false;
    var paused = false;
    var index = 0;

    function clearAllTimers() {
      timers.forEach(function (id) { clearTimeout(id); });
      timers = [];
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function schedule(fn, ms) {
      var id = setTimeout(function () {
        timers = timers.filter(function (t) { return t !== id; });
        if (!destroyed) fn();
      }, ms);
      timers.push(id);
      return id;
    }

    function applyRoleChrome(item, idx) {
      if (capsule) capsule.setAttribute('data-role-accent', item.accent || 'emerald');
      if (iconEl) {
        iconEl.textContent = item.icon || 'terminal';
        if (!reduced) {
          iconEl.classList.remove('role-icon-pop');
          void iconEl.offsetWidth;
          iconEl.classList.add('role-icon-pop');
        }
      }
      if (dotsWrap) {
        var dots = dotsWrap.querySelectorAll('.role-dot');
        dots.forEach(function (dot, i) {
          dot.classList.toggle('is-active', i === idx);
        });
      }
    }

    function setProgress(ratio) {
      if (progressEl) {
        var clamped = Math.max(0, Math.min(1, ratio));
        progressEl.style.transform = 'scaleX(' + clamped.toFixed(4) + ')';
      }
    }

    function getLabel(item) {
      return root.DBLabsI18n.pick(item.label, lang);
    }

    // Gentle non-vestibular crossfade mode when OS Reduced Motion is enabled (never freezes on role #1)
    function startReducedCycle() {
      var item = items[index];
      applyRoleChrome(item, index);
      target.classList.remove('is-selecting', 'is-wiping', 'is-fading');
      target.textContent = getLabel(item);
      setProgress(1);
      schedule(function () {
        if (paused) {
          startReducedCycle();
          return;
        }
        target.classList.add('is-fading');
        schedule(function () {
          index = getNextRoleIndex(index, items.length);
          startReducedCycle();
        }, 220);
      }, 2800);
    }

    // Full 3-phase kinetic cycle: Decode+Type -> Hold+Progress -> IDE Highlight Wipe
    function runRoleCycle(idx) {
      clearAllTimers();
      index = idx;
      var item = items[index];
      var fullText = getLabel(item);
      applyRoleChrome(item, index);
      target.classList.remove('is-selecting', 'is-wiping', 'is-fading');
      setProgress(0);

      var revealed = 0;
      var scrambleStep = 0;

      function typeStep() {
        if (revealed >= fullText.length) {
          target.textContent = fullText;
          startHoldPhase();
          return;
        }
        if (scrambleStep === 0 && fullText[revealed] !== ' ') {
          var glyph = SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)];
          target.textContent = buildDecodeFrame(fullText, revealed, glyph);
          scrambleStep = 1;
          schedule(typeStep, 22);
        } else {
          revealed++;
          scrambleStep = 0;
          target.textContent = fullText.slice(0, revealed);
          schedule(typeStep, 34);
        }
      }

      typeStep();
    }

    function startHoldPhase() {
      var holdDuration = 2400;
      var elapsed = 0;
      var lastTs = performance.now();

      function tickHold(now) {
        if (destroyed) return;
        var dt = now - lastTs;
        lastTs = now;
        if (!paused && !document.hidden) {
          elapsed += dt;
        }
        var ratio = elapsed / holdDuration;
        setProgress(ratio);
        if (ratio >= 1) {
          rafId = null;
          runWipeTransition();
        } else {
          rafId = requestAnimationFrame(tickHold);
        }
      }

      rafId = requestAnimationFrame(tickHold);
    }

    function runWipeTransition() {
      target.classList.add('is-selecting');
      schedule(function () {
        target.classList.add('is-wiping');
        schedule(function () {
          target.classList.remove('is-selecting', 'is-wiping');
          runRoleCycle(getNextRoleIndex(index, items.length));
        }, 180);
      }, 250);
    }

    function onAdvanceClick() {
      clearAllTimers();
      if (reduced) {
        index = getNextRoleIndex(index, items.length);
        startReducedCycle();
      } else {
        runRoleCycle(getNextRoleIndex(index, items.length));
      }
    }

    function onEnter() { paused = true; }
    function onLeave() { paused = false; }

    if (capsule) {
      capsule.addEventListener('click', onAdvanceClick);
      capsule.addEventListener('pointerenter', onEnter);
      capsule.addEventListener('pointerleave', onLeave);
    }

    roleController = {
      destroy: function () {
        destroyed = true;
        clearAllTimers();
        if (capsule) {
          capsule.removeEventListener('click', onAdvanceClick);
          capsule.removeEventListener('pointerenter', onEnter);
          capsule.removeEventListener('pointerleave', onLeave);
        }
      },
    };

    if (reduced) {
      startReducedCycle();
    } else {
      runRoleCycle(0);
    }
  }

  function renderHomeSections() {
    if (!root.DBLabsData || !root.DBLabsI18n || !root.DBLabsLayout) return;
    var data = root.DBLabsData.PORTFOLIO_DATA;
    var lang = root.DBLabsI18n.getLang();
    var pick = root.DBLabsI18n.pick;
    var esc = root.DBLabsLayout.escapeHtml;

    var metricsEl = document.getElementById('home-metrics');
    if (metricsEl) {
      metricsEl.innerHTML = data.metrics.map(function (m) {
        return (
          '<div class="card card-interactive metric-card">' +
            '<span class="metric-value" data-countup>' + esc(m.value) + '</span>' +
            '<span class="metric-label">' + esc(pick(m.label, lang)) + '</span>' +
            '<span class="metric-note">' + esc(pick(m.note, lang)) + '</span>' +
          '</div>'
        );
      }).join('');
      if (root.DBLabsMotion && typeof root.DBLabsMotion.refresh === 'function') {
        root.DBLabsMotion.refresh(metricsEl);
      }
    }

    var capEl = document.getElementById('home-capabilities');
    if (capEl) {
      capEl.innerHTML = data.capabilities.map(function (c) {
        var tags = c.tags.map(function (tg) { return '<span class="tag">' + esc(tg) + '</span>'; }).join('');
        return (
          '<article class="card card-interactive capability-card">' +
            '<div class="capability-icon"><span class="material-symbols-outlined" aria-hidden="true">' + esc(c.icon) + '</span></div>' +
            '<h3>' + esc(pick(c.title, lang)) + '</h3>' +
            '<p style="font-size:0.93rem;">' + esc(pick(c.description, lang)) + '</p>' +
            '<div class="tag-list" style="margin-top:auto;padding-top:0.4rem;">' + tags + '</div>' +
          '</article>'
        );
      }).join('');
      if (root.DBLabsMotion && typeof root.DBLabsMotion.refresh === 'function') {
        root.DBLabsMotion.refresh(capEl);
      }
    }
  }

  function renderAboutSections() {
    if (!root.DBLabsData || !root.DBLabsI18n || !root.DBLabsLayout) return;
    var data = root.DBLabsData.PORTFOLIO_DATA;
    var lang = root.DBLabsI18n.getLang();
    var pick = root.DBLabsI18n.pick;
    var t = root.DBLabsI18n.t;
    var esc = root.DBLabsLayout.escapeHtml;

    var principlesEl = document.getElementById('about-principles');
    if (principlesEl) {
      principlesEl.innerHTML = data.principles.map(function (p) {
        return (
          '<article class="card card-interactive card-pad">' +
            '<div class="mono text-accent" style="font-size:0.78rem;font-weight:700;margin-bottom:0.4rem;">' + esc(p.code) + ' //</div>' +
            '<h3 style="margin-bottom:0.5rem;">' + esc(pick(p.title, lang)) + '</h3>' +
            '<p style="font-size:0.93rem;">' + esc(pick(p.text, lang)) + '</p>' +
          '</article>'
        );
      }).join('');
      if (root.DBLabsMotion && typeof root.DBLabsMotion.refresh === 'function') {
        root.DBLabsMotion.refresh(principlesEl);
      }
    }

    var stackEl = document.getElementById('about-stack-matrix');
    if (stackEl) {
      stackEl.innerHTML = data.stackMatrix.map(function (group) {
        var rows = group.items.map(function (item) {
          var tierLabel = t('about.tier.' + item.tier);
          return (
            '<div class="stack-item-row">' +
              '<span style="font-size:0.92rem;color:var(--text-primary);">' + esc(item.name) + '</span>' +
              '<span class="tier-badge tier-' + esc(item.tier) + '">' + esc(tierLabel) + '</span>' +
            '</div>'
          );
        }).join('');
        return (
          '<article class="card card-interactive stack-group">' +
            '<div class="stack-group-head">' +
              '<div style="display:flex;align-items:center;gap:0.6rem;">' +
                '<span class="material-symbols-outlined text-accent" aria-hidden="true">' + esc(group.icon) + '</span>' +
                '<h3 style="font-size:1.08rem;">' + esc(pick(group.title, lang)) + '</h3>' +
              '</div>' +
              '<span class="mono text-muted" style="font-size:0.74rem;">' + group.items.length + ' items</span>' +
            '</div>' +
            '<div>' + rows + '</div>' +
          '</article>'
        );
      }).join('');
      if (root.DBLabsMotion && typeof root.DBLabsMotion.refresh === 'function') {
        root.DBLabsMotion.refresh(stackEl);
      }
    }

    var interestsEl = document.getElementById('about-interests');
    if (interestsEl) {
      interestsEl.innerHTML = data.interests.map(function (item) {
        return (
          '<div class="card card-interactive card-pad" style="display:flex;align-items:center;gap:0.85rem;">' +
            '<div class="channel-icon"><span class="material-symbols-outlined" aria-hidden="true">' + esc(item.icon) + '</span></div>' +
            '<span style="font-weight:500;color:var(--text-primary);font-size:0.94rem;">' + esc(pick(item.label, lang)) + '</span>' +
          '</div>'
        );
      }).join('');
      if (root.DBLabsMotion && typeof root.DBLabsMotion.refresh === 'function') {
        root.DBLabsMotion.refresh(interestsEl);
      }
    }
  }

  function renderExperienceSections() {
    if (!root.DBLabsData || !root.DBLabsI18n || !root.DBLabsLayout) return;
    var data = root.DBLabsData.PORTFOLIO_DATA;
    var lang = root.DBLabsI18n.getLang();
    var pick = root.DBLabsI18n.pick;
    var t = root.DBLabsI18n.t;
    var esc = root.DBLabsLayout.escapeHtml;

    var workEl = document.getElementById('experience-work');
    if (workEl) {
      workEl.innerHTML = data.experience.map(function (job) {
        var bullets = (pick(job.bullets, lang) || []).map(function (b) {
          return '<li>' + esc(b) + '</li>';
        }).join('');
        var tags = job.tags.map(function (tg) {
          return '<span class="tag">' + esc(tg) + '</span>';
        }).join('');
        return (
          '<div class="timeline-item">' +
            '<span class="timeline-dot" aria-hidden="true"></span>' +
            '<article class="card card-interactive timeline-card">' +
              '<div class="timeline-head">' +
                '<div>' +
                  '<h3>' + esc(pick(job.role, lang)) + '</h3>' +
                  '<div class="timeline-org">' + esc(pick(job.organization, lang)) + '</div>' +
                '</div>' +
                '<div style="display:flex;flex-wrap:wrap;gap:0.4rem;">' +
                  '<span class="badge badge-live">' + esc(pick(job.period, lang)) + '</span>' +
                  '<span class="badge">' + esc(pick(job.type, lang)) + '</span>' +
                '</div>' +
              '</div>' +
              '<p style="font-size:0.93rem;">' + esc(pick(job.summary, lang)) + '</p>' +
              '<ul class="timeline-bullets">' + bullets + '</ul>' +
              '<div class="tag-list">' + tags + '</div>' +
            '</article>' +
          '</div>'
        );
      }).join('');
    }

    var eduEl = document.getElementById('experience-edu');
    if (eduEl) {
      eduEl.innerHTML = data.education.featured.map(function (edu) {
        var highlights = (pick(edu.highlights, lang) || []).map(function (h) {
          return '<li>' + esc(h) + '</li>';
        }).join('');
        var gpaHtml = edu.gpa
          ? '<div class="gpa-box"><span style="font-size:0.88rem;color:var(--text-secondary);">' + esc(t('exp.edu.gpa')) + '</span><strong class="mono text-accent" style="font-size:1.1rem;">' + esc(edu.gpa) + '</strong></div>'
          : '';
        var tags = edu.tags.map(function (tg) { return '<span class="tag">' + esc(tg) + '</span>'; }).join('');
        return (
          '<div class="timeline-item">' +
            '<span class="timeline-dot" aria-hidden="true"></span>' +
            '<article class="card card-interactive timeline-card">' +
              '<div class="timeline-head">' +
                '<div>' +
                  '<h3>' + esc(pick(edu.degree, lang)) + '</h3>' +
                  '<div class="timeline-org">' + esc(pick(edu.institution, lang)) + '</div>' +
                '</div>' +
                '<span class="badge">' + esc(pick(edu.period, lang)) + '</span>' +
              '</div>' +
              gpaHtml +
              '<p style="font-size:0.92rem;">' + esc(pick(edu.summary, lang)) + '</p>' +
              (highlights ? '<ul class="timeline-bullets">' + highlights + '</ul>' : '') +
              '<div class="tag-list">' + tags + '</div>' +
            '</article>' +
          '</div>'
        );
      }).join('');
    }

    var earlierEl = document.getElementById('experience-earlier-list');
    if (earlierEl) {
      earlierEl.innerHTML = data.education.earlier.map(function (row) {
        return (
          '<div class="earlier-edu-row">' +
            '<div><strong style="color:var(--text-primary);">' + esc(row.school) + '</strong> <span class="text-muted">· ' + esc(pick(row.level, lang)) + '</span></div>' +
            '<span class="mono text-muted" style="font-size:0.8rem;white-space:nowrap;">' + esc(row.period) + '</span>' +
          '</div>'
        );
      }).join('');
    }

    if (root.DBLabsMotion && typeof root.DBLabsMotion.refresh === 'function') {
      root.DBLabsMotion.refresh(document);
    }
  }

  function renderResumeContent() {
    var rootEl = document.getElementById('resume-dynamic');
    if (!rootEl || !root.DBLabsData || !root.DBLabsI18n || !root.DBLabsLayout) return;
    var data = root.DBLabsData.PORTFOLIO_DATA;
    var lang = root.DBLabsI18n.getLang();
    var pick = root.DBLabsI18n.pick;
    var t = root.DBLabsI18n.t;
    var esc = root.DBLabsLayout.escapeHtml;

    var selectedProjects = data.projects.slice(0, 5);
    var expHtml = data.experience.map(function (job) {
      var bullets = (pick(job.bullets, lang) || []).map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('');
      return (
        '<div class="resume-entry">' +
          '<div class="resume-entry-top"><span>' + esc(pick(job.role, lang)) + '</span><span>' + esc(pick(job.period, lang)) + '</span></div>' +
          '<div class="resume-entry-sub">' + esc(pick(job.organization, lang)) + ' · ' + esc(pick(job.type, lang)) + '</div>' +
          '<ul class="resume-list">' + bullets + '</ul>' +
        '</div>'
      );
    }).join('');

    var projHtml = selectedProjects.map(function (p) {
      return (
        '<div class="resume-entry">' +
          '<div class="resume-entry-top"><span>' + esc(pick(p.title, lang)) + ' (' + esc(p.repoName) + ')</span><span>' + esc(p.year) + '</span></div>' +
          '<ul class="resume-list">' +
            '<li>' + esc(pick(p.tagline, lang)) + '</li>' +
            '<li><strong>Stack:</strong> ' + esc(p.stack.join(', ')) + ' — <a href="' + esc(p.githubUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(p.githubUrl.replace('https://', '')) + '</a></li>' +
          '</ul>' +
        '</div>'
      );
    }).join('');

    var eduHtml = data.education.featured.map(function (e) {
      var sub = esc(pick(e.degree, lang)) + (e.gpa ? ' · GPA: ' + esc(e.gpa) : '');
      var hl = (pick(e.highlights, lang) || []).map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('');
      return (
        '<div class="resume-entry">' +
          '<div class="resume-entry-top"><span>' + esc(pick(e.institution, lang)) + '</span><span>' + esc(pick(e.period, lang)) + '</span></div>' +
          '<div class="resume-entry-sub">' + sub + '</div>' +
          (hl ? '<ul class="resume-list">' + hl + '</ul>' : '') +
        '</div>'
      );
    }).join('');

    var skillRows = data.stackMatrix.map(function (g) {
      return '<tr><td>' + esc(pick(g.title, lang)) + ':</td><td>' + esc(g.items.map(function (i) { return i.name; }).join(', ')) + '</td></tr>';
    }).join('');

    rootEl.innerHTML =
      '<div class="resume-header">' +
        '<img src="' + esc(data.profile.portrait) + '" alt="' + esc(data.profile.name) + '" class="resume-photo" />' +
        '<div>' +
          '<h1>' + esc(data.profile.name) + '</h1>' +
          '<div class="resume-role">Full-Stack Developer · Laravel &amp; Python Engineer · AI Integration Builder</div>' +
          '<div class="resume-contacts">' +
            '<span>' + esc(pick(data.profile.location, lang)) + '</span>' +
            '<a href="mailto:' + esc(data.profile.email) + '">' + esc(data.profile.email) + '</a>' +
            '<a href="' + esc(data.profile.socials.github) + '" target="_blank" rel="noopener noreferrer">github.com/Diva-Baihaqi</a>' +
            '<a href="' + esc(data.profile.socials.linkedin) + '" target="_blank" rel="noopener noreferrer">linkedin.com/in/diva-baihaqi</a>' +
            '<a href="https://diva-baihaqi.github.io" target="_blank" rel="noopener noreferrer">diva-baihaqi.github.io</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<section class="resume-section">' +
        '<h2>' + esc(t('resume.sec.summary')) + '</h2>' +
        '<p class="resume-summary">' + esc(t('resume.summary.text')) + '</p>' +
      '</section>' +
      '<section class="resume-section">' +
        '<h2>' + esc(t('resume.sec.exp')) + '</h2>' + expHtml +
      '</section>' +
      '<section class="resume-section">' +
        '<h2>' + esc(t('resume.sec.projects')) + '</h2>' + projHtml +
      '</section>' +
      '<section class="resume-section">' +
        '<h2>' + esc(t('resume.sec.edu')) + '</h2>' + eduHtml +
      '</section>' +
      '<section class="resume-section">' +
        '<h2>' + esc(t('resume.sec.skills')) + '</h2>' +
        '<table class="resume-skills-table">' + skillRows + '</table>' +
      '</section>';
  }

  function initContactForm() {
    var form = document.getElementById('contact-form');
    if (!form || !root.DBLabsData || !root.DBLabsI18n || !root.DBLabsLayout) return;
    var email = root.DBLabsData.PORTFOLIO_DATA.profile.email;

    function getValues() {
      var topicEl = document.getElementById('cf-topic');
      var topicText = topicEl && topicEl.options[topicEl.selectedIndex] ? topicEl.options[topicEl.selectedIndex].text : 'Inquiry';
      return {
        name: document.getElementById('cf-name').value.trim(),
        email: document.getElementById('cf-email').value.trim(),
        topic: topicText,
        message: document.getElementById('cf-message').value.trim(),
      };
    }

    function showErrors(errors) {
      var t = root.DBLabsI18n.t;
      document.getElementById('err-name').textContent = errors.name ? t(errors.name) : '';
      document.getElementById('err-email').textContent = errors.email ? t(errors.email) : '';
      document.getElementById('err-message').textContent = errors.message ? t(errors.message) : '';
      if (root.DBLabsMotion && typeof root.DBLabsMotion.shake === 'function') {
        if (errors.name) root.DBLabsMotion.shake(document.getElementById('cf-name'));
        if (errors.email) root.DBLabsMotion.shake(document.getElementById('cf-email'));
        if (errors.message) root.DBLabsMotion.shake(document.getElementById('cf-message'));
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var values = getValues();
      var res = validateInquiry(values);
      showErrors(res.errors);
      if (!res.valid) return;
      root.DBLabsLayout.showToast(root.DBLabsI18n.t('contact.form.toastMail'), 'mail');
      window.location.href = buildMailtoUrl(email, values);
    });

    var copyMsgBtn = document.getElementById('cf-copy-btn');
    if (copyMsgBtn) {
      copyMsgBtn.addEventListener('click', function () {
        var values = getValues();
        var res = validateInquiry(values);
        showErrors(res.errors);
        if (!res.valid) return;
        root.DBLabsLayout.copyToClipboard(formatInquiryText(values), root.DBLabsI18n.t('contact.form.toastCopy'));
      });
    }
  }

  function bindCopyEmailButtons() {
    if (typeof document === 'undefined' || !root.DBLabsData || !root.DBLabsLayout || !root.DBLabsI18n) return;
    var email = root.DBLabsData.PORTFOLIO_DATA.profile.email;
    document.querySelectorAll('[data-copy-email]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        root.DBLabsLayout.copyToClipboard(email, root.DBLabsI18n.t('contact.copied'));
        var icon = btn.querySelector('.material-symbols-outlined');
        if (icon && icon.textContent.trim() === 'content_copy') {
          icon.textContent = 'check';
          setTimeout(function () { icon.textContent = 'content_copy'; }, 1600);
        }
      });
    });
  }

  function boot() {
    if (typeof document === 'undefined') return;
    var page = document.body.getAttribute('data-page') || 'home';

    if (page === 'resume') {
      root.DBLabsI18n.applyTranslations();
      renderResumeContent();
      var printBtn = document.getElementById('resume-print-btn');
      if (printBtn) printBtn.addEventListener('click', function () { window.print(); });
      document.querySelectorAll('[data-set-lang]').forEach(function (btn) {
        var active = btn.getAttribute('data-set-lang') === root.DBLabsI18n.getLang();
        btn.classList.toggle('is-active', active);
        btn.addEventListener('click', function () {
          root.DBLabsI18n.setLang(btn.getAttribute('data-set-lang'));
        });
      });
      document.addEventListener('dblabs:langchange', function () {
        document.querySelectorAll('[data-set-lang]').forEach(function (btn) {
          btn.classList.toggle('is-active', btn.getAttribute('data-set-lang') === root.DBLabsI18n.getLang());
        });
        renderResumeContent();
      });
      return;
    }

    root.DBLabsLayout.initLayout(page);
    root.DBLabsI18n.applyTranslations();
    initScrollReveal();
    bindCopyEmailButtons();

    if (page === 'home') {
      renderHomeSections();
      initHeroTyping();
      if (root.DBLabsProjects) root.DBLabsProjects.initFeatured();
      if (root.DBLabsGitHub) root.DBLabsGitHub.hydrateGitHubStats();
    } else if (page === 'about') {
      renderAboutSections();
    } else if (page === 'experience') {
      renderExperienceSections();
    } else if (page === 'projects') {
      if (root.DBLabsProjects) root.DBLabsProjects.initCatalog();
      if (root.DBLabsGitHub) root.DBLabsGitHub.hydrateGitHubStats();
    } else if (page === 'contact') {
      initContactForm();
    }

    document.addEventListener('dblabs:langchange', function () {
      if (page === 'home') {
        renderHomeSections();
        initHeroTyping();
      } else if (page === 'about') {
        renderAboutSections();
      } else if (page === 'experience') {
        renderExperienceSections();
      }
    });
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', boot);
  }

  return {
    validateInquiry: validateInquiry,
    formatInquiryText: formatInquiryText,
    buildMailtoUrl: buildMailtoUrl,
    getNextRoleIndex: getNextRoleIndex,
    buildDecodeFrame: buildDecodeFrame,
  };
});
