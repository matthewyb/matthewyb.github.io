const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');

test('compact preview controls sit inside narrow panels instead of hanging off screen edges',()=>{
 const css=fs.readFileSync(path.join(__dirname,'../assets/motion.css'),'utf8');
 assert.match(css, /@media\(max-width:800px\)\{\.panel-desktop \.panel-controls button\{[^}]*width:44px;height:44px;[^}]*border-radius:50%/);
 assert.match(css, /\.panel-desktop \.panel-controls button:first-child\{left:16px;/);
 assert.match(css, /\.panel-desktop \.panel-controls button:last-child\{right:16px;/);
});

test('desktop controls stay compact and inset from viewport edges',()=>{
 const css=fs.readFileSync(path.join(__dirname,'../assets/motion.css'),'utf8');
 assert.match(css,/\.panel-desktop \.panel-controls button\{[^}]*width:44px;height:44px;[^}]*border-radius:50%/);
 assert.match(css,/\.panel-desktop \.panel-controls button:first-child\{left:16px;/);
 assert.match(css,/\.panel-desktop \.panel-controls button:last-child\{right:16px;/);
});

test('hero mark stays constrained and centered in desktop panels',()=>{
 const css=fs.readFileSync(path.join(__dirname,'../assets/motion.css'),'utf8');
 assert.match(css,/\.panel-desktop #top \.hero>div\{[^}]*max-width:100%/);
 assert.match(css,/\.panel-desktop #top \.hero h1 img\{[^}]*max-width:100%/);
});

test('desktop panels update hash, current link, and focus without a numeric counter',()=>{
 const classes=()=>{const state=new Set(); return {add:(...x)=>x.forEach(v=>state.add(v)),remove:(...x)=>x.forEach(v=>state.delete(v)),contains:v=>state.has(v),toggle:(v,on)=>on?state.add(v):state.delete(v)}};
 const el=(id='')=>({id,classList:classes(),setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},addEventListener(k,fn){this[k]=fn}});
 const pages=['','about','world','links'].map(el), menu=['about','world','links'].map(el);
 const headings=pages.map(()=>({focus(){this.focused=true}}));
 pages.forEach((page,i)=>{page.querySelector=()=>headings[i]});
 const main={id:'top',querySelectorAll:()=>pages}, [prev,next,entry]=[el(),el(),el()];
 const controls={querySelectorAll:()=>[prev,next]},root=el();
 const document={documentElement:root,querySelector:k=>k==='main'?main:controls,querySelectorAll:k=>k==='.navlinks a'?menu:[entry],addEventListener(){}};
 const location={hash:''};
 const source=fs.readFileSync(path.join(__dirname,'../assets/panels.js'),'utf8');
 vm.runInNewContext(source,{document,location,window:{scrollTo(){}},history:{pushState(a,b,hash){location.hash=hash}},matchMedia:()=>({matches:true,addEventListener(){}}),addEventListener(){}});
 entry.click();
 assert.equal(prev.disabled,true);
 next.click();
 assert.equal(location.hash,'#about');
 assert.equal(menu[0]['aria-current'],'location');
 assert.equal(pages[0].inert,true);
 assert.equal(pages[1].inert,false);
 assert.equal(headings[1].focused,true);
});
