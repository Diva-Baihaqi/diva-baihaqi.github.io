# Rich Tech-Showcase Motion System Implementation Plan

> **For Antigravity:** REQUIRED WORKFLOW: Use `executing-plans` + `single-flow-task-execution` to execute this plan task-by-task in strict single-flow mode with TDD.

**Goal:** Add a cohesive, GPU-accelerated, zero-dependency Rich Tech-Showcase Motion System (`assets/css/motion.css` + `assets/js/motion.js`) across `diva-baihaqi.github.io` featuring ambient emerald aurora + interactive constellation canvas, scroll progress bar, cursor spotlight glow, 3D tilt, magnetic buttons with sheen, animated count-up metrics, terminal boot sequence, subtle kicker text-decode, scroll-drawn timeline, and spring UI transitions.

**Architecture:** Isolate all motion styling in `assets/css/motion.css` and all motion physics/orchestration in `assets/js/motion.js` (UMD module exposing pure math functions for `node:test` and `window.DBLabsMotion.refresh()` for dynamic DOM updates from `layout.js`, `projects.js`, `main.js`, and `github-live.js`). Strictly gate heavy effects behind `prefers-reduced-motion` and `(hover: hover) and (pointer: fine)`.

**Tech Stack:** CSS3 Keyframes & Custom Properties, HTML5 Canvas 2D, Vanilla JS ES2022 (`requestAnimationFrame`, `IntersectionObserver`), Node.js `node:test`.

---

### Task 1: Motion Stylesheet (`assets/css/motion.css`)

**Files:**
- Create: `tests/motion-css.test.mjs`
- Create: `assets/css/motion.css`

**Step 1: Write failing CSS test (`tests/motion-css.test.mjs`)**
Assert `assets/css/motion.css` exists and defines ambient aurora/canvas layers, `.scroll-progress`, `.card-interactive::before` spotlight (`--mx`, `--my`), `.tilt-card`, `.btn-primary::after` sheen sweep, `.stagger-item`, `.gradient-text` shimmer, `.portrait-frame` halo, `.timeline-progress`, spring modal/cmdk/lightbox keyframes, `.shake-error`, and `@media (prefers-reduced-motion: reduce)` shutdown.

**Step 2: Run test to verify RED**
Run: `node --test tests/motion-css.test.mjs` -> Expected: FAIL.

**Step 3: Implement `assets/css/motion.css`**
Craft refined, 60fps GPU-accelerated animations tuned for BOTH Dark & Light themes.

**Step 4: Run test to verify GREEN**
Run: `node --test tests/motion-css.test.mjs` -> Expected: PASS.

**Step 5: Commit**
```bash
git add tests/motion-css.test.mjs assets/css/motion.css
git commit -m "feat(motion): add GPU-accelerated motion stylesheet for Dark & Light modes"
```

---

### Task 2: Zero-Dependency Motion Engine (`assets/js/motion.js`)

**Files:**
- Create: `tests/motion-engine.test.mjs`
- Create: `assets/js/motion.js`

**Step 1: Write failing motion engine unit test (`tests/motion-engine.test.mjs`)**
Assert pure functions exported from `assets/js/motion.js`:
- `parseMetricValue('230+')` -> `{ value: 230, decimals: 0, suffix: '+', prefix: '' }`
- `parseMetricValue('3.89')` -> `{ value: 3.89, decimals: 2, suffix: '', prefix: '' }`
- `formatMetricValue(parsed, progress)` formats intermediate values accurately with decimals/suffixes.
- `computeTilt(relX, relY, maxDeg)` returns clamped `{ rotateX, rotateY }` within `[-maxDeg, maxDeg]`.
- `computeMagneticOffset(relX, relY, maxPx)` returns clamped `{ x, y }` within `[-maxPx, maxPx]`.
- `clampProgress(val)` clamps any float/NaN cleanly into `[0, 1]`.

**Step 2: Run test to verify RED**
Run: `node --test tests/motion-engine.test.mjs` -> Expected: FAIL.

**Step 3: Implement `assets/js/motion.js`**
Implement:
- Pure math helpers (`parseMetricValue`, `formatMetricValue`, `computeTilt`, `computeMagneticOffset`, `clampProgress`)
- Ambient aurora + DPR-aware interactive constellation `<canvas>` (with `visibilitychange` auto-pause & resize debounce)
- Fixed top `.scroll-progress` bar + `.site-nav.is-scrolled` elevation
- Pointer physics: card cursor spotlight (`--mx`/`--my`), subtle 3D tilt (`.tilt-card`), magnetic buttons (`.btn-primary`, `.btn-secondary`) gated on fine pointer + hover
- Staggered grid reveals (`.stagger-item` via `IntersectionObserver`)
- Animated count-up metrics (`[data-countup]`)
- Terminal line-by-line boot sequence (`.terminal-boot`)
- Subtle terminal kicker micro-decode (`[data-decode]` / `.section-kicker`)
- Scroll-drawn experience timeline rail & pulsing active dots
- Public `window.DBLabsMotion.refresh(rootEl)` & `window.DBLabsMotion.shake(el)` hooks for dynamically rendered sections!

**Step 4: Run test to verify GREEN**
Run: `node --test tests/motion-engine.test.mjs` -> Expected: PASS.

**Step 5: Commit**
```bash
git add tests/motion-engine.test.mjs assets/js/motion.js
git commit -m "feat(motion): build zero-dependency interactive motion engine"
```

---

### Task 3: Integrate Motion Layer Across All Pages & Dynamic Components

**Files:**
- Modify: `tests/site-integrity.test.mjs` (update JS file count 7 -> 8, assert `motion.css` + `motion.js` loaded on interactive pages, verify `resume.html` omits heavy ambient motion)
- Modify: `index.html`, `about.html`, `experience.html`, `projects.html`, `contact.html`, `404.html`, `resume.html`
- Modify: `assets/js/layout.js`, `assets/js/projects.js`, `assets/js/main.js`, `assets/js/github-live.js`

**Step 1: Add failing integration assertions in `tests/site-integrity.test.mjs`**
Assert all 6 interactive HTML pages load `assets/css/motion.css` and `assets/js/motion.js`, `resume.html` does NOT load `assets/js/motion.js` (keeping printable CV pristine), and `assets/js/` has 8 syntactically valid JS files.

**Step 2: Run test to verify RED**
Run: `node --test tests/site-integrity.test.mjs` -> Expected: FAIL.

**Step 3: Wire `motion.css`, `motion.js`, and dynamic `DBLabsMotion.refresh()` hooks**
- Link `assets/css/motion.css` and `assets/js/motion.js` in `index.html`, `about.html`, `experience.html`, `projects.html`, `contact.html`, `404.html`; add subtle `data-countup`, `.terminal-boot`, `.tilt-card`, `.stagger-grid` markers.
- Add `DBLabsMotion.refresh()` calls after dynamic renders in `main.js`, `projects.js`, `layout.js`, and `github-live.js`, theme icon spin on toggle, copy-button check micro-animation, and error shake in `contact.html` form validation.

**Step 4: Run full verification suite to verify GREEN**
Run: `node --test tests/*.test.mjs` -> Expected: ALL tests PASS (0 failures).

**Step 5: Commit & Finish Branch**
```bash
git add -A
git commit -m "feat(motion): wire interactive animations across all portfolio pages and UI states"
```
Then transition to `finishing-a-development-branch`.
