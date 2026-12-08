# diva-baihaqi.github.io (DBLabs.)

Personal engineering portfolio and ATS-friendly resume of **Diva Baihaqi** — Full-Stack Developer, Laravel & Python Engineer, and AI Integration Builder based in Cirebon, West Java, Indonesia.

**Live Site:** [https://diva-baihaqi.github.io](https://diva-baihaqi.github.io)

## Highlights
- **Zero-Build Modular Static Architecture**: Pure HTML5, native CSS Custom Properties (`tokens.css`, `base.css`, `components.css`, `pages.css`, `motion.css`), and modular vanilla JavaScript (`data.js`, `i18n.js`, `layout.js`, `projects.js`, `github-live.js`, `motion.js`, `main.js`).
- **Rich Tech-Showcase Motion (60fps GPU-Accelerated)**: Interactive emerald constellation `<canvas>`, ambient aurora orbs, scroll progress rail, cursor spotlight glow, subtle 3D card tilt, magnetic buttons with light sheen, animated metric count-ups, terminal boot sequence, scroll-drawn timelines, and strict `prefers-reduced-motion` support.
- **Dark & Light Mode (WCAG AA)**: Instant theme toggling with zero FOUC (`theme-init.js`) and zero `!important` hacks.
- **Bilingual EN / ID**: Full instant English & Indonesian language switching persisted in `localStorage`.
- **Complete GitHub Showcase**: All **7 original GitHub projects** (`SIPABIS-Demo`, `SIPAD-CIAWIASIH`, `Warung-Digital`, `concertx-race-condition-solver`, `SuratKu`, `Awesome-Codex`, `diva-baihaqi.github.io`) with compressed local WebP screenshots, architectural Case Study Modal, and fullscreen Lightbox — plus **5 curated learning forks** neatly separated.
- **Power-User UX**: Keyboard-accessible Command Palette (`Ctrl+K`), Live GitHub API enrichment with 15-minute `sessionStorage` cache & static fallback, interactive Contact Inquiry composer, and print-ready A4 ATS Resume toolbar.

## Pages
| File | Description |
|------|-------------|
| `index.html` | Home — Hero, verified metrics, 3 flagship projects, capabilities, GitHub footprint, CTA |
| `about.html` | Authentic engineering bio, principles, tiered tech stack matrix, and interests |
| `experience.html` | Professional timeline (BPS, Freelance, SEI Networks) and UMC Informatics education |
| `projects.html` | Filterable & searchable catalog of all 7 original repos + 5 forks with Case Study Modal |
| `contact.html` | Direct channels (one-click Copy Email), socials, and static inquiry composer |
| `resume.html` | ATS-friendly printable A4 CV with EN/ID toggle & manual Print/Save PDF toolbar |
| `404.html` | Terminal-styled 404 recovery page |

## Automated Verification
Run the built-in Node.js verification suite (validates asset optimization, CSS tokens, 100% EN/ID key parity, project/fork links, filtering logic, mailto composition, and zero broken local links):

```bash
node --test tests/*.test.mjs
```

## Deployment
Pushing to `main` triggers `.github/workflows/deploy.yml`, which stages only public site files (`_site/`, excluding `docs/` and `tests/`) and deploys automatically to GitHub Pages.
