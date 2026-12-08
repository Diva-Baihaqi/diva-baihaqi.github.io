import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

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
