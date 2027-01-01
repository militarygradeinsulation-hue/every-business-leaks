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
  function showReview() {
    if(document.hidden||dialog||document.querySelector('#root [role="dialog"]'))return;
    const deadline=start(REVIEW,10000,false); if(deadline===null)return;
    const panel=openDialog('Want to see your competitor’s leaks and gaps?');
    panel.append(make('h3','ae-offer-highlight','Want to see yours?'),make('p','','Many businesses have leaks and gaps in their public data.'));
    const clock=make('div','ae-offer-clock','00:10');clock.setAttribute('role','timer');
    panel.append(make('p','','Choose within 10 seconds for 10% off your selected review.'),clock);
    const actions=make('div','ae-offer-actions');
    for(const [choice,label] of [['own','Find my business leaks'],['competitor','Investigate a competitor']]){
      actions.append(button(label,()=>{const entry=claim(REVIEW,deadline,choice);if(entry)request(entry);else closeDialog();},choice==='own'?'ae-home-primary':'ae-home-secondary'));
    }
    panel.append(actions,button('Continue without discount',closeDialog,'ae-offer-dismiss'));
    const update=()=>{clock.textContent=format(deadline-now());if(now()>=deadline)closeDialog();};
    popupTimer=setInterval(update,100);update();
  }
  function scanBanner() {
    const deadline=start(SCAN,300000,true);
    if(deadline===null)return;
    const bar=make('aside','ae-scan-banner');bar.setAttribute('aria-label','Limited scan offer');
    const text=make('span','','Get 10% off a paid business leak scan.');
    const time=make('span','ae-scan-clock');time.setAttribute('role','timer');
    const action=button('Claim scan discount',()=>{
      const entry=claim(SCAN,deadline,'scan'); if(!entry){bar.remove();return;}
      bar.remove();clearInterval(tick);request(entry);
    },'ae-home-primary');
    bar.append(text,time,action);document.body.insertBefore(bar,document.getElementById('root'));
    const update=()=>{const stored=read(SCAN);if(now()>=deadline||!stored||stored.claim){clearInterval(tick);bar.remove();return;}time.textContent=format(deadline-now());};
    const tick=setInterval(update,250);update();
  }
  function compactHome(home) {
    if(document.getElementById('ae-home-explore'))return;
    const hero=home.querySelector(':scope > section'); if(!hero)return;
    const open=()=>{document.documentElement.removeAttribute('data-ae-home-compact');toggle.textContent='Minimize additional content';toggle.setAttribute('aria-expanded','true');};
    const collapse=()=>{document.documentElement.setAttribute('data-ae-home-compact','');toggle.textContent='Explore more';toggle.setAttribute('aria-expanded','false');};
    const nav=make('nav','ae-home-explore');nav.id='ae-home-explore';nav.setAttribute('aria-label','Explore more');
    const toggle=button('Explore more',()=>{if(document.documentElement.hasAttribute('data-ae-home-compact'))open();else {collapse();hero.scrollIntoView({block:'start'});}},'ae-home-secondary');
    toggle.setAttribute('aria-expanded','false');
    nav.append(toggle);
    for (const [label,id] of [['Free tools','signal-capture'],['Mindprint','mindprint'],['Leak scan','leaks'],['Command','command'],['Reports','reports'],['Pricing','pricing']]){
      const link=make('a','',label);link.href='/?view=details#'+id;nav.append(link);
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
    compactHome(home);scanBanner();
    // Leave open review forms alone; the original popup is disabled by the red homepage shell.
    let tries=0;const wait=setInterval(()=>{
      tries++;
      if(!document.hidden&&!dialog&&!document.querySelector('#root [role="dialog"]')){clearInterval(wait);showReview();}
      else if(tries>=60)clearInterval(wait);
    },5000);
    return true;
  }
  if(!boot()){
    const observer=new MutationObserver(()=>{if(boot())observer.disconnect();});
    observer.observe(document.getElementById('root'),{childList:true,subtree:true});setTimeout(()=>observer.disconnect(),15000);
  }
})();
