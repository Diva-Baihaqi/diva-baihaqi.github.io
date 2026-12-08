# Portfolio Redesign Design — `diva-baihaqi.github.io` (DBLabs.)

**Date:** 2026-12-09  
**Repository:** `https://github.com/Diva-Baihaqi/diva-baihaqi.github.io.git`  
**Selected Architecture:** Modular Zero-Build Multi-Page Static Architecture (Pure HTML5 + CSS Design Tokens + Modular Vanilla JS)

---

## 1. Goals & Verified Requirements

Upgrade Diva Baihaqi's static GitHub Pages portfolio (`diva-baihaqi.github.io`) into a cohesive, complete, authentic, and recruiter/client-ready personal engineering site while preserving zero-build simplicity:

1. **Bilingual EN/ID (English default + instant ID toggle)** persisted in `localStorage`.
2. **100% Authentic Content**: Showcase all **7 original public GitHub repositories** (`SIPABIS-Demo`, `SIPAD-CIAWIASIH`, `Warung-Digital`, `concertx-race-condition-solver`, `SuratKu`, `Awesome-Codex`, `diva-baihaqi.github.io`) with real screenshots and deep case studies, plus **5 curated forked repos** (`zero-to-mastery-ml`, `build-your-own-x`, `Python-project-Scripts`, `Ultimate-Win11-Setup`, `hackingtool`) cleanly separated in a dedicated tab.
3. **Real Metrics & Contact**: Replace fabricated counters (`50+ ARTICLES`, `5+ CERTS`) and placeholder email (`diva.baihaqi@example.com`) with verified stats (`7` Original Projects, `230+` Automated Tests in SIPABIS, `3.89` GPA at UMC, `4+` Years Coding) and authentic links (`diva.babah@gmail.com`, GitHub `Diva-Baihaqi`, LinkedIn `diva-baihaqi`, X `@divdev__`, Linktree `divdev_`).
4. **Upgraded DBLabs. Dark Emerald Tech Identity**: High-craft dark carbon-obsidian & emerald aesthetic with first-class WCAG AA Light Mode via native CSS Variables (eliminating runtime Tailwind CDN and brittle `!important` overrides).
5. **Clean Engineering Hygiene**: Zero external temporary Google image URLs (`lh3.googleusercontent.com`), compressed local WebP screenshots (< 200 KB each), zero dead `href="#"` links, single consolidated GitHub Pages workflow, full SEO/a11y polish, and an ATS-friendly interactive Resume view without forced `window.print()`.

---

## 2. Visual Design System & File Architecture

### 2.1 Color & Surface Tokens (`assets/css/tokens.css`)
- **Dark Mode (`[data-theme="dark"]`, default)**:
  - Canvas: `#0A0E12`
  - Elevated surfaces: `#11171D` (cards), `#171F27` (subtle panels/inputs), `#1E2832` (hover)
  - Borders: `rgba(132, 204, 108, 0.14)` (default), `rgba(109, 214, 114, 0.42)` (hover/active)
  - Text: `#EDF2EC` (primary), `#9CA8A0` (secondary), `#6D7B72` (muted)
  - Brand accents: `#6DD672` (primary emerald), `#43B02A` (solid CTA/accent), `#A7F3A0` (highlight mint), `#071A0A` (on-primary text)
- **Light Mode (`[data-theme="light"]`)**:
  - Canvas: `#F6FAF6`
  - Elevated surfaces: `#FFFFFF` (cards), `#EDF4EE` (subtle panels), `#E2ECE4` (hover)
  - Borders: `#D6E3D8` (default), `#2A8A3E` (hover/active)
  - Text: `#0F1A14` (primary), `#3F5246` (secondary), `#5E7165` (muted)
  - Brand accents: `#1F7A32` (primary emerald, AA contrast ≥ 5:1 on white), `#156326` (solid CTA), `#FFFFFF` (on-primary text)

### 2.2 Typography & Portrait Treatment
- **Headings / Brand**: `Space Grotesk` (tight display tracking, bold clear hierarchy)
- **Body**: `Inter` (clean legibility, generous line-height `1.65`)
- **Code / Labels / Metrics**: `JetBrains Mono` (terminal badges, stack tags, dates, counters)
- **Portrait**: Display `image/profile.jpg` (converted/optimized as `assets/images/profile.webp`, retaining `image/profile.jpg` fallback) cleanly with an editorial dark/light contrast frame — removing `mix-blend-luminosity` so the pencil-sketch portrait renders sharply.

### 2.3 File Structure
```text
diva-baihaqi.github.io/
├── index.html                  # Home: Hero, Metrics, 3 Flagships, Capabilities, Live GitHub, CTA
├── about.html                  # Authentic bio, Engineering Principles, Tech Stack Matrix, Interests
├── experience.html             # Work history, Featured Education (UMC/SMK/Pesantren), Earlier Education
├── projects.html               # Filterable/searchable 7 Original Projects + 5 Forks tab + Case Study Modal
├── contact.html                # Direct contact cards (copy email), social links, interactive inquiry composer
├── resume.html                 # ATS-friendly printable CV with floating toolbar (Print, EN/ID, Back)
├── 404.html                    # Terminal-styled 404 recovery page
├── favicon.svg                 # Crisp DBLabs. emerald vector favicon
├── robots.txt                  # Search engine crawl directives
├── sitemap.xml                 # Canonical XML sitemap for diva-baihaqi.github.io
├── .nojekyll                   # Ensure GitHub Pages serves static files directly
├── assets/
│   ├── css/
│   │   ├── tokens.css          # Dark/Light theme tokens, typography scale, spacing, radii
│   │   ├── base.css            # Modern reset, grid/container utilities, focus-visible, skip link, motion
│   │   ├── components.css      # Navbar, mobile drawer, footer, cards, pills, modal, lightbox, Ctrl+K, toast
│   │   └── pages.css           # Hero terminal, bento grid, timeline, stack matrix, contact, resume print
│   ├── js/
│   │   ├── theme-init.js       # Small head-blocking script applying theme & lang before paint (zero FOUC)
│   │   ├── data.js             # Single source of truth (EN/ID translations, profile, 7+5 repos, career, stack)
│   │   ├── i18n.js             # Instant EN/ID language switching & DOM sync
│   │   ├── layout.js           # Shared navbar, footer, mobile menu, Ctrl+K command palette, toast helper
│   │   ├── projects.js         # Category filter, search, Original/Forks switcher, Case Study Modal & Lightbox
│   │   ├── github-live.js      # GitHub API live stats enrichment with sessionStorage cache & static fallback
│   │   └── main.js             # Page initializer, IntersectionObserver reveal, hero typing, contact composer
│   └── images/
│       ├── profile.webp        # Optimized portrait
│       └── projects/           # Compressed local WebP screenshots from GitHub repos + custom SVG previews
├── tests/
│   └── verify-site.mjs         # Automated Node verification suite (i18n parity, links, assets, HTML checks)
└── .github/workflows/
    └── deploy.yml              # Single consolidated GitHub Pages workflow (excludes docs/ & tests/ from artifact)
```
Legacy duplicate `.github/workflows/static.yml`, `assets/style.css`, and `assets/main.js` will be removed cleanly.

---

## 3. Page Architecture & Authentic Content Curation

### 3.1 Home (`index.html`)
- **Hero Split**: Availability status pill (`Available for Opportunities • Cirebon, ID`), display heading (`Diva Baihaqi`), interactive terminal role cycler, concise engineering value proposition, primary CTAs (*Explore Projects*, *Contact Me*), editorial portrait card, and mini terminal readout (`diva@dblabs:~$ cat stack.json`).
- **4 Verified Metric Cards**: `7` Original Projects, `230+` Automated Tests (SIPABIS), `3.89` Informatics GPA (UMC), `4+` Years Building Software.
- **Featured Flagship Projects (3-column balanced grid)**:
  1. `SIPABIS-Demo` — Laravel 11 Office Inventory & Stock Opname Platform + Multi-Provider AI Assistant
  2. `SIPAD-CIAWIASIH` — Smart Village E-Government Platform + Gemini AI Chatbot (*LANA*) & WhatsApp Gateway
  3. `ConcertX Race Condition Solver` — High-Concurrency Redis Distributed Mutex (`SET NX`) Simulator & Benchmark
- **Core Capabilities (4 Bento Cards)**: Full-Stack Web Engineering, AI & LLM Integration, Public Sector / Enterprise Systems, Cloud & DevOps Automation.
- **Live GitHub Snapshot**: Dynamic/cached profile card (public repos, stars, followers, primary languages, link to GitHub profile) + Contact CTA banner.

### 3.2 Projects (`projects.html`)
- **Source Tabs**: `Original Projects (7)` (default) and `Forks & Learning (5)`.
- **Filters & Search**: Category pills (`All`, `Full-Stack`, `AI & Automation`, `Distributed Systems`, `Open Source`) + instant keyword search across title, stack, and description.
- **All 7 Original GitHub Projects** (each opens a detailed Case Study Modal):
  1. **SIPABIS-Demo** (`Laravel 11`, `PHP 8.2+`, `Tailwind CSS 3.4`, `Alpine.js 3`, `Chart.js 4`, `MySQL 8`, `PhpSpreadsheet`, `Docker`, `Multi-Provider AI`) — 727 catalog items, 230+ PHPUnit tests, PSD-133 & BASO Stock Opname. Real screenshots downloaded & compressed from `Diva-Baihaqi/SIPABIS-Demo`.
  2. **SIPAD-CIAWIASIH** (`Python 3`, `Flask`, `MySQL`, `Tailwind CSS`, `Alpine.js`, `Google Gemini API`, `WhatsApp Gateway`, `xhtml2pdf`) — Multi-role village e-gov portal + *LANA* AI assistant. Real screenshots downloaded & compressed from `Diva-Baihaqi/SIPAD-CIAWIASIH`.
  3. **Warung-Digital** (`PHP 8 Native`, `Tailwind CSS`, `MySQL`, `JavaScript`) — Neo-Brutalism e-commerce platform, 3★, live demo `https://kelompok5-ti23b.unaux.com/`. Real screenshots downloaded & compressed from `Diva-Baihaqi/Warung-Digital`.
  4. **ConcertX Race Condition Solver** (`Node.js`, `Express.js`, `Redis`, `Chart.js`, `Tailwind CSS`) — 1,000+ concurrent ticket-war simulation comparing unsafe race conditions vs Redis `SET NX` distributed mutex. Real screenshots downloaded & compressed from `Diva-Baihaqi/concertx-race-condition-solver`.
  5. **SuratKu** (`Node.js`, `Express.js`, `EJS`, `MySQL2`, `Bootstrap 5`, `Bcrypt`, `CSURF`) — Digital incoming/outgoing correspondence management with RBAC, CSRF protection, and activity audit logs. Custom crisp SVG architecture/UI preview.
  6. **Awesome-Codex** (`Markdown`, `LLM Engineering`, `Prompt Templates`, `Open Source`) — Curated developer knowledge hub for AI-assisted coding workflows and prompt patterns. Custom crisp SVG visual.
  7. **diva-baihaqi.github.io** (`HTML5`, `CSS Design Tokens`, `Vanilla JS`, `GitHub Actions`) — This zero-build bilingual personal engineering platform & ATS resume. Custom crisp SVG visual.
- **5 Curated Forks** (`Forks & Learning` tab): `zero-to-mastery-ml`, `build-your-own-x`, `Python-project-Scripts`, `Ultimate-Win11-Setup`, `hackingtool` — clearly badged as *Fork* with original purpose & GitHub link.

### 3.3 About (`about.html`)
- Authentic profile narrative aligned with GitHub README (PHP/Laravel, Python/Flask, Node.js, modern web UI, cloud & AI exploration).
- Engineering Principles (3–4 concise tenets: Clean Architecture, Testable Reliability, Practical AI, User-First Delivery).
- Grouped **Tech Stack Matrix** using honest proficiency tiers (`Core`, `Proficient`, `Familiar`) instead of arbitrary percentages, spanning Languages & Frameworks, Databases & Cloud, AI & Data, and Tooling & Workflow.
- Personal Interests & Community focus.

### 3.4 Experience (`experience.html`)
- **Professional Experience**:
  - **BPS (Badan Pusat Statistik) Kabupaten Cirebon** — Economic Census 2026 Enumerator & Systems Inspiration (`2026`, Contract)
  - **Freelance Full-Stack Web Developer** — Self-Employed (`2022 – Present`, Remote)
  - **SEI Networks** — Social Media Marketer & Community Manager (`2022 – 2023`, Remote Freelance)
- **Education**:
  - Highlighted: **Muhammadiyah University of Cirebon (UMC)** (S1 Informatics Engineering, `2023 – 2026 Expected`, GPA `3.89 / 4.00`), **SMK NU Mekanika** (`2018 – 2021`), **Al-Hidayah Islamic Boarding School — Buntet Pesantren** (`2018 – 2021`, Discipline/Leadership/Ethics).
  - Collapsible/compact **Earlier Education** block: SMPN 01 Susukanlebak, SDN 03 Ciawiasih, Al-Ikhlas Madrasah Diniyah, TK Al-Hidayah.

### 3.5 Contact (`contact.html`)
- Availability card (`Cirebon, West Java • WIB / UTC+7`, Open to Full-Time, Internship & Freelance).
- Direct channels: Email (`diva.babah@gmail.com`) with one-click Copy + Toast, GitHub, LinkedIn, X (`@divdev__`), Linktree (`divdev_`).
- Interactive Static Inquiry Form: client-side validation + Subject/Type selector + builds pre-filled `mailto:` launch OR copies formatted message to clipboard with confirmation feedback.

### 3.6 Resume (`resume.html`) & 404 (`404.html`)
- `resume.html`: Crisp ATS-friendly A4 resume layout with a non-printable floating toolbar (*Print / Save PDF*, *Toggle EN/ID*, *Back to Portfolio*). Removes forced auto-`window.print()` timeout. Synced dynamically with `data.js` so EN/ID and project/contact updates stay consistent.
- `404.html`: Branded terminal error screen with quick links and `Ctrl+K` hint.

---

## 4. Interactivity, Error Handling, A11y, & Verification

### 4.1 Interactive Components
- **Case Study Modal & Screenshot Lightbox**: Opens from any project card (`Home` or `Projects`). Shows summary, Problem → Solution table/cards, key features, metrics badges, tech stack pills, multi-screenshot switcher with fullscreen zoom, and direct GitHub/Live links. Supports keyboard `Escape`, click-outside close, and focus restoration.
- **Command Palette (`Ctrl+K` / `Cmd+K` or Navbar Trigger)**: Fuzzy-filters pages, all 7 projects (opens Case Study or navigates), and quick actions (Toggle Theme, Switch Language EN/ID, Copy Email, Open CV).
- **Live GitHub Enrichment (`github-live.js`)**: Fetches `users/Diva-Baihaqi` and `users/Diva-Baihaqi/repos?per_page=100` with 4s `AbortController` timeout and 15-minute `sessionStorage` cache. Merges live star counts, followers, and last-pushed dates seamlessly onto rendered UI.

### 4.2 Error Handling & Resilience
- GitHub API offline / 403 rate-limit / timeout: Silently falls back to verified snapshot values inside `data.js` without UI breakage or noisy errors.
- Image load failure: Clean styled placeholder fallback via `onerror` handler.
- Reduced motion: Respects `@media (prefers-reduced-motion: reduce)` by disabling scroll transitions and typing animation loops.

### 4.3 Verification Plan
1. **Automated Verification (`tests/verify-site.mjs`)**:
   - Validates 100% EN/ID key parity in `data.js`.
   - Validates all 7 original projects + 5 forks have real `https://github.com/Diva-Baihaqi/...` URLs and zero `href="#"` placeholders.
   - Verifies every local `src`/`href` image, CSS, and JS asset exists on disk, has zero `lh3.googleusercontent.com` references, zero `cdn.tailwindcss.com` references, and images are optimized (< 300 KB).
   - Verifies single GitHub Pages workflow (`.github/workflows/deploy.yml` exists, `static.yml` removed) and valid semantic landmarks across all HTML files.
2. **Live Browser Verification**:
   - Serve locally via HTTP server and inspect every page (`index`, `about`, `experience`, `projects`, `contact`, `resume`, `404`) across Desktop (1440px) & Mobile (390px), Dark & Light Mode, EN & ID, Case Study Modal, Command Palette (`Ctrl+K`), Copy Email toast, Contact composer, and zero console/network errors.
