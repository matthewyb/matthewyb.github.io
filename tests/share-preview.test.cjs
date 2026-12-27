const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

function checkPng(asset, width, height) {
  const png = fs.readFileSync(path.join(root, asset));
  assert.equal(png.subarray(12, 16).toString(), 'IHDR');
  assert.equal(png.readUInt32BE(16), width);
  assert.equal(png.readUInt32BE(20), height);
}

test('browser tabs have a real 32px favicon', () => {
  const icon = html.match(/<link rel="icon"[^>]*href="(assets\/[^\"]+)"/);
  assert.ok(icon, 'expected a local favicon');
  checkPng(icon[1], 32, 32);
});

test('shared links include a dedicated social preview', () => {
  const image = html.match(/<meta property="og:image" content="https:\/\/cje6od\.is-a\.dev\/(assets\/[^\"]+)"/);
  assert.ok(image, 'expected an absolute social preview URL');
  assert.match(html, /property="og:title"/);
  assert.match(html, /property="og:image:alt"/);
  checkPng(image[1], 1200, 630);
});
