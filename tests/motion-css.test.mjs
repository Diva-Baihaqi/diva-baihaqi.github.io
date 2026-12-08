import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

test('motion.css exists and defines ambient aurora, canvas, scroll progress, spotlight, tilt, and spring UI animations', () => {
  const cssPath = path.join(ROOT, 'assets/css/motion.css');
  assert.ok(fs.existsSync(cssPath), 'Missing assets/css/motion.css');
  const css = fs.readFileSync(cssPath, 'utf8');

  const requiredTokens = [
    '.ambient-aurora',
    '#ambient-canvas',
    '.scroll-progress',
    '.site-nav.is-scrolled',
    '--mx',
    '--my',
    '.tilt-card',
    '.btn-primary::after',
    '.stagger-item',
    '.portrait-ring',
    '.terminal-line',
    '.timeline-progress',
    '.shake-error',
    '@keyframes',
    'prefers-reduced-motion: reduce',
  ];

  for (const token of requiredTokens) {
    assert.ok(css.includes(token), `motion.css missing required motion selector/rule: ${token}`);
  }
});

test('motion.css tunes effects cleanly for light mode without breaking accessibility', () => {
  const css = fs.readFileSync(path.join(ROOT, 'assets/css/motion.css'), 'utf8');
  assert.match(css, /\[data-theme="light"\]/);
  assert.match(css, /prefers-reduced-motion:\s*reduce[\s\S]*animation:\s*none/i);
});
