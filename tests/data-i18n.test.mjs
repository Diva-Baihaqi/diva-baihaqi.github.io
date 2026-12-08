import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');

test('theme-init.js exists and applies theme and language before paint', () => {
  const initPath = path.join(ROOT, 'assets/js/theme-init.js');
  assert.ok(fs.existsSync(initPath), 'Missing assets/js/theme-init.js');
  const src = fs.readFileSync(initPath, 'utf8');
  assert.match(src, /dataset\.theme/);
  assert.match(src, /dataset\.lang/);
  assert.match(src, /localStorage/);
});

test('data.js exposes authentic profile and verified metrics without placeholders', () => {
  const { PORTFOLIO_DATA } = require(path.join(ROOT, 'assets/js/data.js'));
  assert.equal(PORTFOLIO_DATA.profile.email, 'diva.babah@gmail.com');
  assert.equal(PORTFOLIO_DATA.profile.githubUsername, 'Diva-Baihaqi');
  assert.equal(PORTFOLIO_DATA.profile.socials.github, 'https://github.com/Diva-Baihaqi');
  assert.equal(PORTFOLIO_DATA.profile.socials.linkedin, 'https://linkedin.com/in/diva-baihaqi');
  assert.equal(PORTFOLIO_DATA.profile.socials.x, 'https://twitter.com/divdev__');
  assert.equal(PORTFOLIO_DATA.profile.socials.linktree, 'https://linktr.ee/divdev_');

  const raw = JSON.stringify(PORTFOLIO_DATA);
  assert.doesNotMatch(raw, /example\.com/i);
  assert.doesNotMatch(raw, /lh3\.googleusercontent\.com/i);
  assert.equal(PORTFOLIO_DATA.metrics.length, 4);
});

test('data.js contains all 7 original GitHub repos with valid URLs, local images, and bilingual case studies', () => {
  const { PORTFOLIO_DATA } = require(path.join(ROOT, 'assets/js/data.js'));
  const expectedRepos = [
    'SIPABIS-Demo',
    'SIPAD-CIAWIASIH',
    'Warung-Digital',
    'concertx-race-condition-solver',
    'SuratKu',
    'Awesome-Codex',
    'diva-baihaqi.github.io',
  ];
  assert.equal(PORTFOLIO_DATA.projects.length, expectedRepos.length);
  const repoNames = PORTFOLIO_DATA.projects.map((p) => p.repoName);
  for (const name of expectedRepos) {
    assert.ok(repoNames.includes(name), `Missing original project repo: ${name}`);
  }

  for (const p of PORTFOLIO_DATA.projects) {
    assert.match(p.githubUrl, /^https:\/\/github\.com\/Diva-Baihaqi\/.+$/);
    assert.ok(p.title.en && p.title.id, `Missing bilingual title for ${p.repoName}`);
    assert.ok(p.summary.en && p.summary.id, `Missing bilingual summary for ${p.repoName}`);
    assert.ok(p.problem.en && p.problem.id, `Missing bilingual problem for ${p.repoName}`);
    assert.ok(p.solution.en && p.solution.id, `Missing bilingual solution for ${p.repoName}`);
    assert.ok(p.features.en.length >= 3 && p.features.id.length >= 3, `Need >=3 features for ${p.repoName}`);
    assert.ok(p.screenshots.length >= 1, `Need >=1 screenshot for ${p.repoName}`);
    for (const shot of p.screenshots) {
      assert.ok(fs.existsSync(path.join(ROOT, shot.src)), `Screenshot not found on disk: ${shot.src}`);
      assert.ok(shot.caption.en && shot.caption.id, `Missing bilingual caption for ${shot.src}`);
    }
  }
});

test('data.js contains all 5 curated forked repositories', () => {
  const { PORTFOLIO_DATA } = require(path.join(ROOT, 'assets/js/data.js'));
  const expectedForks = [
    'zero-to-mastery-ml',
    'build-your-own-x',
    'Python-project-Scripts',
    'Ultimate-Win11-Setup',
    'hackingtool',
  ];
  assert.equal(PORTFOLIO_DATA.forks.length, expectedForks.length);
  const forkNames = PORTFOLIO_DATA.forks.map((f) => f.repoName);
  for (const name of expectedForks) {
    assert.ok(forkNames.includes(name), `Missing forked repo: ${name}`);
  }
  for (const f of PORTFOLIO_DATA.forks) {
    assert.match(f.githubUrl, /^https:\/\/github\.com\/Diva-Baihaqi\/.+$/);
    assert.ok(f.description.en && f.description.id);
  }
});

test('i18n dictionaries have 100% EN/ID key parity and resolveTranslation works', () => {
  const { PORTFOLIO_DATA } = require(path.join(ROOT, 'assets/js/data.js'));
  const { resolveTranslation } = require(path.join(ROOT, 'assets/js/i18n.js'));

  const enKeys = Object.keys(PORTFOLIO_DATA.i18n.en).sort();
  const idKeys = Object.keys(PORTFOLIO_DATA.i18n.id).sort();
  assert.deepEqual(idKeys, enKeys, 'EN and ID i18n keys must match 100%');
  assert.ok(enKeys.length >= 50, 'Dictionary should cover full site UI');

  assert.equal(resolveTranslation(PORTFOLIO_DATA.i18n, 'en', 'nav.home'), 'Home');
  assert.equal(resolveTranslation(PORTFOLIO_DATA.i18n, 'id', 'nav.home'), 'Beranda');
  assert.equal(resolveTranslation(PORTFOLIO_DATA.i18n, 'fr', 'nav.home'), 'Home');
});
