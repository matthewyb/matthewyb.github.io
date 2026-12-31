(()=>{
 const mode=matchMedia('(min-width:500px) and (hover:hover) and (pointer:fine)');
 const root=document.documentElement,main=document.querySelector('main');
 const pages=[...main.querySelectorAll(':scope > section')];
 const menu=[...document.querySelectorAll('.navlinks a')];
 const controls=document.querySelector('.panel-controls'),[prev,next]=controls.querySelectorAll('button');
 const ids=[main.id,...pages.slice(1).map(page=>page.id)];
 let index=-1,ready=false;
 const hashIndex=()=>Math.max(0,ids.indexOf(location.hash.slice(1)));
 function show(i,{focus=false,url=false}={}){
  if(!pages[i])return;
  if(i!==index)pages[i].scrollTop=0;
  index=i;
  pages.forEach((page,j)=>{page.classList.toggle('current',j===i);page.inert=j!==i});
  menu.forEach((link,j)=>{
   link.classList.toggle('active',j+1===i);
   if(j+1===i)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
  });
  prev.disabled=i===0;
  next.disabled=i===pages.length-1;
  if(url&&location.hash!==`#${ids[i]}`)history.pushState(null,'',`#${ids[i]}`);
  if(focus){const heading=pages[i].querySelector('h1,h2');heading.tabIndex=-1;heading.focus({preventScroll:true})}
 }
 function sync(){
  root.classList.toggle('panel-desktop',mode.matches);
  controls.hidden=!mode.matches||!ready;
  if(mode.matches){
   pages.forEach(page=>page.classList.add('desktop-panel'));
   window.scrollTo({top:0,left:0,behavior:'instant'});
   show(hashIndex());
  }else{
   pages.forEach(page=>{page.classList.remove('desktop-panel','current');page.inert=false});
   index=-1;
   if(ready&&location.hash)requestAnimationFrame(()=>document.getElementById(ids[hashIndex()])?.scrollIntoView({behavior:'instant'}));
  }
 }
 for(const button of document.querySelectorAll('#enter button'))button.addEventListener('click',()=>{
  ready=true;
  if(mode.matches){controls.hidden=false;show(hashIndex(),{focus:true})}
 });
 document.addEventListener('click',event=>{
  if(!mode.matches||!ready||event.defaultPrevented||event.button!==0||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
  const link=event.target.closest('a[href^="#"]');
  if(!link)return;
  const i=ids.indexOf(link.hash.slice(1));
  if(i<0)return;
  event.preventDefault();show(i,{url:true,focus:true});
 });
 prev.addEventListener('click',()=>show(index-1,{url:true,focus:true}));
 next.addEventListener('click',()=>show(index+1,{url:true,focus:true}));
 addEventListener('hashchange',()=>{if(mode.matches)show(hashIndex(),{focus:ready})});
 addEventListener('keydown',event=>{
  if(!mode.matches||!ready||event.altKey||event.metaKey||event.ctrlKey||event.target.closest('input,button,textarea,select,a'))return;
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
   event.preventDefault();show(index+(event.key==='ArrowLeft'?-1:1),{url:true,focus:true});
  }
 });
 mode.addEventListener('change',sync);
 sync();
})();
