# Portfolio Redesign (`diva-baihaqi.github.io`) Implementation Plan

> **For Antigravity:** REQUIRED WORKFLOW: Use `.agent/workflows/execute-plan.md` (or `executing-plans` + `single-flow-task-execution`) to execute this plan in single-flow mode.

**Goal:** Rebuild `diva-baihaqi.github.io` into a complete, authentic, bilingual (EN/ID), zero-build static portfolio and ATS resume featuring all 7 original GitHub projects + 5 curated forks, real compressed screenshots, native Dark/Light CSS design tokens, Case Study Modal, Command Palette (`Ctrl+K`), Live GitHub enrichment, and a consolidated GitHub Pages workflow.

**Architecture:** Modular zero-build multi-page static site (`index.html`, `about.html`, `experience.html`, `projects.html`, `contact.html`, `resume.html`, `404.html`) powered by native CSS custom properties (`tokens.css`, `base.css`, `components.css`, `pages.css`) and decoupled vanilla JS modules (`theme-init.js`, `data.js`, `i18n.js`, `layout.js`, `projects.js`, `github-live.js`, `main.js`). All data is authored once in `assets/js/data.js` and tested with Node's built-in test runner (`node --test`).

**Tech Stack:** HTML5, CSS3 Custom Properties (Dark/Light tokens), Vanilla JavaScript (ES2022, zero external runtime frameworks), Google Fonts (`Space Grotesk`, `Inter`, `JetBrains Mono`), Material Symbols Outlined, WebP + SVG local assets, GitHub Actions Pages deploy, Node.js `node:test` verification suite.

---

### Task 1: Project Hygiene, Real GitHub Screenshots & Bespoke SVG Assets

**Files:**
- Create: `tests/assets.test.mjs`
- Create: `assets/images/profile.webp`
- Create: `assets/images/projects/sipabis-home.webp`, `sipabis-admin.webp`, `sipabis-ai.webp`, `sipabis-baso.webp`
- Create: `assets/images/projects/sipad-home.webp`, `sipad-admin.webp`, `sipad-lana.webp`
- Create: `assets/images/projects/warung-home.webp`, `warung-detail.webp`, `warung-member.webp`
- Create: `assets/images/projects/concertx-dashboard.webp`, `concertx-benchmark.webp`
- Create: `assets/images/projects/suratku-preview.svg`, `awesome-codex-preview.svg`, `portfolio-preview.svg`
- Create: `favicon.svg`, `.nojekyll`, `robots.txt`, `sitemap.xml`
- Modify: `.github/workflows/deploy.yml`
- Delete: `.github/workflows/static.yml`, `image/project/sipad.png`

**Step 1: Write failing asset & deployment hygiene test (`tests/assets.test.mjs`)**
Assert existence and size cap (< 300 KB) of every local WebP/SVG project image, `assets/images/profile.webp`, `favicon.svg`, `.nojekyll`, `robots.txt`, `sitemap.xml`, absence of duplicate `.github/workflows/static.yml`, and clean staging exclusion (`docs/`, `tests/`) inside `.github/workflows/deploy.yml`.

**Step 2: Run test to verify RED**
Run: `node --test tests/assets.test.mjs`
Expected: FAIL (missing optimized images, SVGs, SEO files, duplicate `static.yml`).

**Step 3: Download & optimize real GitHub screenshots + create bespoke SVGs + fix workflow**
- Fetch real screenshots from `Diva-Baihaqi/SIPABIS-Demo`, `SIPAD-CIAWIASIH`, `Warung-Digital`, `concertx-race-condition-solver` via Node `fetch`, convert PNGs to optimized WebP (`max-width: 1280`, quality 82) with `ffmpeg`, and convert `image/profile.jpg` to `assets/images/profile.webp` (retaining `image/profile.jpg` for legacy safety while removing bloated 2.57 MB `image/project/sipad.png`).
- Author crisp custom SVG architecture/UI previews for `SuratKu`, `Awesome-Codex`, and `diva-baihaqi.github.io`, plus emerald `favicon.svg`, `.nojekyll`, `robots.txt`, and `sitemap.xml`.
- Consolidate `.github/workflows/deploy.yml` (stage public site to `_site/` excluding `.git`, `.github`, `docs`, `tests`) and remove `.github/workflows/static.yml`.

**Step 4: Run test to verify GREEN**
Run: `node --test tests/assets.test.mjs`
Expected: PASS (0 failures).

**Step 5: Commit**
```bash
git add -A
git commit -m "chore: add optimized GitHub project assets, SEO files, and single Pages workflow"
```

---

### Task 2: Design System CSS Architecture (`tokens.css`, `base.css`, `components.css`, `pages.css`)

**Files:**
- Create: `tests/css.test.mjs`
- Create: `assets/css/tokens.css`
- Create: `assets/css/base.css`
- Create: `assets/css/components.css`
- Create: `assets/css/pages.css`

**Step 1: Write failing CSS design system test (`tests/css.test.mjs`)**
Assert all 4 stylesheets exist, define `[data-theme="dark"]` and `[data-theme="light"]` token blocks, zero `!important` light-mode hacks, contain `prefers-reduced-motion`, `:focus-visible`, `.skip-link`, `.modal`, `.cmdk`, `.toast`, and `@media print` resume styling.

**Step 2: Run test to verify RED**
Run: `node --test tests/css.test.mjs`
Expected: FAIL (files missing).

**Step 3: Implement the 4 modular CSS stylesheets**
- `tokens.css`: Complete DBLabs Dark Emerald Tech & WCAG AA Light Mode variables, font stacks, fluid display typography, spacing scale, shadows, radii, z-index layers.
- `base.css`: Modern box-sizing reset, ambient dot-grid & subtle emerald radial vignette, responsive container/grid helpers, `.skip-link`, `:focus-visible`, scroll reveal transitions with `prefers-reduced-motion` support.
- `components.css`: Glass sticky navbar with active indicator, EN/ID pill toggle, theme toggle, `Ctrl+K` trigger, mobile drawer, editorial cards, badge variants, Case Study Modal + gallery lightbox, Command Palette overlay, toast stack, footer.
- `pages.css`: Hero split + terminal card + sharp portrait frame, 4-stat strip, capabilities bento grid, project filter bar & tabs, career/education timeline & collapsible earlier education, tech stack matrix cards, contact cards & form, ATS A4 printable resume & floating toolbar, 404 terminal page.

**Step 4: Run test to verify GREEN**
Run: `node --test tests/css.test.mjs`
Expected: PASS.

**Step 5: Commit**
```bash
git add tests/css.test.mjs assets/css/
git commit -m "feat(styles): build modular DBLabs Dark/Light CSS design system"
```

---

### Task 3: Centralized Bilingual Data Store & i18n Engine (`theme-init.js`, `data.js`, `i18n.js`)

**Files:**
- Create: `tests/data-i18n.test.mjs`
- Create: `assets/js/theme-init.js`
- Create: `assets/js/data.js`
- Create: `assets/js/i18n.js`

**Step 1: Write failing data & i18n test (`tests/data-i18n.test.mjs`)**
Assert:
- `PORTFOLIO_DATA` exports profile with authentic contact (`diva.babah@gmail.com`, GitHub, LinkedIn, X, Linktree) and zero `example.com` placeholders.
- `projects` contains all 7 original repos (`SIPABIS-Demo`, `SIPAD-CIAWIASIH`, `Warung-Digital`, `concertx-race-condition-solver`, `SuratKu`, `Awesome-Codex`, `diva-baihaqi.github.io`), each with valid `https://github.com/Diva-Baihaqi/...` URL, non-empty bilingual EN/ID title/summary/problem/solution/features/highlights, metrics, stack, and existing local screenshots.
- `forks` contains all 5 forked repos (`zero-to-mastery-ml`, `build-your-own-x`, `Python-project-Scripts`, `Ultimate-Win11-Setup`, `hackingtool`).
- `i18n.en` and `i18n.id` have 100% key parity (no missing keys in either language).
- `resolveTranslation(lang, key)` returns exact string and falls back gracefully to EN.

**Step 2: Run test to verify RED**
Run: `node --test tests/data-i18n.test.mjs`
Expected: FAIL (`data.js` / `i18n.js` missing).

**Step 3: Implement `theme-init.js`, `data.js`, and `i18n.js`**
- `theme-init.js`: Lightweight synchronous `<head>` script setting `document.documentElement.dataset.theme` and `dataset.lang` from `localStorage` before first paint (zero FOUC).
- `data.js`: Complete UMD/global+ESM-compatible (`window.DBLabsData` + `export`) bilingual data store covering profile, verified metrics, 7 rich original project case studies, 5 curated forks, 4 core capabilities, engineering principles, grouped tech stack tiers (`Core`, `Proficient`, `Familiar`), work experience, featured + earlier education, and full `en`/`id` UI dictionary.
- `i18n.js`: Language getter/setter, `t(key)`, DOM translator (`[data-i18n]`, `[data-i18n-placeholder]`, `[data-i18n-aria]`), custom `dblabs:langchange` event dispatch so dynamic sections re-render immediately.

**Step 4: Run test to verify GREEN**
Run: `node --test tests/data-i18n.test.mjs`
Expected: PASS.

**Step 5: Commit**
```bash
git add tests/data-i18n.test.mjs assets/js/theme-init.js assets/js/data.js assets/js/i18n.js
git commit -m "feat(data): add bilingual EN/ID data store, i18n engine, and anti-FOUC init"
```

---

### Task 4: Shared Layout Chrome, Command Palette (`Ctrl+K`), Live GitHub Enrichment & Page Runtime

**Files:**
- Create: `tests/modules.test.mjs`
- Create: `assets/js/layout.js`
- Create: `assets/js/github-live.js`
- Create: `assets/js/main.js`
- Delete: `assets/style.css`, `assets/main.js`

**Step 1: Write failing runtime modules test (`tests/modules.test.mjs`)**
Test pure helper functions exported by `github-live.js` (cache validity, fallback merge preserving static data on API failure, relative date formatter), `layout.js` (command palette search filtering across pages/projects/actions), and `main.js` (contact inquiry validator & `mailto:` URL builder).

**Step 2: Run test to verify RED**
Run: `node --test tests/modules.test.mjs`
Expected: FAIL.

**Step 3: Implement `layout.js`, `github-live.js`, and `main.js`, remove legacy files**
- `layout.js`: Renders accessible sticky navbar (brand `DBLabs.`, Home/About/Experience/Projects/Contact links with active state, EN/ID switcher, Dark/Light toggle, `Ctrl+K` button, View CV CTA, mobile menu drawer), rich footer (brand, quick links, real social icon buttons, copyright, back-to-top), global Toast notification system, and keyboard-accessible Command Palette (`Ctrl+K` / `Cmd+K` / `Escape` / Arrow keys).
- `github-live.js`: Fetches `users/Diva-Baihaqi` & repos with 4s `AbortController` timeout and 15-minute `sessionStorage` cache; merges live stars, followers, repo count, and last-pushed dates onto DOM elements with silent static fallback on failure.
- `main.js`: Bootstraps scroll reveal (`IntersectionObserver`), hero role typing effect (respecting `prefers-reduced-motion`), copy-to-clipboard buttons, About/Experience/Home dynamic renders, collapsible Earlier Education toggle, and Contact inquiry form validation + `mailto:` / Copy Message actions.
- Remove superseded `assets/style.css` and `assets/main.js`.

**Step 4: Run test to verify GREEN**
Run: `node --test tests/modules.test.mjs`
Expected: PASS.

**Step 5: Commit**
```bash
git add -A
git commit -m "feat(ui): add shared layout chrome, Ctrl+K palette, live GitHub sync, and runtime"
```

---

### Task 5: Projects Filter, Search, Case Study Modal & Screenshot Lightbox (`projects.js`)

**Files:**
- Create: `tests/projects-filter.test.mjs`
- Create: `assets/js/projects.js`

**Step 1: Write failing filter & case-study logic test (`tests/projects-filter.test.mjs`)**
Assert pure functions:
- `filterProjects(items, { category, query, lang })` filters accurately by category (`all`, `fullstack`, `ai`, `systems`, `opensource`) and case-insensitive keyword across title, stack, and bilingual summary.
- `getProjectBySlug(slug)` finds each of the 7 original repos cleanly and returns `null` for unknown slug.
- Supports deep-linking via URL hash/query (`projects.html?project=sipabis-demo`).

**Step 2: Run test to verify RED**
Run: `node --test tests/projects-filter.test.mjs`
Expected: FAIL.

**Step 3: Implement `assets/js/projects.js`**
- Renders balanced 3-card Featured Flagships on `index.html` and full tabbed catalog (`Original Projects (7)` / `Forks & Learning (5)`) with live counts, category chips, search input, and empty-state reset on `projects.html`.
- Implements full **Case Study Modal** (summary, status badge, verified metrics, Problem → Solution comparison, architecture/feature bullet list, tech stack tags, interactive multi-screenshot thumbnail switcher + click-to-zoom **Lightbox**, GitHub & Live Demo links, keyboard `Escape` + focus restore) accessible from BOTH Home and Projects pages.

**Step 4: Run test to verify GREEN**
Run: `node --test tests/projects-filter.test.mjs`
Expected: PASS.

**Step 5: Commit**
```bash
git add tests/projects-filter.test.mjs assets/js/projects.js
git commit -m "feat(projects): add filterable project catalog, case study modal, and lightbox"
```

---

### Task 6: Core Portfolio Pages (`index.html`, `about.html`, `experience.html`, `projects.html`)

**Files:**
- Create: `tests/pages-core.test.mjs`
- Modify: `index.html`, `about.html`, `experience.html`, `projects.html`

**Step 1: Write failing HTML architecture & quality test (`tests/pages-core.test.mjs`)**
For each of `index.html`, `about.html`, `experience.html`, `projects.html`, assert:
- Loads `assets/js/theme-init.js` in `<head>` before CSS
- Links `favicon.svg`, `tokens.css`, `base.css`, `components.css`, `pages.css`
- Has `<meta name="description">`, Open Graph (`og:title`, `og:description`, `og:type`), canonical `<link>`
- Has `.skip-link`, `<main id="main-content">`
- Zero `cdn.tailwindcss.com`, zero `lh3.googleusercontent.com`, zero `href="#"`, zero `example.com`

**Step 2: Run test to verify RED**
Run: `node --test tests/pages-core.test.mjs`
Expected: FAIL (legacy HTML still uses Tailwind CDN, Google temporary URLs, `href="#"`).

**Step 3: Build upgraded semantic HTML pages**
Author clean, well-structured, SEO-friendly `index.html`, `about.html`, `experience.html`, and `projects.html` matching Section 2 & 3 of the design specification.

**Step 4: Run test to verify GREEN**
Run: `node --test tests/pages-core.test.mjs`
Expected: PASS.

**Step 5: Commit**
```bash
git add tests/pages-core.test.mjs index.html about.html experience.html projects.html
git commit -m "feat(pages): rebuild Home, About, Experience, and Projects pages"
```

---

### Task 7: Contact, ATS Printable Resume, 404 Page, Site Integrity Suite & README

**Files:**
- Create: `tests/pages-extra.test.mjs`
- Create: `tests/site-integrity.test.mjs`
- Create: `contact.html`, `404.html`
- Modify: `resume.html`, `README.md`

**Step 1: Write failing tests (`tests/pages-extra.test.mjs` & `tests/site-integrity.test.mjs`)**
- `pages-extra.test.mjs`: Assert `contact.html` (real email `diva.babah@gmail.com`, social channels, inquiry form), `resume.html` (real email, NO auto `window.print()`, has print toolbar & EN/ID switch), and `404.html` (branded recovery + home link).
- `site-integrity.test.mjs`: Crawl ALL `.html` files and `data.js` local asset references (`src="..."`, `href="..."` for local files), assert 100% exist on disk, zero broken internal links, zero `lh3.googleusercontent.com`, zero `cdn.tailwindcss.com`, zero `href="#"`, zero `example.com`.

**Step 2: Run tests to verify RED**
Run: `node --test tests/pages-extra.test.mjs tests/site-integrity.test.mjs`
Expected: FAIL (`contact.html` & `404.html` missing, legacy `resume.html` still has `example.com` & auto-print).

**Step 3: Implement `contact.html`, `resume.html`, `404.html`, and update `README.md`**
- `contact.html`: Direct contact cards, Copy Email button, official socials (GitHub, LinkedIn, X, Linktree), timezone/availability badge, interactive Inquiry Form with Mailto + Copy Message actions.
- `resume.html`: Crisp ATS A4 resume synced with `data.js` (EN/ID switchable), floating non-print toolbar (*Print / Save PDF*, *EN/ID*, *Back to Portfolio*), zero automatic `window.print()`.
- `404.html`: Terminal-styled 404 screen with quick navigation and `Ctrl+K` hint.
- `README.md`: Concise updated overview reflecting the modular zero-build architecture, bilingual support, pages, local dev, and automated verification command.

**Step 4: Run full test suite to verify GREEN**
Run: `node --test tests/*.test.mjs`
Expected: ALL tests PASS (0 failures).

**Step 5: Commit**
```bash
git add -A
git commit -m "feat(pages): add Contact, ATS Resume, 404 page, integrity tests, and updated README"
```

---

### Task 8: Live Browser Verification, Visual Audit & Final Polish

**Files:**
- Verify all pages live via local HTTP server + `browser` subagent
- Fix any visual, spacing, contrast, responsive, or interaction defects found

**Step 1: Launch local static server**
Serve `C:\laragon\www\github\diva-baihaqi.github.io` on `http://127.0.0.1:4173` (daemon task).

**Step 2: Live browser visual & functional verification**
Delegate to `browser` subagent to inspect:
- Desktop (1440×900) & Mobile (390×844) across `index.html`, `projects.html`, `about.html`, `experience.html`, `contact.html`, `resume.html`, `404.html`
- Dark Mode & Light Mode contrast and visual polish
- EN ↔ ID instant language switch
- Case Study Modal open, screenshot gallery switching, lightbox zoom, Escape close
- Command Palette (`Ctrl+K`) open, filter, and close
- Zero console errors, zero 404 network failures, crisp portrait & screenshots

**Step 3: Apply any polish fixes + stop dev server + re-run complete automated test suite**
Run: `node --test tests/*.test.mjs`
Expected: ALL tests PASS with fresh output evidence.

**Step 4: Commit any polish fixes & complete via `finishing-a-development-branch`**
