/* Podcast guests carousel: three videos in a curve, the quote beside. Plays inline at the quoted moment. */
(()=>{for(const root of document.querySelectorAll('[data-gp]')){
 const G=JSON.parse(root.querySelector('[data-gp-json]').textContent),cards=[...root.querySelectorAll('.gp-card')],n=G.length;
 const q=root.querySelector('[data-q]'),nm=root.querySelector('[data-n]'),rl=root.querySelector('[data-r]'),w=root.querySelector('[data-w]'),c=root.querySelector('[data-c]');
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;let i=0,timer=0,playing=false,hold=false;
 const words=t=>{q.replaceChildren();const parts=('\u201c'+t+'\u201d').split(' ');parts.forEach((p,k)=>{const s=document.createElement('span');s.className='w';s.textContent=p+(k<parts.length-1?'\u00a0':'');s.style.animationDelay=(calm?0:k*.028)+'s';q.append(s)})};
 const stop=()=>{for(const f of root.querySelectorAll('iframe'))f.remove();playing=false};
 function go(k,first){stop();i=(k+n)%n;cards.forEach((el,j)=>{const d=(j-i+n)%n;el.classList.toggle('on',d===0);el.classList.toggle('r',d===1&&n>2);el.classList.toggle('l',d===n-1&&n>2);el.setAttribute('aria-hidden',d===0?'false':'true');el.querySelector('button').tabIndex=d===0?0:-1});
  const g=G[i];if(!first)words(g.quote);nm.textContent=g.name;rl.textContent=g.role;w.href='https://www.youtube.com/watch?v='+g.id+'&t='+g.t+'s';c.textContent=(i+1)+' / '+n}
 function play(el){const j=+el.dataset.i;if(j!==i){go(j);return}stop();const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+el.dataset.id+'?start='+el.dataset.t+'&autoplay=1&rel=0&modestbranding=1';f.title='Episode with '+G[j].name;f.allow='autoplay; encrypted-media; picture-in-picture';f.allowFullscreen=true;el.append(f);playing=true}
 const tick=()=>{clearInterval(timer);if(calm)return;timer=setInterval(()=>{if(!playing&&!hold&&!document.hidden)go(i+1)},6500)};
 cards.forEach(el=>el.querySelector('button').addEventListener('click',()=>play(el)));
 root.querySelector('[data-prev]').onclick=()=>{go(i-1);tick()};root.querySelector('[data-next]').onclick=()=>{go(i+1);tick()};
 root.addEventListener('keydown',e=>{if(e.target.closest('input,textarea'))return;if(e.key==='ArrowLeft'){go(i-1);tick()}else if(e.key==='ArrowRight'){go(i+1);tick()}});
 root.addEventListener('pointerenter',()=>hold=true);root.addEventListener('pointerleave',()=>hold=false);root.addEventListener('focusin',()=>hold=true);root.addEventListener('focusout',()=>hold=false);
 go(0,true);tick();
 new IntersectionObserver(es=>{for(const e of es)if(!e.isIntersecting&&playing)stop()},{threshold:.1}).observe(root)}})();
