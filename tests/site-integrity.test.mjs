import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const ALL_HTML = [
  'index.html',
  'about.html',
  'experience.html',
  'projects.html',
  'contact.html',
  'resume.html',
  '404.html',
];

test('all 7 HTML pages exist and every local src/href reference resolves on disk', () => {
  for (const file of ALL_HTML) {
    const full = path.join(ROOT, file);
    assert.ok(fs.existsSync(full), `Missing HTML page: ${file}`);
    const html = fs.readFileSync(full, 'utf8');

    const matches = html.matchAll(/\b(?:src|href)="([^"]+)"/g);
    for (const m of matches) {
      const target = m[1];
      if (
        target.startsWith('http://') ||
        target.startsWith('https://') ||
        target.startsWith('mailto:') ||
        target.startsWith('#')
      ) {
        if (target === '#') {
          assert.fail(`${file}: contains dead href="#"`);
        }
        continue;
      }
      const cleanPath = target.split('?')[0].split('#')[0];
      const resolved = path.join(ROOT, cleanPath);
      assert.ok(fs.existsSync(resolved), `${file}: broken local asset/link "${target}"`);
    }
  }
});

test('no HTML page uses legacy Tailwind CDN, temporary Google image URLs, or example.com', () => {
  for (const file of ALL_HTML) {
    const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
    assert.doesNotMatch(html, /cdn\.tailwindcss\.com/i, `${file}: Tailwind CDN found`);
    assert.doesNotMatch(html, /lh3\.googleusercontent\.com/i, `${file}: temporary Google image URL found`);
    assert.doesNotMatch(html, /example\.com/i, `${file}: example.com placeholder found`);
  }
});

test('README.md documents the upgraded zero-build architecture, pages, and test command', () => {
  const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  assert.match(readme, /contact\.html/);
  assert.match(readme, /404\.html/);
  assert.match(readme, /node --test/);
  assert.doesNotMatch(readme, /Tailwind CSS \(CDN\)/i);
});

test('every data-i18n attribute across all 7 HTML files exists in both EN and ID dictionaries', () => {
  const { PORTFOLIO_DATA } = require(path.join(ROOT, 'assets/js/data.js'));
  const en = PORTFOLIO_DATA.i18n.en;
  const id = PORTFOLIO_DATA.i18n.id;

  for (const file of ALL_HTML) {
    const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
    const matches = html.matchAll(/data-i18n(?:-[a-z]+)?="([^"]+)"/g);
    for (const m of matches) {
      const key = m[1];
      assert.ok(Object.prototype.hasOwnProperty.call(en, key), `${file}: missing EN key "${key}"`);
      assert.ok(Object.prototype.hasOwnProperty.call(id, key), `${file}: missing ID key "${key}"`);
    }
  }
});

test('all JS files pass Node syntax check (--check) with zero syntax errors', () => {
  const jsDir = path.join(ROOT, 'assets/js');
  const files = fs.readdirSync(jsDir).filter((f) => f.endsWith('.js'));
  assert.equal(files.length, 8);
  for (const f of files) {
    execFileSync(process.execPath, ['--check', path.join(jsDir, f)], { stdio: 'pipe' });
  }
});

test('interactive pages wire motion.css and motion.js while resume.html stays calm and print-safe', () => {
  const interactivePages = ['index.html', 'about.html', 'experience.html', 'projects.html', 'contact.html', '404.html'];
  for (const file of interactivePages) {
    const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
    assert.match(html, /href="assets\/css\/motion\.css"/, `${file}: missing motion.css`);
    assert.match(html, /src="assets\/js\/motion\.js"/, `${file}: missing motion.js`);
  }
  const resumeHtml = fs.readFileSync(path.join(ROOT, 'resume.html'), 'utf8');
  assert.doesNotMatch(resumeHtml, /src="assets\/js\/motion\.js"/, 'resume.html should not mount heavy ambient motion');

  const homeHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.match(homeHtml, /hero-stagger/);
  assert.match(homeHtml, /portrait-ring/);
  assert.match(homeHtml, /terminal-boot/);
  assert.match(homeHtml, /tilt-card/);
  assert.match(homeHtml, /data-countup/);
});

test('every HTML page contains all mount IDs expected by page scripts', () => {
  const expectations = {
    'index.html': ['site-nav', 'site-footer', 'hero-role-capsule', 'role-icon', 'typing-text', 'role-dots', 'role-progress', 'home-metrics', 'featured-projects-grid', 'home-capabilities', 'gh-public-repos', 'gh-total-stars', 'gh-followers'],
    'about.html': ['site-nav', 'site-footer', 'about-principles', 'about-stack-matrix', 'about-interests'],
    'experience.html': ['site-nav', 'site-footer', 'experience-work', 'experience-edu', 'experience-earlier-list'],
    'projects.html': ['site-nav', 'site-footer', 'projects-catalog-grid', 'projects-search', 'projects-filter-chips', 'forks-note-bar', 'tab-count-original', 'tab-count-forks'],
    'contact.html': ['site-nav', 'site-footer', 'contact-form', 'cf-name', 'cf-email', 'cf-topic', 'cf-message', 'cf-copy-btn', 'err-name', 'err-email', 'err-message'],
    'resume.html': ['resume-print-btn', 'resume-dynamic'],
    '404.html': ['site-nav', 'site-footer'],
  };
  for (const [file, ids] of Object.entries(expectations)) {
    const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
    for (const id of ids) {
      assert.ok(html.includes(`id="${id}"`), `${file}: missing expected DOM mount id="${id}"`);
    }
  }
});
