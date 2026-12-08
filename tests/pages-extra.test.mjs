import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

test('contact.html provides real email, social channels, copy-email trigger, and inquiry form', () => {
  const html = fs.readFileSync(path.join(ROOT, 'contact.html'), 'utf8');
  assert.match(html, /diva\.babah@gmail\.com/);
  assert.match(html, /github\.com\/Diva-Baihaqi/);
  assert.match(html, /linkedin\.com\/in\/diva-baihaqi/);
  assert.match(html, /twitter\.com\/divdev__/);
  assert.match(html, /linktr\.ee\/divdev_/);
  assert.match(html, /data-copy-email/);
  assert.match(html, /id="contact-form"/);
  assert.match(html, /id="cf-copy-btn"/);
});

test('resume.html uses ATS toolbar without forced auto-print and has zero example.com placeholders', () => {
  const html = fs.readFileSync(path.join(ROOT, 'resume.html'), 'utf8');
  assert.doesNotMatch(html, /example\.com/i, 'resume.html must not contain example.com');
  assert.doesNotMatch(html, /window\.onload[\s\S]*window\.print/, 'resume.html must not auto-trigger window.print()');
  assert.match(html, /id="resume-print-btn"/);
  assert.match(html, /id="resume-dynamic"/);
  assert.match(html, /data-set-lang="en"/);
  assert.match(html, /data-set-lang="id"/);
});

test('404.html provides branded recovery terminal and working navigation links', () => {
  const html = fs.readFileSync(path.join(ROOT, '404.html'), 'utf8');
  assert.match(html, /404/);
  assert.match(html, /href="index\.html"/);
  assert.match(html, /href="projects\.html"/);
  assert.match(html, /id="site-nav"/);
  assert.match(html, /id="site-footer"/);
});
