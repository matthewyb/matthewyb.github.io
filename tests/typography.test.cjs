const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'assets/type.css'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('editorial heading and body fonts are bundled and use swap', () => {
  for (const [family, file] of [['Manrope', 'manrope-latin.woff2'], ['Cinzel', 'cinzel-latin.woff2']]) {
    const rules = css.match(/@font-face\{[^}]+\}/g);
    assert.ok(rules.some(rule => rule.includes(`font-family:'${family}'`) && rule.includes('font-display:swap') && rule.includes(file)), `Missing local ${family} face`);
    assert.equal(fs.readFileSync(path.join(root, 'assets/fonts', file)).subarray(0, 4).toString(), 'wOF2');
  }
  assert.match(html, /rel="preload" href="assets\/fonts\/manrope-latin\.woff2"/);
  assert.match(css, /--reading:'Manrope',sans-serif;--display:'Cinzel',serif;--label:var\(--reading\)/);
  assert.match(css, /#entry-title\{font-family:var\(--display\)/);
  assert.match(css, /#top \.story[^}]*font-family:var\(--reading\)/);
  assert.match(css, /#top \.section h2[^}]*font-family:var\(--display\)/);
});
