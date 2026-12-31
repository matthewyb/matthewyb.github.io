const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const path = name => join(__dirname, '..', name);
const read = name => readFileSync(path(name), 'utf8');

test('About stays on the homepage, with no separate page in the sitemap', () => {
  assert.equal(existsSync(path('about/index.html')), false);
  assert.doesNotMatch(read('index.html'), /href="about\/"/);
  assert.doesNotMatch(read('sitemap.xml'), /\/about\/<\/loc>/);
});