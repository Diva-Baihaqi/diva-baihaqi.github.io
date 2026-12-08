# Kinetic Terminal Capsule — Hero Role Motion Design

**Date:** 2026-12-09  
**Component:** Hero Role Display (`index.html`, `assets/js/data.js`, `assets/css/motion.css`, `assets/js/main.js`)

## Design Specification
Upgrade the plain hero role text (`[>_] Full-Stack Web Developer|`) into an interactive, kinetic terminal capsule cycling through 4 authentic roles:

1. **Full-Stack Web Developer** (`terminal`, emerald accent)
2. **Software Engineer** (`code_blocks`, mint accent)
3. **Problem Solving** (`psychology_alt`, sky accent)
4. **AI Enthusiast** (`auto_awesome`, lime accent)

### Motion Choreography
- **Container**: Pill-framed terminal capsule with subtle animated emerald shimmer border, dynamic role icon badge (`roleIconPop` bounce/rotate on switch), monospace role text, glowing emerald block caret, 4 interactive step dots, and a bottom micro-progress sweep rail.
- **3-Phase Cycle**:
  1. **Micro-Decode + Crisp Typing**: Fast character typing with 1–2 frame scramble glyph at the active head.
  2. **Hold + Progress Sweep**: 2.4s readable dwell while bottom progress rail sweeps `0 -> 100%` (pauses smoothly on pointer hover).
  3. **IDE Selection Highlight Wipe**: 240ms VS Code-style green selection highlight followed by clean wipe transition into the next role & icon.
- **Interaction & Resilience**:
  - Click or press Enter/Space on capsule to advance immediately to the next role.
  - Under OS `prefers-reduced-motion: reduce` (e.g., Windows Battery Saver), roles still transition cleanly via a gentle 3s opacity crossfade instead of freezing permanently on role #1.
