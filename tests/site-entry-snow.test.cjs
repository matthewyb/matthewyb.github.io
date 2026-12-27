const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
// Execute the real entry/navigation/snow handlers without unrelated visual effects.
const script=fs.readFileSync(path.join(__dirname,'../assets/site.js'),'utf8').split('\n(()=>{')[0];
function setup(hash='#about',{intersection=true}={}){
 const frames=new Map(),events={},observers=[];let next=0,draws=0,plays=0;
 const doc={hidden:false,activeElement:null,fonts:{ready:{then(){}}},addEventListener(type,fn){(events[type]??=[]).push(fn)}};
 const element=()=>({dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},listeners:{},addEventListener(type,fn){(this.listeners[type]??=[]).push(fn)},click(){for(const fn of this.listeners.click??[])fn({currentTarget:this})},focus(){doc.activeElement=this},setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},hasAttribute(k){return k in this},getBoundingClientRect(){return {top:0,bottom:700}},querySelector(){return null}});
 const heading=element(),section=element(),logo=element(),hero=element(),enter=element(),nav=element(),main=element(),audio=element(),play=element(),status=element(),sound=element(),slider=element(),menu=element(),indicator=element(),canvas=element();
 section.querySelector=()=>heading;section.scrollIntoView=()=>{section.scrolled=true};section.offsetTop=900;
 const link=element();link.hash='#about';link.offsetWidth=70;link.offsetLeft=0;
 menu.querySelectorAll=()=>[link];menu.querySelector=()=>indicator;
 nav.querySelector=()=>logo;
 const buttons=[element(),element()];buttons[0].dataset.sound='on';buttons[1].dataset.sound='off';
 enter.querySelectorAll=()=>buttons;enter.contains=el=>buttons.includes(el);
 audio.paused=true;audio.play=()=>{plays++;return Promise.resolve()};audio.pause=()=>{audio.paused=true};
 slider.value='50';slider.valueAsNumber=50;slider.nextElementSibling={};
 canvas.getContext=()=>({clearRect(){},beginPath(){},arc(){draws++},fill(){}});
 const nodes={'#enter':enter,'#audio':audio,'#play':play,'#status':status,'#sound':sound,'nav':nav,'main':main,'#level':slider,'.navlinks':menu,'#about':section,'#snow':canvas,'.hero':hero};
 doc.querySelector=s=>nodes[s]??null;
 hero.getBoundingClientRect=()=>({top:hero.top??0,bottom:hero.bottom??700});
 const motion={matches:false,addEventListener(type,fn){this.change=fn}};
 const context={document:doc,location:{hash},innerWidth:1000,innerHeight:700,scrollY:0,Math,setTimeout(){},clearTimeout(){},matchMedia:()=>motion,requestAnimationFrame(fn){frames.set(++next,fn);return next},cancelAnimationFrame(id){frames.delete(id)},addEventListener:doc.addEventListener.bind(doc),IntersectionObserver:class{constructor(fn){this.fn=fn;observers.push(this)}observe(target){this.target=target}}};context.window=context;
 if(!intersection)delete context.IntersectionObserver;
 vm.runInNewContext(script,context);
 function tick(){const pending=[...frames.values()];frames.clear();pending.forEach(fn=>fn(16))}
 tick();
 return {doc,enter,nav,main,buttons,heading,section,logo,hero,motion,observers,context,tick,events,draws:()=>draws,plays:()=>plays};
}
test('deep-link entry scrolls to its section and focuses its heading without adding a tab stop',()=>{
 const s=setup();s.buttons[1].click();s.tick();
 assert.equal(s.section.scrolled,true);
 assert.equal(s.doc.activeElement,s.heading);
 assert.equal(s.heading.tabindex,'-1');
 assert.equal(s.enter.inert,true);assert.equal(s.main.inert,false);assert.equal(s.plays(),0);
});
test('snow only animates while its hero viewport is visible',()=>{
 const s=setup('');
 const snow=s.observers.find(observer=>observer.target===s.hero);
 assert.ok(snow);
 snow.fn([{isIntersecting:true}]);
 s.buttons[1].click();s.tick();
 assert.ok(s.draws()>0);
 snow.fn([{isIntersecting:false}]);const count=s.draws();s.tick();
 assert.equal(s.draws(),count);
 snow.fn([{isIntersecting:true}]);s.tick();
 assert.ok(s.draws()>count);
});
test('offscreen snow stays paused when visibility or motion settings change',()=>{
 const s=setup();const [snow]=s.observers;
 s.buttons[1].click();s.tick();assert.equal(s.draws(),0);
 s.doc.hidden=true;s.events.visibilitychange[0]();
 s.doc.hidden=false;s.events.visibilitychange[0]();
 s.motion.matches=true;s.motion.change();
 s.motion.matches=false;s.motion.change();
 s.tick();assert.equal(s.draws(),0);
 snow.fn([{isIntersecting:true}]);s.tick();const count=s.draws();assert.ok(count>0);
 s.motion.matches=true;s.motion.change();s.tick();assert.equal(s.draws(),count);
});
test('snow observes viewport bounds even without IntersectionObserver',()=>{
 const s=setup('',{intersection:false});s.buttons[1].click();s.tick();const count=s.draws();assert.ok(count>0);
 s.hero.bottom=0;s.events.scroll.forEach(fn=>fn());s.tick();assert.equal(s.draws(),count);
 s.hero.bottom=700;s.events.scroll.forEach(fn=>fn());s.tick();assert.ok(s.draws()>count);
});
test('unknown hash keeps logo focus and entry keyboard/audio behavior',()=>{
 const s=setup('#unknown');
 let prevented=false;s.events.keydown[0]({key:'Tab',shiftKey:true,preventDefault(){prevented=true}});
 assert.equal(prevented,true);assert.equal(s.doc.activeElement,s.buttons[1]);
 s.events.keydown[0]({key:'Escape',preventDefault(){}});s.tick();
 assert.equal(s.doc.activeElement,s.logo);assert.equal(s.plays(),0);
 const sound=setup('');sound.buttons[0].click();assert.equal(sound.plays(),1);
});
