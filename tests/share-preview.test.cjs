const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('the browser tab has a local scalable icon', () => {
  const icon = html.match(/<link rel="icon"[^>]*href="(assets\/[^"?]+\.svg)(?:\?[^"]*)?"/);
  assert.ok(icon);
  assert.match(fs.readFileSync(path.join(root, icon[1]), 'utf8'), /<svg\b/);
});

test('shared links use Aldeen’s title and description', () => {
  assert.match(html, /property="og:title" content="Aldeen — Personal Space"/);
  assert.match(html, /property="og:description" content="[^"]+"/);
});
