const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const read=p=>readFileSync(join(__dirname,'..',p),'utf8');

test('the header music button exposes the actual playback state',()=>{
 const button={setAttribute(k,v){this[k]=v}}, audio={paused:true};
 const nodes={'#audio':audio,'#play':{},'#sound':button};
 const src=read('assets/site.js');
 vm.runInNewContext(src.slice(0,src.indexOf('const nav=')),{document:{querySelector:s=>nodes[s]??{} }});
 audio.onpause(); assert.equal(button['aria-pressed'],'false');
 audio.paused=false; audio.onplaying(); assert.equal(button['aria-pressed'],'true');
});

test('the homepage includes the header motion stylesheet',()=>{
 assert.match(read('index.html'),/href="assets\/header\.css(?:\?[^\"]*)?"/);
 assert.match(read('assets/header.css'),/prefers-reduced-motion/);
 assert.equal((read('index.html').match(/class="nav-reel"/g) || []).length,3);
});
