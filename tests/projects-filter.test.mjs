import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');

test('filterProjects filters accurately by category and case-insensitive bilingual query', () => {
  const { PORTFOLIO_DATA } = require(path.join(ROOT, 'assets/js/data.js'));
  const { filterProjects } = require(path.join(ROOT, 'assets/js/projects.js'));

  const all = filterProjects(PORTFOLIO_DATA.projects, { category: 'all', query: '', lang: 'en' });
  assert.equal(all.length, 7);

  const ai = filterProjects(PORTFOLIO_DATA.projects, { category: 'ai', query: '', lang: 'en' });
  assert.deepEqual(
    ai.map((p) => p.repoName).sort(),
    ['Awesome-Codex', 'SIPABIS-Demo', 'SIPAD-CIAWIASIH']
  );

  const systems = filterProjects(PORTFOLIO_DATA.projects, { category: 'systems', query: '', lang: 'en' });
  assert.equal(systems.length, 1);
  assert.equal(systems[0].repoName, 'concertx-race-condition-solver');

  const redisSearch = filterProjects(PORTFOLIO_DATA.projects, { category: 'all', query: 'REDIS', lang: 'en' });
  assert.equal(redisSearch.length, 1);
  assert.equal(redisSearch[0].slug, 'concertx-race-condition-solver');

  const idSearch = filterProjects(PORTFOLIO_DATA.projects, { category: 'all', query: 'desa ciawiasih', lang: 'id' });
  assert.equal(idSearch.length, 1);
  assert.equal(idSearch[0].slug, 'sipad-ciawiasih');
});

test('filterForks matches forked repos by name, tags, and bilingual description', () => {
  const { PORTFOLIO_DATA } = require(path.join(ROOT, 'assets/js/data.js'));
  const { filterForks } = require(path.join(ROOT, 'assets/js/projects.js'));

  assert.equal(filterForks(PORTFOLIO_DATA.forks, '', 'en').length, 5);
  const ml = filterForks(PORTFOLIO_DATA.forks, 'machine learning', 'en');
  assert.equal(ml.length, 1);
  assert.equal(ml[0].repoName, 'zero-to-mastery-ml');
});

test('getProjectBySlug and extractProjectSlugFromSearch resolve valid slugs safely', () => {
  const { PORTFOLIO_DATA } = require(path.join(ROOT, 'assets/js/data.js'));
  const { getProjectBySlug, extractProjectSlugFromSearch } = require(path.join(ROOT, 'assets/js/projects.js'));

  assert.equal(getProjectBySlug(PORTFOLIO_DATA.projects, 'sipabis-demo').repoName, 'SIPABIS-Demo');
  assert.equal(getProjectBySlug(PORTFOLIO_DATA.projects, 'nonexistent'), null);

  assert.equal(extractProjectSlugFromSearch('?project=sipad-ciawiasih'), 'sipad-ciawiasih');
  assert.equal(extractProjectSlugFromSearch('?foo=bar'), null);
});
