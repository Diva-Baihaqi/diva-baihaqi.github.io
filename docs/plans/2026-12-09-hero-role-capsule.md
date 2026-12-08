# Kinetic Terminal Capsule Implementation Plan

> **For Antigravity:** Execute in strict single-flow mode with TDD (`RED -> GREEN -> VERIFY -> COMMIT`).

**Goal:** Upgrade the Hero role ticker in `index.html` into an animated, clickable Kinetic Terminal Capsule cycling through `Full-Stack Web Developer`, `Software Engineer`, `Problem Solving`, and `AI Enthusiast`.

**Architecture:** Author structured `profile.roleItems` in `assets/js/data.js`, style the capsule and 3-phase keyframes in `assets/css/motion.css`, add pure testable cycle/decode helpers + interactive controller in `assets/js/main.js`, and wire semantic accessible markup in `index.html`.

**Tech Stack:** HTML5, CSS3 Keyframes & Custom Properties, Vanilla JS ES2022, Node.js `node:test`.

---

### Task 1: Kinetic Terminal Capsule (TDD)

**Files:**
- Create: `tests/hero-roles.test.mjs`
- Modify: `assets/js/data.js`
- Modify: `assets/css/motion.css`
- Modify: `assets/js/main.js`
- Modify: `index.html`
- Modify: `tests/site-integrity.test.mjs`

**Steps:**
1. Write failing `tests/hero-roles.test.mjs` verifying the 4 roles (`Full-Stack Web Developer`, `Software Engineer`, `Problem Solving`, `AI Enthusiast`), pure helpers (`getNextRoleIndex`, `buildDecodeFrame`), capsule CSS selectors, and `index.html` markup.
2. Run `node --test tests/hero-roles.test.mjs` -> verify RED.
3. Implement `data.js`, `motion.css`, `main.js`, `index.html`, and extend `site-integrity.test.mjs` mount IDs.
4. Run `node --test tests/*.test.mjs` -> verify ALL tests GREEN (0 failures).
5. Commit on `feat/hero-role-capsule` and finish branch.
