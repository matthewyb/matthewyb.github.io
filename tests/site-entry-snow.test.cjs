const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
// Execute the real entry/navigation/snow handlers without unrelated visual effects.
const script=fs.readFileSync(path.join(__dirname,'../assets/site.js'),'utf8');
function setup(hash='#about'){
 const frames=new Map(),events={},observers=[];let next=0,draws=0;
 const doc={hidden:false,activeElement:null,fonts:{ready:{then(){}}},addEventListener(type,fn){(events[type]??=[]).push(fn)}};
 const element=()=>({dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},listeners:{},addEventListener(type,fn){(this.listeners[type]??=[]).push(fn)},click(){for(const fn of this.listeners.click??[])fn({currentTarget:this})},focus(){doc.activeElement=this},setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},hasAttribute(k){return k in this},getBoundingClientRect(){return {top:0,bottom:700}},querySelector(){return null}});
 const heading=element(),section=element(),logo=element(),hero=element(),enter=element(),nav=element(),main=element(),menu=element(),indicator=element(),canvas=element();
 section.querySelector=()=>heading;section.scrollIntoView=()=>{section.scrolled=true};section.offsetTop=900;
 const link=element();link.hash='#about';link.offsetWidth=70;link.offsetLeft=0;
 menu.querySelectorAll=()=>[link];menu.querySelector=()=>indicator;
 nav.querySelector=()=>logo;
 const buttons=[element()];
 enter.querySelectorAll=()=>buttons;enter.contains=el=>buttons.includes(el);
 canvas.getContext=()=>({clearRect(){},beginPath(){},arc(){draws++},fill(){}});
 const nodes={'#enter':enter,'nav':nav,'main':main,'.navlinks':menu,'#about':section,'#snow':canvas,'.hero':hero};
 doc.querySelector=s=>nodes[s]??null;
 hero.getBoundingClientRect=()=>({top:hero.top??0,bottom:hero.bottom??700});
 const motion={matches:false,addEventListener(type,fn){this.change=fn}};
 const context={document:doc,location:{hash},innerWidth:1000,innerHeight:700,scrollY:0,Math,setTimeout(){},clearTimeout(){},matchMedia:()=>motion,requestAnimationFrame(fn){frames.set(++next,fn);return next},cancelAnimationFrame(id){frames.delete(id)},addEventListener:doc.addEventListener.bind(doc),IntersectionObserver:class{constructor(fn){this.fn=fn;observers.push(this)}observe(target){this.target=target}}};context.window=context;
 delete context.IntersectionObserver;
 vm.runInNewContext(script,context);
 function tick(){const pending=[...frames.values()];frames.clear();pending.forEach(fn=>fn(16))}
 tick();
 return {doc,enter,nav,main,buttons,heading,section,logo,hero,motion,observers,context,tick,events,draws:()=>draws};
}
test('deep-link entry scrolls to its section and focuses its heading without adding a tab stop',()=>{
 const s=setup();s.buttons[0].click();s.tick();
 assert.equal(s.section.scrolled,true);
 assert.equal(s.doc.activeElement,s.heading);
 assert.equal(s.heading.tabindex,'-1');
 assert.equal(s.enter.inert,true);assert.equal(s.main.inert,false);
});
test('unknown hash keeps logo focus and entry keyboard behavior',()=>{
 const s=setup('#unknown');
 let prevented=false;s.events.keydown[0]({key:'Tab',shiftKey:true,preventDefault(){prevented=true}});
 assert.equal(prevented,true);assert.equal(s.doc.activeElement,s.buttons[0]);
 s.events.keydown[0]({key:'Escape',preventDefault(){}});s.tick();
 assert.equal(s.doc.activeElement,s.logo);
});
