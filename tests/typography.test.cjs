const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'assets/site.css'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('editorial heading and body fonts are bundled and use swap', () => {
  for (const [family, file] of [['Inter', 'inter-latin.woff2'], ['Space Grotesk', 'space-grotesk-latin.woff2']]) {
    const rules = css.match(/@font-face\{[^}]+\}/g);
    assert.ok(rules.some(rule => rule.includes(`font-family:'${family}'`) && rule.includes('font-display:swap') && rule.includes(file)), `Missing local ${family} face`);
    assert.equal(fs.readFileSync(path.join(root, 'assets/fonts', file)).subarray(0, 4).toString(), 'wOF2');
  }
  assert.match(html, /rel="preload" href="assets\/fonts\/inter-latin\.woff2"/);
});
