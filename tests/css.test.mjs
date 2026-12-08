import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const CSS_FILES = [
  'assets/css/tokens.css',
  'assets/css/base.css',
  'assets/css/components.css',
  'assets/css/pages.css',
];

test('all 4 modular CSS stylesheets exist and are non-empty', () => {
  for (const rel of CSS_FILES) {
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), `Missing stylesheet: ${rel}`);
    assert.ok(fs.readFileSync(full, 'utf8').trim().length > 200, `Stylesheet too small: ${rel}`);
  }
});

test('tokens.css defines both dark and light CSS variables with zero !important overrides', () => {
  const css = fs.readFileSync(path.join(ROOT, 'assets/css/tokens.css'), 'utf8');
  assert.match(css, /:root|\[data-theme="dark"\]/);
  assert.match(css, /\[data-theme="light"\]/);
  assert.match(css, /--bg-canvas:/);
  assert.match(css, /--bg-surface:/);
  assert.match(css, /--text-primary:/);
  assert.match(css, /--accent:/);
  assert.doesNotMatch(css, /!important/, 'tokens.css must not use !important overrides');
});

test('base.css includes accessibility focus states, skip-link, and reduced-motion support', () => {
  const css = fs.readFileSync(path.join(ROOT, 'assets/css/base.css'), 'utf8');
  assert.match(css, /\.skip-link/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});

test('components.css styles navbar, footer, cards, modal, lightbox, command palette, and toast', () => {
  const css = fs.readFileSync(path.join(ROOT, 'assets/css/components.css'), 'utf8');
  for (const selector of ['.site-nav', '.site-footer', '.card', '.modal-backdrop', '.lightbox', '.cmdk-backdrop', '.toast-stack']) {
    assert.ok(css.includes(selector), `Missing component selector ${selector}`);
  }
});

test('pages.css includes hero, timeline, stack matrix, contact, and ATS print styles', () => {
  const css = fs.readFileSync(path.join(ROOT, 'assets/css/pages.css'), 'utf8');
  for (const token of ['.hero-grid', '.timeline', '.stack-matrix', '.contact-grid', '.resume-sheet', '@media print']) {
    assert.ok(css.includes(token), `Missing page layout selector ${token}`);
  }
});
