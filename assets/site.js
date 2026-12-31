const enter=document.querySelector('#enter');
const nav=document.querySelector('nav'),main=document.querySelector('main'),entryButtons=[...enter.querySelectorAll('button')];
function initMusic(){
 const audio=document.querySelector('#entry-music'),controls=document.querySelector('#music-control');
 if(!audio||!controls)return;
 const toggle=document.querySelector('#music-toggle'),slider=document.querySelector('#music-volume');
 const status=document.querySelector('#music-status'),level=document.querySelector('#music-level');
 function syncVolume(){
  audio.volume=Number(slider.value)/100;
  level.value=`${slider.value}%`;
  slider.setAttribute('aria-valuetext',level.value);
 }
 function show(label,playing=false){
  status.textContent=label;
  status.toggleAttribute('data-playing',playing);
  toggle.textContent=audio.paused||audio.ended?'Play':'Pause';
  toggle.setAttribute('aria-label',`${toggle.textContent} music`);
 }
 function play(){audio.play().catch(error=>{if(error.name!=='AbortError')show('Unavailable')})}
 audio.addEventListener('play',()=>show('Loading'));
 audio.addEventListener('waiting',()=>{if(!audio.paused)show('Loading')});
 audio.addEventListener('playing',()=>show('Playing',true));
 audio.addEventListener('pause',()=>show('Paused'));
 audio.addEventListener('ended',()=>show('Ended'));
 audio.addEventListener('error',()=>show('Unavailable'));
 slider.addEventListener('input',syncVolume);
 toggle.addEventListener('click',()=>audio.paused||audio.ended?play():audio.pause());
 syncVolume();
 controls.hidden=false;
 return play;
}
// Enable the modal only after its close handler exists. The bare document stays navigable.
function enterSite(){
 if(enter.inert)return;
 initMusic()?.();
 document.documentElement?.classList.add('journal-entered');
 enter.classList.add('hide');enter.inert=true;
 nav.inert=main.inert=false;
 nav.querySelector('.logo').focus({preventScroll:true});
 requestAnimationFrame(()=>{
  const target=sections.find(([link])=>link.hash===location.hash)?.[1];
  if(target&&!document.documentElement?.classList.contains('panel-desktop')){
   target.scrollIntoView({behavior:'instant'});
   const heading=target.querySelector('h1,h2');
   if(heading){if(!heading.hasAttribute('tabindex'))heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true})}
  }
  syncMenu();
 });
}
entryButtons.forEach(button=>button.addEventListener('click',enterSite));
document.addEventListener('keydown',event=>{
 if(enter.inert)return;
 const first=entryButtons[0],last=entryButtons.at(-1);
 if(event.key==='Escape'){event.preventDefault();last.click()}
 else if(event.key==='Tab'){
  const outside=!enter.contains(document.activeElement),wrap=document.activeElement===(event.shiftKey?first:last);
  if(outside||wrap){event.preventDefault();(event.shiftKey?last:first).focus()}
 }
});
nav.inert=main.inert=true;
enter.hidden=false;
requestAnimationFrame(()=>entryButtons[0].focus({preventScroll:true}));
const menuLinks=[...document.querySelector('.navlinks').querySelectorAll('a')];
const sections=menuLinks.map(link=>[link,document.querySelector(link.hash)]);
function syncMenu(){
 if(document.documentElement?.classList.contains('panel-desktop'))return;
 const line=nav.getBoundingClientRect().bottom+24;
 let active=null;
 for(const [link,section] of sections)if(section?.getBoundingClientRect().top<=line)active=link;
 const root=document.documentElement;
 if(root&&innerHeight+scrollY>=root.scrollHeight-2&&scrollY>0)active=menuLinks.at(-1);
 for(const link of menuLinks){
  link.classList.toggle('active',link===active);
  if(link===active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
 }
}
let menuFrame=0;
function scheduleMenu(){if(!menuFrame)menuFrame=requestAnimationFrame(()=>{menuFrame=0;syncMenu()})}
addEventListener('scroll',scheduleMenu,{passive:true});
addEventListener('resize',scheduleMenu);
requestAnimationFrame(syncMenu);

if('IntersectionObserver' in window){
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const observer=new IntersectionObserver(entries=>{
  if(document.documentElement.classList.contains('panel-desktop'))return;
  for(const entry of entries){
   if(!entry.isIntersecting||!enter.inert)continue;
   observer.unobserve(entry.target);
   if(!motion.matches)entry.target.classList.add('journal-revealed');
  }
 },{threshold:.16});
 const targets=[...main.querySelectorAll('.section h2,.story,.world,.link')];
 for(const button of entryButtons)button.addEventListener('click',()=>targets.forEach(el=>observer.observe(el)),{once:true});
}
