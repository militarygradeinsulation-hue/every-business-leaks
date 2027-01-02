/* Aetheris Red conversion navigation and scan quotes. No tracking or paid AI requests. */
(function () {
  'use strict';
  const REVIEW = 'aetheris.review-offer.v1';
  const SCAN = 'aetheris.scan-offer.v1';
  const now = () => Date.now();
  const read = key => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; } };
  function start(key, duration, resume) {
    try {
      if (localStorage.getItem(key) !== null) {
        const existing = read(key);
        return resume && existing && !existing.claim && existing.expiresAt > now() ? existing.expiresAt : null;
      }
      const expiresAt = now() + duration;
      localStorage.setItem(key, JSON.stringify({expiresAt}));
      return expiresAt;
    } catch { return null; }
  }
  function claim(key, deadline, choice) {
    try {
      const current = read(key), claimedAt = now();
      if (!current || current.claim || current.expiresAt !== deadline || claimedAt >= deadline) return null;
      const entry = {choice, claimedAt, expiresAt: deadline};
      localStorage.setItem(key, JSON.stringify({expiresAt: deadline, claim: entry}));
      return entry;
    } catch { return null; }
  }
  const make = (tag, cls, value) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (value) n.textContent = value;
    return n;
  };
  const button = (label, fn, cls='ae-home-secondary') => {
    const b=make('button',cls,label); b.type='button'; b.addEventListener('click',fn); return b;
  };
  const format = ms => {
    const sec=Math.max(0,Math.ceil(ms/1000));
    return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
  };
  let dialog, popupTimer;
  function closeDialog() {
    if(popupTimer) { clearInterval(popupTimer); popupTimer=undefined; }
    if(dialog) { const old=dialog; dialog=null; old.close(); old.remove(); }
  }
  function openDialog(title) {
    closeDialog();
    dialog=make('dialog','ae-offer-dialog');
    const panel=make('div','ae-offer-panel');
    const h=make('h2','',title); h.id='ae-offer-title';
    dialog.setAttribute('aria-labelledby',h.id);
    const close=button('×',closeDialog,'ae-offer-close'); close.setAttribute('aria-label','Close offer');
    panel.append(close,h); dialog.append(panel); document.body.append(dialog);
    dialog.addEventListener('cancel',e=>{e.preventDefault();closeDialog();});
    dialog.addEventListener('click',e=>{if(e.target===dialog)closeDialog();});
    dialog.showModal(); return panel;
  }
  function request(entry) {
    const title=entry.choice==='own'?'Your business leak review':entry.choice==='competitor'?'Competitor leak review':'Business leak scan';
    const panel=openDialog(title);
    panel.append(make('p','ae-offer-highlight','10% discount selected.'),make('p','','Submit your request. Aetheris will confirm the discounted quote by email. No payment is collected here.'));
    const form=make('form','ae-offer-form');
    const fields=[['name','Your name','text'],['email','Work email','email'],['website',entry.choice==='competitor'?'Competitor website':'Company website','text']];
    for(const [name,label,type] of fields){
      const l=make('label','',label), input=make('input','');
      input.name=name;input.type=type;input.required=true;input.maxLength=name==='name'?100:240;
      l.append(input);form.append(l);
    }
    const submit=make('button','ae-home-primary','Request discounted quote');submit.type='submit';
    const status=make('p','ae-offer-status');status.setAttribute('role','status');
    form.append(submit,status);panel.append(form);
    form.addEventListener('submit',async e=>{
      e.preventDefault(); if(submit.disabled)return;
      const data=new FormData(form), name=String(data.get('name')||'').trim(), email=String(data.get('email')||'').trim(), website=String(data.get('website')||'').trim();
      const message=title+'\nWebsite: '+website+'\n10% one-time offer selected before expiry (browser-recorded; confirm at quote). Selected: '+new Date(entry.claimedAt).toISOString()+'; deadline: '+new Date(entry.expiresAt).toISOString();
      submit.disabled=true;status.textContent='Sending request…';
      try{
        const result=await fetch('/',{method:'POST',credentials:'same-origin',headers:{Accept:'application/json','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({name,email,topic:'Business question',message,fax:''})});
        const value=await result.json();
        if(!result.ok||value.sent!==true)throw Error(value.message||'Delivery was not confirmed.');
        status.textContent='Request received. We will reply by email.';submit.textContent='Request sent';
      }catch{status.textContent='Delivery was not confirmed. Try again or email aetheris.technology@outlook.com.';submit.disabled=false;}
    });
  }
  function scanBanner(target) {
    const deadline=start(SCAN,300000,true);
    if(deadline===null)return;
    const bar=make('aside','ae-scan-banner');bar.setAttribute('aria-label','Limited scan offer');
    const text=make('span','','Get 10% off a new paid scan quote.');
    const time=make('span','ae-scan-clock');time.setAttribute('role','timer');
    const action=button('Claim scan discount',()=>{
      const entry=claim(SCAN,deadline,'scan'); if(!entry){bar.remove();return;}
      bar.remove();clearInterval(tick);request(entry);
    },'ae-home-primary');
    bar.append(text,time,action);target.prepend(bar);
    const update=()=>{const stored=read(SCAN);if(now()>=deadline||!stored||stored.claim){clearInterval(tick);bar.remove();return;}time.textContent=format(deadline-now());};
    const tick=setInterval(update,250);update();
  }
  function compactHome(home) {
    if(document.getElementById('ae-home-explore'))return;
    const hero=home.querySelector(':scope > section'); if(!hero)return;
    const heading=hero.querySelector('h1');
    for(const panel of hero.querySelectorAll('.ae-glass')){const labels=Array.from(panel.querySelectorAll('button')).map(b=>b.textContent.trim().toUpperCase());if(['FIND','FIX','WATCH','GROW'].every(v=>labels.some(l=>l.startsWith(v))))panel.setAttribute('data-ae-pillar-panel','');}
    if(heading){
      const block=make('div',heading.parentElement.className+' ae-conversion-hero');
      const title=make('h1','', 'Your business is leaking ');
      title.append(make('span','','money.'));
      block.append(title,make('p','ae-conversion-promise','We find why and fix it.'),make('p','ae-conversion-description','We investigate marketing, sales, technology and operations to identify where money is lost.'));
      const actions=make('div','ae-conversion-actions');
      const primary=make('a','ae-home-primary','Find My Business Leaks →');primary.href='/scans';
      const proof=make('a','ae-home-secondary','See a published investigation');proof.href='/reports/stay-dry-roofing.pdf';
      actions.append(primary,proof);block.append(actions);
      heading.parentElement.setAttribute('data-ae-old-headline','');
      heading.parentElement.before(block);
    }
    const open=()=>{document.documentElement.removeAttribute('data-ae-home-compact');toggle.textContent='Minimize additional content';toggle.setAttribute('aria-expanded','true');};
    const collapse=()=>{document.documentElement.setAttribute('data-ae-home-compact','');toggle.textContent='Explore more';toggle.setAttribute('aria-expanded','false');};
    const nav=make('nav','ae-home-explore');nav.id='ae-home-explore';nav.setAttribute('aria-label','Explore more');
    const toggle=button('Explore more',()=>{if(document.documentElement.hasAttribute('data-ae-home-compact'))open();else {collapse();hero.scrollIntoView({block:'start'});}},'ae-home-secondary');
    toggle.setAttribute('aria-expanded','false');
    nav.append(toggle);
    for (const [label,url] of [['Scans','/scans'],['Investigations','/margin-leak-audit'],['Evidence','/sample-audit'],['Command','/?view=details#command'],['About','/who-is-joseph-toney'],['Client Portal','/portal']]){
      const link=make('a','',label);link.href=url;nav.append(link);
    }
    const template=document.getElementById('ae-home-reports-template');
    const offers=template?.content?.firstElementChild?.cloneNode(true);
    if(offers){
      hero.classList.add('ae-home-hero-priority');
      hero.after(offers,nav);
    }else hero.after(nav);
    const hash=location.hash.slice(1);
    if(new URLSearchParams(location.search).get('view')==='details'||(hash&&hash!=='home'))open();else collapse();
    if(hash&&hash!=='home')setTimeout(()=>document.getElementById(hash)?.scrollIntoView({block:'start'}),500);
    document.addEventListener('click',e=>{
      const target=e.target instanceof Element?e.target.closest('a,button'):null;
      if(!target||!document.documentElement.hasAttribute('data-ae-home-compact')||target.closest('#ae-home-explore'))return;
      const href=target.getAttribute('href')||'';
      const label=target.textContent.trim().toLowerCase();
      if((href.startsWith('#')&&href!=='#home') || /^(mindprint|leak scan|vulnerability scan|aetheris command|command|reports|about|audits & pricing|the extraordinary podcast|free tools|surface intelligence|evidence & validation|client intelligence|monitoring & alerts|action plans|people intelligence|compatibility & risk|team & org analysis)$/.test(label))open();
    },true);
    window.addEventListener('hashchange',()=>{if(location.hash&&location.hash!=='#home')open();});
  }
  function boot(){
    const home=document.querySelector('#root main#home'); if(!home||!home.querySelector(':scope > section'))return false;
    compactHome(home);
    return true;
  }
  // This server-rendered footer is outside the React root and survives hydration.
  const phycoBadge=document.getElementById('ae-phyco-badge');
  const phycoImage=phycoBadge?.querySelector('img');
  const phycoFallback=phycoBadge?.querySelector('span');
  if(phycoImage&&phycoFallback){
    const unavailable=()=>{phycoImage.hidden=true;phycoFallback.hidden=false;};
    phycoImage.addEventListener('error',unavailable,{once:true});
    if(phycoImage.complete&&phycoImage.naturalWidth===0)unavailable();
  }
  const scanPage=document.querySelector('[data-ae-scan-page]');
  if(scanPage){
    scanBanner(scanPage.querySelector('[data-ae-scan-offer]')||scanPage);
    const form=scanPage.querySelector('form[data-ae-first-look]');
    const topic=form?.querySelector('select[name="topic"]');
    if(topic)for(const link of scanPage.querySelectorAll('[data-ae-report]')){
      link.addEventListener('click',()=>{
        if(Array.from(topic.options).some(option=>option.value===link.dataset.aeReport)){
          topic.value=link.dataset.aeReport;
          topic.focus({preventScroll:true});
        }
      });
    }
    if(form)form.addEventListener('submit',async e=>{
      e.preventDefault();
      const submit=form.querySelector('button[type=submit]'), status=form.querySelector('[role=status]');
      if(submit.disabled)return;
      submit.disabled=true;status.textContent='Sending request…';
      try{
        const result=await fetch('/',{method:'POST',credentials:'same-origin',headers:{Accept:'application/json','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(form))});
        const value=await result.json();
        if(!result.ok||value.sent!==true)throw Error('Delivery not confirmed');
        status.textContent='Request received. We will reply by email.';submit.textContent='Request sent';
      }catch{status.textContent='Delivery was not confirmed. Try again or email aetheris.technology@outlook.com.';submit.disabled=false;}
    });
    return;
  }
  if(!boot()&&document.getElementById('root')){
    const observer=new MutationObserver(()=>{if(boot())observer.disconnect();});
    observer.observe(document.getElementById('root'),{childList:true,subtree:true});setTimeout(()=>observer.disconnect(),15000);
  }
})();
