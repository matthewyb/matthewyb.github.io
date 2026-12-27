const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

function head() {
  return html.split('</head>')[0];
}

test('deferred site script does not block rendering and has a fresh cache key', () => {
  const script = head().match(/<script\b[^>]*src="assets\/site\.js\?v=([^"]+)"[^>]*><\/script>/);
  assert.ok(script, 'external site script belongs in the head');
  assert.match(script[0], /\bdefer\b/);
  assert.doesNotMatch(script[0], /\bblocking\s*=/);
  assert.notEqual(script[1], '20261220-2');
});

test('pending script paints the entry immediately without exposing the page before it is ready', () => {
  const source = head().match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(source, 'head needs a tiny pre-paint bootstrap');
  assert.match(head(), /html\.js-pending \.enter\[hidden\]\s*\{[^}]*display:grid/);
  assert.match(head(), /html\.js-pending \.enter\[hidden\] \.enter-actions(?:,[^{]+)?\s*\{[^}]*visibility:hidden/);
  assert.match(head(), /html\.js-pending \.enter\[hidden\]~nav,html\.js-pending \.enter\[hidden\]~main\s*\{[^}]*visibility:hidden/);
  assert.ok(pendingState().classes.has('js-pending'));
});

function pendingState() {
  const source = head().match(/<script>([\s\S]*?)<\/script>/)?.[1];
  const classes = new Set();
  const globals = { document: { documentElement: { classList: {
    add: name => classes.add(name),
    remove: name => classes.delete(name),
  } } } };
  vm.runInNewContext(source, globals);
  return { classes, globals };
}

for (const event of ['load', 'error']) {
  test(`script ${event} clears the temporary entry state`, () => {
    const script = head().match(/<script\b[^>]*src="assets\/site\.js[^>]*>/)?.[0];
    const handler = script?.match(new RegExp(`\\bon${event}="([^"]+)"`))?.[1];
    assert.ok(handler);
    const { classes, globals } = pendingState();
    vm.runInNewContext(handler, globals);
    assert.ok(!classes.has('js-pending'));
  });
}

test('without JavaScript the entry stays hidden and the site stays navigable', () => {
  assert.match(html, /<div class="enter" id="enter" hidden/);
  assert.match(head(), /html\.js-pending \.enter\[hidden\]/);
  assert.doesNotMatch(head(), /(?:^|})\s*\.enter\[hidden\]\s*\{\s*display:grid/);
});
