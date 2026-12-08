import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

const REQUIRED_WEBP_ASSETS = [
  'assets/images/profile.webp',
  'assets/images/projects/sipabis-home.webp',
  'assets/images/projects/sipabis-admin.webp',
  'assets/images/projects/sipabis-ai.webp',
  'assets/images/projects/sipabis-baso.webp',
  'assets/images/projects/sipad-home.webp',
  'assets/images/projects/sipad-admin.webp',
  'assets/images/projects/sipad-lana.webp',
  'assets/images/projects/warung-home.webp',
  'assets/images/projects/warung-detail.webp',
  'assets/images/projects/warung-member.webp',
  'assets/images/projects/concertx-dashboard.webp',
  'assets/images/projects/concertx-benchmark.webp',
];

const REQUIRED_SVG_ASSETS = [
  'favicon.svg',
  'assets/images/projects/suratku-preview.svg',
  'assets/images/projects/awesome-codex-preview.svg',
  'assets/images/projects/portfolio-preview.svg',
];

test('all required WebP assets exist and are optimized under 300 KB', () => {
  for (const rel of REQUIRED_WEBP_ASSETS) {
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), `Missing asset: ${rel}`);
    const stat = fs.statSync(full);
    assert.ok(stat.size > 1000, `Asset looks empty/corrupt (${stat.size} B): ${rel}`);
    assert.ok(stat.size < 300 * 1024, `Asset exceeds 300 KB (${stat.size} B): ${rel}`);
  }
});

test('all required SVG assets exist and contain valid svg root', () => {
  for (const rel of REQUIRED_SVG_ASSETS) {
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), `Missing SVG: ${rel}`);
    const content = fs.readFileSync(full, 'utf8');
    assert.match(content, /<svg[\s>]/i, `Invalid SVG root in ${rel}`);
  }
});

test('SEO and Pages root files exist', () => {
  for (const rel of ['.nojekyll', 'robots.txt', 'sitemap.xml']) {
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), `Missing root file: ${rel}`);
  }
  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  assert.match(sitemap, /https:\/\/diva-baihaqi\.github\.io\//);
  assert.match(sitemap, /projects\.html/);
  assert.match(sitemap, /contact\.html/);
});

test('bloated 2.5MB legacy PNG and duplicate Pages workflow are removed', () => {
  assert.equal(fs.existsSync(path.join(ROOT, 'image/project/sipad.png')), false, 'Legacy bloated image/project/sipad.png should be removed');
  assert.equal(fs.existsSync(path.join(ROOT, '.github/workflows/static.yml')), false, 'Duplicate .github/workflows/static.yml should be removed');
});

test('deploy.yml stages public site cleanly without docs or tests', () => {
  const workflowPath = path.join(ROOT, '.github/workflows/deploy.yml');
  assert.ok(fs.existsSync(workflowPath), 'Missing .github/workflows/deploy.yml');
  const yml = fs.readFileSync(workflowPath, 'utf8');
  assert.match(yml, /_site/);
  assert.match(yml, /actions\/deploy-pages@v4|actions\/deploy-pages@v5/);
  assert.match(yml, /--exclude='docs'|exclude.*docs/i);
});
