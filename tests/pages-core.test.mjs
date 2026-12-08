import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const CORE_PAGES = ['index.html', 'about.html', 'experience.html', 'projects.html'];

test('core pages load anti-FOUC theme-init.js, modular CSS, favicon, SEO/OG tags, and semantic landmarks', () => {
  for (const file of CORE_PAGES) {
    const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
    assert.match(html, /<script src="assets\/js\/theme-init\.js"><\/script>/, `${file}: missing theme-init.js`);
    assert.match(html, /href="favicon\.svg"/, `${file}: missing favicon.svg`);
    assert.match(html, /href="assets\/css\/tokens\.css"/, `${file}: missing tokens.css`);
    assert.match(html, /href="assets\/css\/base\.css"/, `${file}: missing base.css`);
    assert.match(html, /href="assets\/css\/components\.css"/, `${file}: missing components.css`);
    assert.match(html, /href="assets\/css\/pages\.css"/, `${file}: missing pages.css`);
    assert.match(html, /property="og:title"/, `${file}: missing og:title`);
    assert.match(html, /property="og:description"/, `${file}: missing og:description`);
    assert.match(html, /rel="canonical"/, `${file}: missing canonical URL`);
    assert.match(html, /class="skip-link"/, `${file}: missing skip-link`);
    assert.match(html, /<main id="main-content"/, `${file}: missing main landmark`);
    assert.match(html, /id="site-nav"/, `${file}: missing site-nav`);
    assert.match(html, /id="site-footer"/, `${file}: missing site-footer`);
  }
});

test('core pages contain zero legacy CDN Tailwind, Google temporary URLs, dead # links, or fake placeholders', () => {
  for (const file of CORE_PAGES) {
    const html = fs.readFileSync(path.join(ROOT, file), 'utf8');
    assert.doesNotMatch(html, /cdn\.tailwindcss\.com/i, `${file}: still references Tailwind CDN`);
    assert.doesNotMatch(html, /lh3\.googleusercontent\.com/i, `${file}: still references temporary Google image URL`);
    assert.doesNotMatch(html, /href="#"/, `${file}: contains dead href="#" link`);
    assert.doesNotMatch(html, /example\.com/i, `${file}: contains example.com placeholder`);
    assert.doesNotMatch(html, /50\+ ARTICLES/i, `${file}: still has unverified 50+ ARTICLES`);
  }
});
