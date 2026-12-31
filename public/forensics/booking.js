/* Cal.com booking: an inline calendar in the "Book a call" section and a floating button that opens it as a popup. */
(()=>{const LINK='joseph-toney-1ndkvl',NS='aet',CFG={layout:'month_view',theme:'dark'};let ready=false;
 function load(){if(ready)return;ready=true;
  (function(C,A,L){let p=function(a,ar){a.q.push(ar)};let d=C.document;C.Cal=C.Cal||function(){let cal=C.Cal;let ar=arguments;if(!cal.loaded){cal.ns={};cal.q=cal.q||[];d.head.appendChild(d.createElement('script')).src=A;cal.loaded=true}if(ar[0]===L){const api=function(){p(api,arguments)};const namespace=ar[1];api.q=api.q||[];if(typeof namespace==='string'){cal.ns[namespace]=cal.ns[namespace]||api;p(cal.ns[namespace],ar);p(cal,['initNamespace',namespace])}else p(cal,ar);return}p(cal,ar)}})(window,'https://app.cal.com/embed/embed.js','init');
  Cal('init',NS,{origin:'https://cal.com'});
  Cal.ns[NS]('ui',{theme:'dark',cssVarsPerTheme:{dark:{'cal-brand':getComputedStyle(document.documentElement).getPropertyValue('--cal-brand').trim()||'#ff7028'}},hideEventTypeDetails:false,layout:'month_view'})}
 const popup=e=>{e&&e.preventDefault();load();Cal.ns[NS]('modal',{calLink:LINK,config:CFG})};
 for(const el of document.querySelectorAll('[data-book]'))el.addEventListener('click',popup);
 const fab=document.createElement('a');fab.className='bookfab';fab.href='https://cal.com/'+LINK;fab.target='_blank';fab.rel='noopener';
 fab.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/></svg><span>Book a call</span>';
 fab.addEventListener('click',popup);document.body.append(fab);
 const inl=document.getElementById('book-cal');
 if(inl){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();load();inl.replaceChildren();Cal.ns[NS]('inline',{elementOrSelector:'#book-cal',calLink:LINK,config:CFG})}},{rootMargin:'600px'});io.observe(inl);
  const sec=document.getElementById('book');if(sec)new IntersectionObserver(es=>{for(const e of es)fab.classList.toggle('hide',e.isIntersecting)},{threshold:.15}).observe(sec)}
 const warm=()=>{load();removeEventListener('pointerdown',warm)};setTimeout(()=>{('requestIdleCallback' in window?requestIdleCallback:setTimeout)(load)},4000);addEventListener('pointerdown',warm,{once:true})})();
