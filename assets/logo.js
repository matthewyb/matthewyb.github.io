(()=>{
 const mark=document.querySelector('.hero h1'),hero=mark.closest('.hero'),gate=document.querySelector('#enter'),img=mark.querySelector('img');
 const canvas=document.createElement('canvas');canvas.className='grain-logo';canvas.hidden=true;canvas.setAttribute('aria-hidden','true');mark.append(canvas);
 const ctx=canvas.getContext('2d');
 let raf=0,wasHome=hero.classList.contains('current');const grain=(x,y)=>{const a=Math.sin(x*127.1+y*311.7)*43758.5453;return a-Math.floor(a)};
 function stop(){cancelAnimationFrame(raf);raf=0;canvas.hidden=true;mark.classList.remove('grain-active')}
 function play(){stop();if(!ctx||!img.naturalWidth)return;canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;const w=canvas.width,h=canvas.height,tiles=[];
 for(let y=0;y<h;y+=5)for(let x=0;x<w;x+=5){const n=grain(x,y);tiles.push([x,y,(x/w)*.18+(Math.abs(y-h*.48)/h)*.34+n*.51,n])}
 canvas.hidden=false;mark.classList.add('grain-active');let start;
 function paint(now){start??=now;const t=(now-start)/1450;if(t>=1){stop();return}ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='source-over';ctx.fillStyle='#fff';const progress=1-(1-t)**1.38;
 for(const [x,y,at,n] of tiles){const age=progress-at;if(age<0)continue;const solid=age>.20;ctx.globalAlpha=solid?1:Math.min(1,.26+age*3.6);const size=solid?5:Math.min(5,1+Math.floor(n*3+age*10));ctx.fillRect(x,y,size,size)}
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-in';ctx.drawImage(img,0,0);raf=requestAnimationFrame(paint)}raf=requestAnimationFrame(paint)}
 function afterGate(){if(getComputedStyle(gate).visibility==='hidden'){if(!hero.inert){play()}return}setTimeout(afterGate,45)}
 gate.addEventListener('click',e=>{if(e.target.closest('button')&&(!location.hash||location.hash==='#top'))requestAnimationFrame(afterGate)});
 new MutationObserver(()=>{const home=hero.classList.contains('current');if(gate.inert){if(!home)stop();else if(!wasHome&&getComputedStyle(gate).visibility==='hidden')play()}wasHome=home}).observe(hero,{attributes:true,attributeFilter:['class']});
})();
