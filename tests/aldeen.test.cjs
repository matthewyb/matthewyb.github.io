const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync, existsSync} = require('node:fs');
const {join} = require('node:path');
const root = join(__dirname, '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
test('About renders Aldeen’s three biography paragraphs verbatim', () => {
  const story = html.match(/class="story">([\s\S]*?)<\/div>/)[1];
  assert.deepEqual([...story.matchAll(/<p>(.*?)<\/p>/g)].map(m => m[1]), [
    'I believe life is a continuous process of learning, growing, and understanding ourselves a little better each day. Not everything needs to have a clear purpose, and not every decision needs to lead to something extraordinary. Sometimes, simply experiencing life and appreciating what we have is enough.',
    'This website is a personal space where I document my thoughts, experiences, interests, and the things I learn along the way. It is not about presenting a perfect version of myself, but rather an honest reflection of who I am and how I continue to evolve.',
    'There is still a lot to learn, places to explore, and experiences to discover. I am simply taking life one step at a time, staying curious, and making the most of the journey.',
  ]);
});
test('the page uses Aldeen’s identity and verified links without inherited music', () => {
  assert.match(html, /<title>Aldeen/);
  assert.match(html, /rel="canonical" href="https:\/\/matthewyb\.github\.io\/"/);
  assert.match(html, /href="https:\/\/github\.com\/matthewyb"/);
  assert.doesNotMatch(html, /barski|barran|cje6od|toydevcrux|scars-vocal/i);
});
test('the minimal entry displays Aldeen above a single Enter button', () => {
  const entry = html.match(/id="enter"([\s\S]*?)<nav/)[1];
  assert.match(entry, /aria-labelledby="entry-title"/);
  assert.match(entry, /id="entry-title">Aldeen<\/h2>[\s\S]*?<button type="button">Enter<\/button>/);
  assert.doesNotMatch(entry, /<p\b|<img\b|VOL\. 01/);
  assert.equal((entry.match(/<button\b/g) || []).length, 1);
});
test('the hero has a custom angular Aldeen wordmark and the new tagline', () => {
  const hero = html.match(/<section class="hero">([\s\S]*?)<\/section>/)[1];
  assert.doesNotMatch(hero, /eyebrow|Personal space|One step at a time/);
  assert.match(hero, /<p class="lead">Notes on being human\.<\/p>/);
  assert.match(hero, /<img src="assets\/images\/aldeen-wordmark\.png\?v=1" alt="Aldeen" width="/);
  const png = readFileSync(join(root, 'assets/images/aldeen-wordmark.png'));
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
  assert.equal(png[25], 6, 'wordmark PNG must have alpha transparency');
  const motion = readFileSync(join(root, 'assets/motion.css'), 'utf8');
  assert.match(motion, /\.hero h1 img\{width:min\(78vw,68svh,680px\);/);
  assert.match(motion, /\.hero h1:focus\{outline:none\}/);
});
test('entry music uses the supplied MP3 and keeps the entry layout unchanged', () => {
  assert.match(html, /<audio id="entry-music" src="assets\/audio\/aldeen-music\.mp3\?v=2" preload="none"><\/audio>/);
  assert.ok(existsSync(join(root, 'assets/audio/aldeen-music.mp3')));
});
test('music controls expose a play state and a volume slider preset to 3%', () => {
  assert.match(html, /<button type="button" id="music-toggle"[^>]*>Play<\/button>/);
  assert.match(html, /<input[^>]*id="music-volume"[^>]*type="range"[^>]*value="3"/);
  assert.match(html, /id="music-status" role="status">Paused/);
});
test('the sole Find Me link has a full row and separates the label from its arrow', () => {
  assert.match(html, /<span class="link-label">GitHub<\/span><b aria-hidden="true">↗<\/b>/);
  const css = readFileSync(join(root, 'assets/find-me.css'), 'utf8');
  assert.match(css, /#links \.links\{[^}]*grid-template-columns:minmax\(0,1fr\)/);
  assert.match(css, /#links \.links \.link\{[^}]*grid-template-columns:minmax\(0,1fr\) auto[^}]*gap:/);
});
test('Find Me links to Aldeen’s Discord profile', () => {
  const links = html.match(/<section class="section" id="links"[\s\S]*?<\/section>/)[0];
  assert.match(links, /<a class="link" href="https:\/\/discord\.com\/users\/1131235791247519885" target="_blank" rel="noopener"><span class="link-label">Discord<\/span><b aria-hidden="true">↗<\/b><\/a>/);
});
test('every locally referenced page asset exists', () => {
  for (const [, ref] of html.matchAll(/(?:src|href)="(assets\/[^"?]+)(?:\?[^" ]*)?"/g)) assert.ok(existsSync(join(root, ref)), ref);
});
test('Aldeen’s custom palette uses black and neutral grays', () => {
  assert.match(html, /name="theme-color" content="#000000"/);
  for (const name of ['assets/aldeen.css', 'assets/images/aldeen.svg', 'assets/images/aldeen-icon.svg']) {
    const source = readFileSync(join(root, name), 'utf8');
    for (const [, r, g, b] of source.matchAll(/#([a-f0-9]{2})([a-f0-9]{2})([a-f0-9]{2})(?:[a-f0-9]{2})?(?![a-f0-9])/gi)) {
      assert.ok(r === g && g === b, `${name} has a tinted color: #${r}${g}${b}`);
    }
  }
});
