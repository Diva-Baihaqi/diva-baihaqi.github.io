import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');

test('legacy assets/style.css and assets/main.js are removed', () => {
  assert.equal(fs.existsSync(path.join(ROOT, 'assets/style.css')), false, 'Remove legacy assets/style.css');
  assert.equal(fs.existsSync(path.join(ROOT, 'assets/main.js')), false, 'Remove legacy assets/main.js');
});

test('layout.js filters command palette items by query across pages, projects, and actions', () => {
  const { PORTFOLIO_DATA } = require(path.join(ROOT, 'assets/js/data.js'));
  const { buildCommandItems, filterCommandItems } = require(path.join(ROOT, 'assets/js/layout.js'));

  const allItems = buildCommandItems(PORTFOLIO_DATA, 'en');
  assert.ok(allItems.length >= 14, 'Should include pages, 7 projects, and quick actions');

  const sipabis = filterCommandItems(allItems, 'sipabis');
  assert.equal(sipabis.length, 1);
  assert.equal(sipabis[0].projectSlug, 'sipabis-demo');

  const theme = filterCommandItems(allItems, 'dark');
  assert.ok(theme.some((x) => x.action === 'toggle-theme'));
});

test('github-live.js merges live API stats cleanly and falls back gracefully on invalid payload', () => {
  const { PORTFOLIO_DATA } = require(path.join(ROOT, 'assets/js/data.js'));
  const { mergeGitHubStats, isCacheFresh } = require(path.join(ROOT, 'assets/js/github-live.js'));

  const fallback = mergeGitHubStats(PORTFOLIO_DATA.profile.githubSnapshot, PORTFOLIO_DATA.projects, null, null);
  assert.equal(fallback.summary.publicRepos, 13);
  assert.equal(fallback.summary.followers, 8);
  assert.equal(fallback.summary.stars, 5);

  const liveUser = { public_repos: 15, followers: 12 };
  const liveRepos = [
    { name: 'SIPABIS-Demo', stargazers_count: 5, pushed_at: '2026-12-08T00:00:00Z' },
    { name: 'Warung-Digital', stargazers_count: 4, pushed_at: '2026-03-01T00:00:00Z' },
  ];
  const merged = mergeGitHubStats(PORTFOLIO_DATA.profile.githubSnapshot, PORTFOLIO_DATA.projects, liveUser, liveRepos);
  assert.equal(merged.summary.publicRepos, 15);
  assert.equal(merged.summary.followers, 12);
  assert.equal(merged.summary.stars, 9);
  assert.equal(merged.repoStars['SIPABIS-Demo'], 5);

  const now = Date.now();
  assert.equal(isCacheFresh(now - 5 * 60 * 1000, now), true);
  assert.equal(isCacheFresh(now - 20 * 60 * 1000, now), false);
});

test('main.js validates contact inquiry inputs and composes mailto URL & plain text message', () => {
  const { validateInquiry, buildMailtoUrl, formatInquiryText } = require(path.join(ROOT, 'assets/js/main.js'));

  const bad = validateInquiry({ name: 'A', email: 'not-an-email', topic: 'role', message: 'short' });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.name && bad.errors.email && bad.errors.message);

  const ok = validateInquiry({
    name: 'Budi Santoso',
    email: 'budi@company.id',
    topic: 'Freelance Web / AI Project',
    message: 'Hi Diva, we would love to discuss building a Laravel inventory portal.',
  });
  assert.equal(ok.valid, true);

  const mailto = buildMailtoUrl('diva.babah@gmail.com', {
    name: 'Budi Santoso',
    email: 'budi@company.id',
    topic: 'Freelance Web / AI Project',
    message: 'Hi Diva, we would love to discuss building a Laravel inventory portal.',
  });
  assert.match(mailto, /^mailto:diva\.babah@gmail\.com\?subject=/);
  assert.match(mailto, /Budi%20Santoso/);

  const plain = formatInquiryText({
    name: 'Budi Santoso',
    email: 'budi@company.id',
    topic: 'Freelance Web / AI Project',
    message: 'Hello there!',
  });
  assert.match(plain, /Budi Santoso/);
  assert.match(plain, /budi@company\.id/);
  assert.match(plain, /Hello there!/);
});
