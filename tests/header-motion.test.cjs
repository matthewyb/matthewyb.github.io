const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const read=p=>readFileSync(join(__dirname,'..',p),'utf8');

test('the header uses plain section names without numbering',()=>{
 const html=read('index.html');
 const header=html.match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/)[1];
 assert.match(header, /class="header-name">Aldeen<\/span>/);
 assert.doesNotMatch(header, /nav-reel|nav-mark|nav-index/);
 for(const [id,label] of [['about','About'],['world','Notes'],['links','Find me']]){
  assert.ok(header.includes(`href="#${id}">${label}</a>`));
 }
 assert.match(header, /id="music-volume"/);
});

test('the header has a journal masthead and an independent audio dock',()=>{
 const html=read('index.html');
 const header=html.match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/)[1];
 assert.match(header, /class="journal-masthead"/);
 assert.match(header, /class="journal-caption">Personal journal<\/span>/);
 assert.match(header, /class="music-control audio-dock"/);
 const css=read('assets/header.css');
 assert.match(css, /\.journal-masthead\{display:grid;grid-template-rows:auto auto/);
 assert.match(css, /\.journal-masthead \.logo\{display:flex;flex-direction:column/);
 assert.match(css, /\.journal-masthead \.navlinks\{position:static;transform:none;display:flex;grid-row:2;[^}]*border:0/);
 assert.match(css, /@media\(max-width:800px\)/);
});

test('the narrow masthead stays compact beside the audio controls',()=>{
 const css=read('assets/header.css');
 assert.match(css, /@media\(max-width:300px\)\{[^}]*\.journal-caption\{display:none\}/);
 assert.match(css, /@media\(max-width:300px\)\{nav \.journal-caption\{display:none\}nav \.header-name\{font-size:20px\}/);
});

test('the page drops section numbers and the inherited particle and grain effects',()=>{
 const html=read('index.html');
 assert.doesNotMatch(html, /section-no|id="(?:snow|dust|progress)"|logo\.js|<output aria-live/);
 assert.doesNotMatch(html, /<span>01<\/span>GitHub/);
 const css=read('assets/motion.css');
 assert.match(css, /@keyframes journal-focus/);
 assert.match(css, /prefers-reduced-motion:reduce/);
});
