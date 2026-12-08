(function (root, factory) {
  var exported = factory(root);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
  root.DBLabsMotion = exported;
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  function clampProgress(val) {
    if (typeof val !== 'number' || Number.isNaN(val)) return 0;
    if (val < 0) return 0;
    if (val > 1) return 1;
    return val;
  }

  function parseMetricValue(raw) {
    var str = String(raw == null ? '' : raw).trim();
    var match = str.match(/^([^0-9.-]*)(\d+(?:\.\d+)?)(.*)$/);
    if (!match) return null;
    var prefix = match[1];
    var numStr = match[2];
    var suffix = match[3];
    // Skip version-like strings such as v1.0.0 where suffix contains dots + digits
    if (/^\.\d+/.test(suffix)) return null;
    var dotIdx = numStr.indexOf('.');
    var decimals = dotIdx === -1 ? 0 : numStr.length - dotIdx - 1;
    return {
      prefix: prefix,
      value: Number(numStr),
      decimals: decimals,
      suffix: suffix,
    };
  }

  function formatMetricValue(parsed, progress) {
    if (!parsed) return '';
    var p = clampProgress(progress);
    var current = parsed.value * p;
    var formatted = parsed.decimals > 0
      ? current.toFixed(parsed.decimals)
      : String(Math.round(current));
    return parsed.prefix + formatted + parsed.suffix;
  }

  function clampRange(val, min, max) {
    if (val < min) return min;
    if (val > max) return max;
    return val;
  }

  function computeTilt(relX, relY, maxDeg) {
    var limit = typeof maxDeg === 'number' ? Math.abs(maxDeg) : 4.5;
    var nx = clampRange((relX - 0.5) * 2, -1, 1);
    var ny = clampRange((relY - 0.5) * 2, -1, 1);
    var rotateX = Number((-ny * limit).toFixed(2));
    var rotateY = Number((nx * limit).toFixed(2));
    return {
      rotateX: Object.is(rotateX, -0) ? 0 : rotateX,
      rotateY: Object.is(rotateY, -0) ? 0 : rotateY,
    };
  }

  function computeMagneticOffset(relX, relY, maxPx) {
    var limit = typeof maxPx === 'number' ? Math.abs(maxPx) : 5;
    var nx = clampRange((relX - 0.5) * 2, -1, 1);
    var ny = clampRange((relY - 0.5) * 2, -1, 1);
    var x = Number((nx * limit).toFixed(2));
    var y = Number((ny * limit).toFixed(2));
    return {
      x: Object.is(x, -0) ? 0 : x,
      y: Object.is(y, -0) ? 0 : y,
    };
  }

  /* Browser Runtime Helpers */
  function isReducedMotion() {
    return (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function hasFinePointer() {
    return (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches
    );
  }

  function mountAmbientLayer() {
    if (typeof document === 'undefined' || isReducedMotion()) return;
    if (document.body.getAttribute('data-page') === 'resume') return;

    if (!document.querySelector('.ambient-aurora')) {
      var aurora = document.createElement('div');
      aurora.className = 'ambient-aurora';
      aurora.setAttribute('aria-hidden', 'true');
      aurora.innerHTML =
        '<div class="aurora-orb aurora-orb-1"></div>' +
        '<div class="aurora-orb aurora-orb-2"></div>' +
        '<div class="aurora-orb aurora-orb-3"></div>';
      document.body.prepend(aurora);
    }

    if (!document.querySelector('.scroll-progress')) {
      var rail = document.createElement('div');
      rail.className = 'scroll-progress';
      rail.setAttribute('aria-hidden', 'true');
      rail.innerHTML = '<div class="scroll-progress-bar"></div>';
      document.body.prepend(rail);
    }

    initConstellationCanvas();
  }

  function initConstellationCanvas() {
    if (typeof document === 'undefined' || document.getElementById('ambient-canvas')) return;
    var canvas = document.createElement('canvas');
    canvas.id = 'ambient-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var width = 0;
    var height = 0;
    var nodes = [];
    var rafId = null;
    var pointer = { x: -9999, y: -9999, active: false };

    function seedNodes() {
      var count = width < 720 ? 22 : width < 1200 ? 36 : 48;
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.34,
          vy: (Math.random() - 0.5) * 0.34,
          r: 1.2 + Math.random() * 1.4,
        });
      }
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedNodes();
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      var isLight = document.documentElement.dataset.theme === 'light';
      var nodeRgb = isLight ? '31, 122, 50' : '109, 214, 114';
      var linkDist = width < 720 ? 115 : 148;
      var mouseDist = 175;

      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        if (pointer.active) {
          var dxm = pointer.x - n.x;
          var dym = pointer.y - n.y;
          var distM = Math.sqrt(dxm * dxm + dym * dym);
          if (distM > 10 && distM < mouseDist) {
            var pull = (1 - distM / mouseDist) * 0.012;
            n.x += dxm * pull;
            n.y += dym * pull;
          }
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + nodeRgb + ', ' + (isLight ? '0.26' : '0.36') + ')';
        ctx.fill();

        for (var j = i + 1; j < nodes.length; j++) {
          var m = nodes[j];
          var dx = n.x - m.x;
          var dy = n.y - m.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < linkDist) {
            var alpha = (1 - dist / linkDist) * (isLight ? 0.14 : 0.17);
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = 'rgba(' + nodeRgb + ', ' + alpha.toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        if (pointer.active) {
          var px = n.x - pointer.x;
          var py = n.y - pointer.y;
          var pDist = Math.sqrt(px * px + py * py);
          if (pDist < mouseDist) {
            var pAlpha = (1 - pDist / mouseDist) * (isLight ? 0.22 : 0.28);
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = 'rgba(' + nodeRgb + ', ' + pAlpha.toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      rafId = requestAnimationFrame(draw);
    }

    function start() {
      if (!rafId && !document.hidden) rafId = requestAnimationFrame(draw);
    }

    function stop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    resize();
    start();

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 160);
    }, { passive: true });

    if (hasFinePointer()) {
      window.addEventListener('pointermove', function (e) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      }, { passive: true });
      window.addEventListener('pointerleave', function () {
        pointer.active = false;
      }, { passive: true });
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else start();
    });
  }

  /* Scroll Progress, Nav Elevation & Timeline Spine Fill */
  var scrollBound = false;
  function initScrollChoreography() {
    if (typeof window === 'undefined' || scrollBound) return;
    scrollBound = true;
    var ticking = false;

    function updateScroll() {
      ticking = false;
      var doc = document.documentElement;
      var maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
      var progress = clampProgress(window.scrollY / maxScroll);
      doc.style.setProperty('--scroll-progress', String(progress));

      var nav = document.getElementById('site-nav');
      if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 24);

      document.querySelectorAll('.timeline').forEach(function (tl) {
        var rect = tl.getBoundingClientRect();
        var vh = window.innerHeight;
        var ratio = clampProgress((vh * 0.72 - rect.top) / Math.max(rect.height, 1));
        tl.style.setProperty('--timeline-fill', String(ratio));
      });
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScroll);
      }
    }, { passive: true });

    updateScroll();
  }

  /* Pointer Physics: Spotlight, 3D Tilt & Magnetic Buttons */
  function bindPointerPhysics(scope) {
    if (typeof document === 'undefined' || isReducedMotion() || !hasFinePointer()) return;
    var rootEl = scope || document;

    // 1. Cursor Spotlight on all interactive cards
    collectMatching(rootEl, '.card-interactive').forEach(function (card) {
      if (card.dataset.spotlightBound) return;
      card.dataset.spotlightBound = '1';
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left).toFixed(1) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top).toFixed(1) + 'px');
      }, { passive: true });
    });

    // 2. Subtle 3D Tilt on marked tilt cards
    collectMatching(rootEl, '.tilt-card').forEach(function (card) {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = '1';
      card.addEventListener('pointerenter', function () {
        card.classList.add('is-tilting');
      });
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var relX = (e.clientX - r.left) / Math.max(r.width, 1);
        var relY = (e.clientY - r.top) / Math.max(r.height, 1);
        var angles = computeTilt(relX, relY, 4.2);
        card.style.transform =
          'perspective(920px) rotateX(' + angles.rotateX + 'deg) rotateY(' + angles.rotateY + 'deg) translateY(-3px)';
      }, { passive: true });
      card.addEventListener('pointerleave', function () {
        card.classList.remove('is-tilting');
        card.style.transform = '';
      });
    });

    // 3. Magnetic Pull on primary & secondary CTA buttons
    collectMatching(rootEl, '.btn-primary, .btn-secondary').forEach(function (btn) {
      if (btn.dataset.magneticBound || btn.closest('.resume-toolbar')) return;
      btn.dataset.magneticBound = '1';
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var relX = (e.clientX - r.left) / Math.max(r.width, 1);
        var relY = (e.clientY - r.top) / Math.max(r.height, 1);
        var offset = computeMagneticOffset(relX, relY, 4.5);
        btn.style.transform = 'translate3d(' + offset.x + 'px, ' + offset.y + 'px, 0)';
      }, { passive: true });
      btn.addEventListener('pointerleave', function () {
        btn.style.transform = '';
      });
    });
  }

  /* Staggered Reveals & Timeline Dots */
  var STAGGER_SELECTOR = '.stagger-grid, #home-metrics, #featured-projects-grid, #home-capabilities, #projects-catalog-grid, #about-principles, #about-stack-matrix, #about-interests, #experience-work, #experience-edu, .contact-channels';

  function collectMatching(rootEl, selector) {
    var list = [];
    if (rootEl && rootEl !== document && typeof rootEl.matches === 'function' && rootEl.matches(selector)) {
      list.push(rootEl);
    }
    if (rootEl && typeof rootEl.querySelectorAll === 'function') {
      rootEl.querySelectorAll(selector).forEach(function (el) { list.push(el); });
    }
    return list;
  }

  function bindStaggerReveals(scope) {
    if (typeof document === 'undefined') return;
    var rootEl = scope || document;

    collectMatching(rootEl, '.timeline').forEach(function (tl) {
      if (!tl.querySelector('.timeline-progress')) {
        var bar = document.createElement('div');
        bar.className = 'timeline-progress';
        bar.setAttribute('aria-hidden', 'true');
        tl.prepend(bar);
      }
    });

    var containers = collectMatching(rootEl, STAGGER_SELECTOR);
    var items = [];
    containers.forEach(function (grid) {
      var children = Array.prototype.slice.call(grid.children).filter(function (c) {
        return !c.classList.contains('timeline-progress');
      });
      children.forEach(function (child, idx) {
        child.classList.add('stagger-item');
        child.style.setProperty('--stagger-idx', String(Math.min(idx, 8)));
        items.push(child);
      });
    });

    if (!items.length) return;
    if (isReducedMotion() || typeof IntersectionObserver === 'undefined') {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.02, rootMargin: '0px 0px -10px 0px' });

    items.forEach(function (el) {
      if (!el.classList.contains('is-visible')) obs.observe(el);
    });
  }

  /* Animated Count-Up Metrics */
  function animateCountUp(el) {
    var targetText = el.getAttribute('data-countup-target') || el.textContent.trim();
    var parsed = parseMetricValue(targetText);
    if (!parsed) return;
    if (isReducedMotion()) {
      el.textContent = formatMetricValue(parsed, 1);
      return;
    }
    var duration = 950;
    var startTime = performance.now();
    function step(now) {
      var linear = clampProgress((now - startTime) / duration);
      var eased = 1 - Math.pow(1 - linear, 3);
      el.textContent = formatMetricValue(parsed, eased);
      if (linear < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function bindCountUps(scope) {
    if (typeof document === 'undefined') return;
    var rootEl = scope || document;
    var els = rootEl.querySelectorAll('[data-countup]');
    if (!els.length) return;

    if (isReducedMotion() || typeof IntersectionObserver === 'undefined') return;

    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !entry.target.dataset.counted) {
          entry.target.dataset.counted = '1';
          animateCountUp(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });

    els.forEach(function (el) {
      if (!el.dataset.counted) {
        el.setAttribute('data-countup-target', el.textContent.trim());
        obs.observe(el);
      }
    });
  }

  /* Terminal Line-by-Line Boot Sequence */
  function bindTerminalBoot(scope) {
    if (typeof document === 'undefined') return;
    var rootEl = scope || document;
    var terminals = rootEl.querySelectorAll('.terminal-boot');
    if (!terminals.length) return;

    function bootOne(term) {
      if (term.dataset.booted) return;
      term.dataset.booted = '1';
      term.classList.add('is-booted');
      var lines = term.querySelectorAll('.terminal-line');
      if (isReducedMotion()) {
        lines.forEach(function (l) { l.classList.add('is-shown'); });
        return;
      }
      lines.forEach(function (line, idx) {
        setTimeout(function () {
          line.classList.add('is-shown');
        }, 120 + idx * 105);
      });
    }

    if (isReducedMotion() || typeof IntersectionObserver === 'undefined') {
      terminals.forEach(bootOne);
      return;
    }

    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          bootOne(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });

    terminals.forEach(function (t) { obs.observe(t); });
  }

  /* Subtle Monospace Kicker Decode */
  var DECODE_CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789/_-';
  function runDecode(el) {
    if (isReducedMotion() || !el || el.dataset.decoding === '1') return;
    var i18nKey = el.getAttribute('data-i18n');
    var getTarget = function () {
      if (i18nKey && typeof window !== 'undefined' && window.DBLabsI18n) {
        return window.DBLabsI18n.t(i18nKey);
      }
      return el.dataset.decodeOriginal || el.textContent;
    };
    var initialText = getTarget();
    if (!initialText || initialText.length < 3) return;
    el.dataset.decodeOriginal = initialText;
    el.dataset.decoding = '1';
    var frame = 0;
    var totalFrames = 14;
    var timer = setInterval(function () {
      frame++;
      var finalText = getTarget();
      var revealCount = Math.floor((frame / totalFrames) * finalText.length);
      var out = '';
      for (var i = 0; i < finalText.length; i++) {
        var ch = finalText[i];
        if (i < revealCount || ch === ' ' || ch === '/' || ch === '~') {
          out += ch;
        } else {
          out += DECODE_CHARS[Math.floor(Math.random() * DECODE_CHARS.length)];
        }
      }
      el.textContent = out;
      if (frame >= totalFrames) {
        clearInterval(timer);
        el.textContent = getTarget();
        el.dataset.decoding = '0';
      }
    }, 24);
  }

  function bindKickerDecode(scope) {
    if (typeof document === 'undefined' || isReducedMotion()) return;
    var rootEl = scope || document;
    var kickers = rootEl.querySelectorAll('.section-kicker');
    if (!kickers.length) return;

    var obs = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && !entry.target.dataset.decodedOnce) {
              entry.target.dataset.decodedOnce = '1';
              runDecode(entry.target);
              obs.unobserve(entry.target);
            }
          });
        }, { threshold: 0.4 })
      : null;

    kickers.forEach(function (k) {
      if (obs && !k.dataset.decodedOnce) obs.observe(k);
      if (!k.dataset.decodeHoverBound) {
        k.dataset.decodeHoverBound = '1';
        k.addEventListener('mouseenter', function () { runDecode(k); });
      }
    });
  }

  function shake(el) {
    if (!el || isReducedMotion()) return;
    el.classList.remove('shake-error');
    void el.offsetWidth;
    el.classList.add('shake-error');
    setTimeout(function () {
      el.classList.remove('shake-error');
    }, 320);
  }

  function spinIcon(el) {
    if (!el || isReducedMotion()) return;
    el.classList.remove('theme-spin');
    void el.offsetWidth;
    el.classList.add('theme-spin');
  }

  function refresh(scope) {
    bindPointerPhysics(scope);
    bindStaggerReveals(scope);
    bindCountUps(scope);
    bindTerminalBoot(scope);
    bindKickerDecode(scope);
  }

  function init() {
    if (typeof document === 'undefined') return;
    mountAmbientLayer();
    initScrollChoreography();
    refresh(document);
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', init);
  }

  return {
    clampProgress: clampProgress,
    parseMetricValue: parseMetricValue,
    formatMetricValue: formatMetricValue,
    computeTilt: computeTilt,
    computeMagneticOffset: computeMagneticOffset,
    refresh: refresh,
    shake: shake,
    spinIcon: spinIcon,
    init: init,
  };
});
