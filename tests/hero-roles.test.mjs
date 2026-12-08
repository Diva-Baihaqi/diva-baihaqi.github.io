import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');

test('data.js defines 4 structured roleItems matching requested roles with icons and bilingual labels', () => {
  const { PORTFOLIO_DATA } = require(path.join(ROOT, 'assets/js/data.js'));
  const items = PORTFOLIO_DATA.profile.roleItems;
  assert.ok(Array.isArray(items), 'profile.roleItems must be an array');
  assert.equal(items.length, 4);

  const enLabels = items.map((r) => r.label.en);
  assert.deepEqual(enLabels, [
    'Full-Stack Web Developer',
    'Software Engineer',
    'Problem Solving',
    'AI Enthusiast',
  ]);

  for (const item of items) {
    assert.ok(item.icon && typeof item.icon === 'string');
    assert.ok(item.accent && typeof item.accent === 'string');
    assert.ok(item.label.id && typeof item.label.id === 'string');
  }
});

test('main.js exports getNextRoleIndex and buildDecodeFrame pure animation helpers', () => {
  const { getNextRoleIndex, buildDecodeFrame } = require(path.join(ROOT, 'assets/js/main.js'));

  assert.equal(getNextRoleIndex(0, 4), 1);
  assert.equal(getNextRoleIndex(3, 4), 0);
  assert.equal(getNextRoleIndex(0, 0), 0);

  assert.equal(buildDecodeFrame('Software Engineer', 0, '#'), '#');
  assert.equal(buildDecodeFrame('Software Engineer', 4, '#'), 'Soft#');
  assert.equal(buildDecodeFrame('Software Engineer', 17, '#'), 'Software Engineer');
});

test('motion.css defines Kinetic Terminal Capsule styling and IDE highlight-wipe animations', () => {
  const css = fs.readFileSync(path.join(ROOT, 'assets/css/motion.css'), 'utf8');
  for (const token of [
    '.role-capsule',
    '.role-icon-badge',
    '.role-icon-pop',
    '.role-text.is-selecting',
    '.role-caret',
    '.role-progress-fill',
    '.role-dot.is-active',
  ]) {
    assert.ok(css.includes(token), `motion.css missing hero role selector: ${token}`);
  }
});

test('index.html renders interactive Kinetic Terminal Capsule markup', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.match(html, /id="hero-role-capsule"/);
  assert.match(html, /id="role-icon"/);
  assert.match(html, /id="typing-text"/);
  assert.match(html, /id="role-dots"/);
  assert.match(html, /id="role-progress"/);
});
