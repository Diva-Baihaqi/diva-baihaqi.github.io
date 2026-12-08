# Rich Tech-Showcase Motion System Design — `diva-baihaqi.github.io`

**Date:** 2026-12-09  
**Style:** Rich Tech-Showcase Motion (Linear / Vercel / Stripe aesthetic)  
**Architecture:** Native Zero-Dependency GPU-Accelerated Motion Engine (`assets/css/motion.css` + `assets/js/motion.js`)

---

## 1. Goals & Principles

Add abundant, tactile, memorable animations across `diva-baihaqi.github.io` while maintaining visual restraint, crisp readability in Dark & Light modes, 60fps smoothness, and full `prefers-reduced-motion` accessibility:

1. **Zero external dependencies**: Pure CSS3 keyframes/custom properties + modular Vanilla JS (UMD pattern testable via `node --test`).
2. **GPU-accelerated only**: Animate `transform`, `opacity`, `filter` (short transitions), and CSS custom properties (`--mx`, `--my`, `--scroll-progress`) to keep frames locked at 60fps.
3. **Adaptive & Battery-Safe**: Pause `<canvas>` automatically on `document.hidden`; restrict hover-physics (spotlight, 3D tilt, magnetic buttons) to `(hover: hover) and (pointer: fine)` devices; disable continuous animations cleanly under `prefers-reduced-motion: reduce`.
4. **Print-safe Resume**: Keep `resume.html` free of particle canvas, 3D tilt, and continuous effects so PDF output stays pristine and ATS-ready.

---

## 2. Motion Choreography Breakdown

### 2.1 Ambient Layer (All portfolio pages except `resume.html`)
- **Floating Emerald Aurora Orbs**: Soft radial emerald meshes behind the dot-grid floating gently over 16–22s cycles (attenuated in Light Mode).
- **Interactive Tech Constellation Canvas (`#ambient-canvas`)**: Lightweight DPR-scaled HTML5 `<canvas>` rendering 38–55 subtle emerald nodes connected by thin proximity edges, gently reacting to pointer position (reduced density on narrow screens, pauses when tab hidden).
- **Scroll Reading Progress Bar**: Fixed 2px emerald gradient rail at the top viewport edge tracking scroll depth `0..1`.

### 2.2 Hero & Entrance Choreography
- **Hero Staggered Cascade**: Status badge → Display headline (with subtle animated emerald gradient shimmer on `Diva Baihaqi`) → Role terminal typing → Lead copy → CTA buttons enter with spring-out easing.
- **Micro Text-Decode**: Subtle ~320ms monospace character decode on terminal kickers (`~/portfolio/flagships`, etc.) on first reveal and hover.
- **Portrait Living Ring**: Conic emerald rotating subtle halo framing `profile.webp`.
- **Terminal Line-by-Line Boot**: Lines inside `diva@dblabs: ~/profile.json` type/appear sequentially with a blinking shell cursor on completion.

### 2.3 Pointer Physics (Fine-Pointer Desktop)
- **Cursor Spotlight Glow**: Every `.card-interactive` renders a subtle radial emerald glow following `--mx`/`--my` inside the card boundary.
- **Subtle 3D Perspective Tilt**: Featured/project cards, hero portrait card, and terminal card tilt gently (clamped to ±4.5°) toward the pointer and spring back on leave.
- **Magnetic Buttons & Light Sheen**: `.btn-primary` and `.btn-secondary` pull gently (±5px max) toward cursor; `.btn-primary` sweeps a subtle diagonal sheen on hover.

### 2.4 Scroll, Page & UI Micro-Interactions
- **Staggered Grid Reveals**: Children inside metrics, projects, capabilities, stack matrix, and contact channels cascade in with 65ms intervals (`opacity`, gentle `blur`, `translateY`).
- **Animated Count-Up Metrics**: Numeric metrics (`7`, `230+`, `3.89`, `4+`, GitHub counts) ease smoothly from `0` to target when scrolled into view while preserving decimal precision and `+` suffixes.
- **Scroll-Drawn Experience Timeline (`experience.html`)**: Dynamic emerald progress rail filling down the vertical `.timeline` spine + pulsing `.timeline-dot` halos when items enter viewport.
- **Navbar Elevation & Icon Micro-Motion**: Elevated backdrop blur/shadow when `scrollY > 24`, subtle brand badge rotation on hover, 180° theme icon spin on toggle.
- **Spring Modals, Lightbox, Command Palette & Filter Re-Entry**: Smooth spring scale/fade entrance (`0.96 -> 1`), crossfade screenshot switcher inside Case Study Modal, staggered re-entry on project filter/tab switches, and invalid form input horizontal shake on `contact.html`.

---

## 3. Verification Strategy
- `tests/motion.test.mjs`: Unit tests for pure motion math (`parseMetricValue`, `formatMetricValue`, `computeTilt`, `computeMagneticOffset`, `clampProgress`), CSS selectors & `@media (prefers-reduced-motion: reduce)` guards in `motion.css`, and page wiring (all 6 interactive pages include `motion.css` + `motion.js`, `resume.html` omits heavy ambient canvas).
- Full regression suite: `node --test tests/*.test.mjs` including syntax check (`node --check`) on all 8 JS modules.
