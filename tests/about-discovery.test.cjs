const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const path = name => join(__dirname, '..', name);
const read = name => readFileSync(path(name), 'utf8');

test('the homepage bio introduces Barran without changing the site title or entry', () => {
  const html = read('index.html');
  assert.match(html, /<div class="story">\s*<p>i’m barran, also known as barski \(@cje6od\)\. if we just met/);
  assert.match(html, /<title>barski<\/title>/);
  assert.match(html, /data-sound="on"/);
});

test('About stays on the homepage, with no separate page in the sitemap', () => {
  assert.equal(existsSync(path('about/index.html')), false);
  assert.doesNotMatch(read('index.html'), /href="about\/"/);
  assert.doesNotMatch(read('sitemap.xml'), /\/about\/<\/loc>/);
});
