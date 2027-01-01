/* Aetheris Red marketing homepage only. No tracking or paid AI requests. */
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
  const OFFERS = Object.freeze({
    website: Object.freeze({name:'Full Website Report',amount:5900,scope:'Website-only report with documented findings and prioritized fixes.'}),
    snapshot: Object.freeze({name:'Digital Snapshot',amount:14900,scope:'Digital visibility, content and conversion review with a fix list.'}),
    competitor: Object.freeze({name:'Competitor Landing Page Analysis',amount:14900,scope:'Public competitor pages compared with your website. Confirm scope before payment.'}),
    pilot: Object.freeze({name:'Focused Business Diagnostic',amount:19900,scope:'Human review of one business problem, with a written findings brief. Confirm scope and timing before payment.'})
  });
  function price(cents){return '$'+(cents/100).toFixed(cents%100===0?0:2);}
  const discounted = cents => Math.round(cents*0.9);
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
  function request(key, entry=null) {
    const offer=OFFERS[key]; if(!offer)return;
    const title=offer.name;
    const amount=entry?discounted(offer.amount):offer.amount;
    const panel=openDialog(title);
    panel.append(make('p','ae-offer-highlight',price(amount)+(entry?' · 10% discount selected':' · one-time service')),
      make('p','',offer.scope),make('p','','Request this service. We will confirm scope, delivery and payment by email. No payment is collected here.'));
    const form=make('form','ae-offer-form');
    const fields=[['name','Your name','text'],['email','Work email','email'],['website','Your company website','text']];
    if(key==='competitor')fields.push(['competitor','Competitor website','text']);
    for(const [name,label,type] of fields){
      const l=make('label','',label), input=make('input','');
      input.name=name;input.type=type;input.required=true;input.maxLength=name==='name'?100:240;
      if(name==='name')input.autocomplete='name';if(name==='email')input.autocomplete='email';
      l.append(input);form.append(l);
    }
    if(key==='pilot'){
      const label=make('label','','What is your biggest concern?'), input=make('textarea','');
      input.name='problem';input.required=true;input.maxLength=400;label.append(input);form.append(label);
    }
    const submit=make('button','ae-home-primary','Request '+title);submit.type='submit';
    const status=make('p','ae-offer-status');status.setAttribute('role','status');
    form.append(submit,status);panel.append(form);
    form.addEventListener('submit',async e=>{
      e.preventDefault(); if(submit.disabled)return;
      const data=new FormData(form), name=String(data.get('name')||'').trim(), email=String(data.get('email')||'').trim(), website=String(data.get('website')||'').trim();
      const competitor=String(data.get('competitor')||'').trim(),problem=String(data.get('problem')||'').trim();
      const lines=['Service requested: '+title,'Service price: '+price(amount)+' USD; confirm before payment.','Website: '+website];
      if(competitor)lines.push('Competitor website: '+competitor);
      if(problem)lines.push('Concern: '+problem);
      if(entry)lines.push('10% one-time offer selected before expiry (browser-recorded; confirm at quote). Selected: '+new Date(entry.claimedAt).toISOString()+'; deadline: '+new Date(entry.expiresAt).toISOString());
      submit.disabled=true;status.textContent='Sending request…';
      try{
        const result=await fetch('/',{method:'POST',credentials:'same-origin',headers:{Accept:'application/json','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({name,email,topic:'Business question',message:lines.join('\n'),fax:''})});
        const value=await result.json();
        if(!result.ok||value.sent!==true)throw Error(value.message||'Delivery was not confirmed.');
        status.textContent='Request received. We will reply by email to confirm the next step.';submit.textContent='Request sent';
      }catch{status.textContent='Delivery was not confirmed. Try again or email aetheris.technology@outlook.com.';submit.disabled=false;}
    });
  }
  function scanBanner() {
    const target=document.getElementById('ae-scan-offer');
    if(!target)return;
    const previous=read(SCAN);
    if(previous?.claim?.choice==='scan'&&Number.isFinite(previous.claim.claimedAt)){
      target.append(make('span','','Your 10% website report discount is selected.'),button('Request '+price(discounted(OFFERS.website.amount))+' report',()=>request('website',previous.claim),'ae-home-primary'));target.hidden=false;return;
    }
    const deadline=start(SCAN,300000,true);if(deadline===null)return;
    const copy=make('span','','Get 10% off the $59 Full Website Report.');
    const time=make('span','ae-scan-clock');time.setAttribute('role','timer');
    const action=button('Claim '+price(discounted(OFFERS.website.amount))+' report',()=>{
      const entry=claim(SCAN,deadline,'scan'); if(!entry){target.hidden=true;return;}
      clearInterval(tick);target.replaceChildren(make('span','','Your 10% website report discount is selected.'),button('Request '+price(discounted(OFFERS.website.amount))+' report',()=>request('website',entry),'ae-home-primary'));
      request('website',entry);
    },'ae-home-primary');
    target.append(copy,time,action);target.hidden=false;
    const update=()=>{const stored=read(SCAN);if(now()>=deadline||!stored||stored.claim){clearInterval(tick);target.hidden=true;return;}time.textContent=format(deadline-now());};
    const tick=setInterval(update,250);update();
  }
  function salesHero(hero){
    const heading=hero.querySelector('h1');
    const parent=heading?.parentElement;
    if(!parent||parent.querySelector('.ae-sales-copy'))return;
    const block=make('div','ae-sales-copy');
    const h=make('h1','ae-sales-title');
    h.append(document.createTextNode('Your business is '),make('span','','leaking money.'));
    const sub=make('p','ae-sales-promise','We find why and fix it.');
    const desc=make('p','ae-sales-desc','We find where you lose leads, waste money, and miss opportunities across marketing, sales, technology and operations.');
    const actions=make('div','ae-sales-actions');
    const primary=make('a','ae-home-primary','Find my business leaks →');primary.href='/scans';
    const proof=make('a','ae-sales-proof','See a sample investigation');proof.href='/sample-audit';
    actions.append(primary,proof);block.append(h,sub,desc,actions);
    // Keep React-owned children intact; CSS hides only the previous hero copy.
    parent.classList.add('ae-sales-hero');parent.append(block);
  }
  function compactHome(home) {
    if(document.getElementById('ae-home-explore'))return;
    const hero=home.querySelector(':scope > section'); if(!hero)return;
    salesHero(hero);
    const open=()=>{document.documentElement.removeAttribute('data-ae-home-compact');toggle.textContent='Minimize additional content';toggle.setAttribute('aria-expanded','true');};
    const collapse=()=>{document.documentElement.setAttribute('data-ae-home-compact','');toggle.textContent='Explore more';toggle.setAttribute('aria-expanded','false');};
    const nav=make('nav','ae-home-explore');nav.id='ae-home-explore';nav.setAttribute('aria-label','Explore more');
    const toggle=button('Explore more',()=>{if(document.documentElement.hasAttribute('data-ae-home-compact'))open();else {collapse();hero.scrollIntoView({block:'start'});}},'ae-home-secondary');
    toggle.setAttribute('aria-expanded','false');
    nav.append(toggle);
    for (const [label,url] of [['Scans','/scans'],['Investigations','/margin-leak-audit'],['Evidence','/sample-audit'],['Command','/?view=details#command'],['About','/who-is-joseph-toney'],['Client Portal','/portal']]){
      const link=make('a','',label);link.href=url;nav.append(link);
    }
    hero.after(nav);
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
  if(document.getElementById('ae-scan-page')){
    scanBanner();
    for(const b of document.querySelectorAll('[data-ae-offer]')){
      b.addEventListener('click',()=>request(b.dataset.aeOffer));
    }
    return;
  }
  if(!boot()){
    const observer=new MutationObserver(()=>{if(boot())observer.disconnect();});
    observer.observe(document.getElementById('root'),{childList:true,subtree:true});setTimeout(()=>observer.disconnect(),15000);
  }
})();
