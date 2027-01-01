/* Signal Capture: lightweight, opt-in marketing and genuine tool handoffs.
   No email, company/profile URL, IP, or identity is sent to analytics.
   Native engine verifies email and creates the report. */
(function () {
  'use strict';
  const PRIVACY = 'aetheris.signal.privacy.v1';
  const EXPERIENCE = 'aetheris.signal.experience.v1';
  const DAY = 86400000;
  const offers = {
    golden: { title: 'Golden Report appendix', subtitle:'Reveal documented opportunities on your company website.', field:'Company website', placeholder:'yourcompany.com', button:'Unlock my appendix' },
    mindprint: { title: 'Your Mind Code', subtitle:'Create your own private, source-backed professional Mindprint.', field:'Your LinkedIn profile URL', placeholder:'https://www.linkedin.com/in/your-name', button:'Create my Mind Code' },
    diagnostic: { title: 'Free business diagnostic', subtitle:'See where operational bottlenecks could be costing you time.', button:'Open Owner Score' }
  };
  const read = key => { try {return JSON.parse(localStorage.getItem(key)||'null')} catch {return null} };
  const write = (key, value) => {try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
  const remove = key => {try{localStorage.removeItem(key)}catch{}};
  const privacy = () => {const p=read(PRIVACY);return p && p.expires>Date.now() ? p.choice : null};
  const consent = () => privacy()==='allow';
  const emit = topic => {
    if (!consent() || !crypto.randomUUID || !['signal-golden','signal-mindprint','signal-diagnostic','signal-return'].includes(topic)) return;
    const body=JSON.stringify({key:crypto.randomUUID(),topic});
    try{if(!navigator.sendBeacon('/api/activity',new Blob([body],{type:'application/json'})))void fetch('/api/activity',{method:'POST',body,headers:{'Content-Type':'application/json'},keepalive:true}).catch(()=>{});}catch{}
  };
  let tagsLoaded=false;
  const config=()=>{try{return JSON.parse(document.getElementById('ae-signal-config')?.textContent||'{}')}catch{return {}}};
  function addTag(src){
    const node=document.createElement('script');node.async=true;node.src=src;node.referrerPolicy='no-referrer';document.head.appendChild(node);
  }
  function loadMarketing(){
    // Tag vendors receive only the approved clean homepage. Never load in
    // verification, report or profile URLs, nor when visitors opt out.
    if(tagsLoaded||!consent()||location.pathname!=='/'||location.search||location.hash)return;
    const c=config();tagsLoaded=true;
    if(/^AW-\d{5,18}$/.test(c.googleAdsId||'')){
      window.dataLayer=window.dataLayer||[];
      const gtag=window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};
      gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});
      gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'denied'});
      gtag('js',new Date());
      gtag('config',c.googleAdsId,{send_page_view:false,page_location:location.origin+'/'});
      gtag('event','page_view',{send_to:c.googleAdsId,page_location:location.origin+'/'});
      addTag('https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(c.googleAdsId));
    }
    if(/^\d{4,18}$/.test(c.linkedinPartnerId||'')){
      window._linkedin_partner_id=c.linkedinPartnerId;
      window._linkedin_data_partner_ids=[...(window._linkedin_data_partner_ids||[]),c.linkedinPartnerId];
      window.lintrk=window.lintrk||function(a,b){(window.lintrk.q=window.lintrk.q||[]).push([a,b])};
      addTag('https://snap.licdn.com/li.lms-analytics/insight.min.js');
    }
  }
  function setChoice(choice){
    const wasAllowed=consent();write(PRIVACY,{choice,expires:Date.now()+180*DAY});
    if(choice==='allow'){loadMarketing();refreshPrivacy();}
    else {
      remove(EXPERIENCE);refreshPrivacy();
      if(wasAllowed&&tagsLoaded){
        if(typeof window.gtag==='function')window.gtag('consent','update',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});
        const id=config().googleAdsId;if(/^AW-\d{5,18}$/.test(id||''))window['ga-disable-'+id]=true;
        // Stop third-party code in this document; the next load is opt-out.
        if(config().googleAdsId||config().linkedinPartnerId)location.reload();
      }
    }
  }
  function validCompany(raw){
    try {
      const u=new URL(/^https?:\/\//i.test(raw.trim())?raw.trim():'https://'+raw.trim());
      const h=u.hostname.toLowerCase().replace(/\.$/,'');
      if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.port||
        !/^[a-z0-9.-]+\.[a-z]{2,63}$/.test(h)||h.includes('..')||/(^|\.)(localhost|local|internal|test|invalid)(\.|$)/.test(h))return null;
      return 'https://'+h+'/';
    }catch{return null}
  }
  function validLinkedIn(raw){
    try{
      const u=new URL(/^https?:\/\//i.test(raw.trim())?raw.trim():'https://'+raw.trim());
      if(u.protocol!=='https:'||u.username||u.password||u.port||!['linkedin.com','www.linkedin.com'].includes(u.hostname.toLowerCase())||
        !/^\/in\/[a-zA-Z0-9%._-]{1,180}\/?$/.test(u.pathname))return null;
      return 'https://www.linkedin.com'+u.pathname.replace(/\/$/,'')+'/';
    }catch{return null}
  }
  function destination(kind,value){
    if(kind==='golden'){const url=validCompany(value);return url?'https://aetheris.technology/signal-capture/golden?website='+encodeURIComponent(url):null}
    if(kind==='mindprint'){const url=validLinkedIn(value);return url?'https://mindsteal.lovable.app/?signal_capture=1#brain-code-registration&profile='+encodeURIComponent(url):null}
    return '/owner-score';
  }
  let chosen='golden';
  const node = (tag, className, text) => {const n=document.createElement(tag);if(className)n.className=className;if(text)n.textContent=text;return n};
  function refreshPrivacy(){
    document.querySelectorAll('.ae-signal-choice').forEach(e=>{e.textContent=consent()?'Marketing preferences: allowed':privacy()==='deny'?'Marketing preferences: declined':'Optional marketing preferences: not set';});
    document.querySelectorAll('.ae-signal-privacy-allow').forEach(e=>e.setAttribute('aria-pressed',String(consent())));
    document.querySelectorAll('.ae-signal-privacy-deny').forEach(e=>e.setAttribute('aria-pressed',String(privacy()==='deny')));
  }
  function privacyPanel(){
    const wrap=node('details','ae-signal-privacy');const label=node('summary','ae-signal-choice','Optional marketing preferences: not set');wrap.append(label);
    wrap.append(node('p','','Allow optional advertising and remember which tool you selected on this browser. You can decline and use every tool. No email or profile/report details are sent for advertising.'));
    const buttons=node('div','ae-signal-actions');
    const allow=node('button','ae-signal-secondary ae-signal-privacy-allow','Allow optional');allow.type='button';allow.addEventListener('click',()=>setChoice('allow'));
    const deny=node('button','ae-signal-secondary ae-signal-privacy-deny','Decline / withdraw');deny.type='button';deny.addEventListener('click',()=>setChoice('deny'));
    const more=node('a','ae-signal-link','Data handling');more.href='/security#signal-capture-privacy';
    buttons.append(allow,deny,more);wrap.append(buttons);return wrap;
  }
  function renderOffer(content, tabs, kind, focus){
    chosen=kind;const o=offers[kind];content.replaceChildren();
    tabs.querySelectorAll('button').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.offer===kind));});
    content.append(node('h3','',o.title),node('p','ae-signal-copy',o.subtitle));
    const form=node('form','ae-signal-form');const error=node('p','ae-signal-error');error.setAttribute('role','alert');
    let input;
    if(o.field){
      const label=node('label','ae-signal-label',o.field);label.htmlFor='ae-signal-url';
      input=node('input','ae-signal-input');input.id='ae-signal-url';input.name='website';input.type='text';input.inputMode='url';input.placeholder=o.placeholder;input.autocomplete='url';input.maxLength=240;input.required=true;form.append(label,input);
    }
    const submit=node('button','ae-signal-primary',o.button+' →');submit.type='submit';form.append(submit,error);
    if(kind!=='diagnostic')form.append(node('p','ae-signal-hint','Continue to the secure '+(kind==='golden'?'Golden Report':'Mindprint')+' system to verify your email before generation. Limited free requests; no charge.'));
    else form.append(node('p','ae-signal-hint','Use the real Owner Score diagnostic. Email capture is optional through its existing results form.'));
    form.addEventListener('submit',async e=>{
      e.preventDefault();const target=destination(kind,input?.value||'');
      if(!target){error.textContent=kind==='golden'?'Enter a public company website.':'Enter your personal LinkedIn profile URL.';input?.focus();return;}
      // A published frontend does not imply that a remote worker or private
      // delivery is ready. On the production website check it without passing
      // the entered URL; if it is unavailable, offer the real diagnostic instead.
      if(kind!=='diagnostic'&&config().checkHandoffs===true){
        submit.disabled=true;submit.textContent='Checking availability…';
        let ready=false;
        try{const check=await fetch('/?signal-capability='+kind,{headers:{Accept:'application/json'},cache:'no-store',signal:AbortSignal.timeout(6500)});ready=check.ok&&(await check.json()).ready===true;}catch{}
        submit.disabled=false;submit.textContent=o.button+' →';
        if(!ready){error.textContent='This remote tool is temporarily unavailable. Please use the free business diagnostic or try again later.';return;}
      }
      if(consent()){write(EXPERIENCE,{tool:kind,day:Math.floor(Date.now()/DAY)});emit('signal-'+kind);}
      window.location.assign(target);
    });
    content.append(form);if(focus)input?.focus();
  }
  function referralPanel(){
    const wrap=node('aside','ae-signal-referral');wrap.setAttribute('aria-label','Lovable referral offer');
    const link=node('a','ae-signal-link ae-signal-referral-cta','Claim 10 bonus Lovable credits');link.href='https://lovable.dev/invite/NRXRILN';link.target='_blank';link.rel='noopener noreferrer';
    const detail=node('p','ae-signal-hint','Eligible new Lovable users receive 10 bonus build/chat credits when signing up through this invite. Aetheris may earn referral rewards. Terms and limits apply. ');
    const terms=node('a','ae-signal-link','Referral terms');terms.href='https://docs.lovable.dev/introduction/referral-program';terms.target='_blank';terms.rel='noopener noreferrer';detail.append(terms);
    wrap.append(link,detail);return wrap;
  }
  function mainPanel(){
    const section=node('section','ae-signal-section');section.id='signal-capture';section.setAttribute('aria-labelledby','ae-signal-title');
    const inner=node('div','ae-signal-inner');const head=node('div','ae-signal-head');
    head.append(node('p','ae-signal-label ae-signal-eyebrow','AETHERIS // SIGNAL CAPTURE'));
    const h=node('h2','','Unlock your intelligence.');h.id='ae-signal-title';head.append(h,node('p','ae-signal-copy','Choose one free tool. Discover what your systems or professional evidence can reveal.'));
    const tabs=node('div','ae-signal-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Choose a free tool');
    const content=node('div','ae-signal-reveal');content.id='ae-signal-reveal';
    for(const [key,o] of Object.entries(offers)){const b=node('button','ae-signal-tab',o.title);b.type='button';b.dataset.offer=key;b.setAttribute('aria-controls',content.id);b.addEventListener('click',()=>renderOffer(content,tabs,key,false));tabs.append(b);}
    inner.append(head,tabs,content,referralPanel(),privacyPanel());section.append(inner);
    const prior=consent()?read(EXPERIENCE):null;
    if(prior&&offers[prior.tool]){chosen=prior.tool;const day=Math.floor(Date.now()/DAY);if(prior.day!==day){emit('signal-return');write(EXPERIENCE,{tool:prior.tool,day});}}
    renderOffer(content,tabs,chosen,false);
    section.addEventListener('ae-signal-select',e=>{if(offers[e.detail]){renderOffer(content,tabs,e.detail,true);section.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}});
    return section;
  }
  function quickLink(kind){
    const bar=node('aside','ae-signal-bar');bar.dataset.signalShortcut=kind;
    bar.append(node('div','ae-signal-copy',kind==='golden'?'Want to see your own company’s findings appendix?':'Ready to create your own private Mind Code?'));
    const button=node('button','ae-signal-primary',kind==='golden'?'Unlock my Golden Report →':'Create my Mind Code →');button.type='button';
    button.addEventListener('click',()=>document.getElementById('signal-capture')?.dispatchEvent(new CustomEvent('ae-signal-select',{detail:kind})));
    bar.append(button);return bar;
  }
  function mount(){
    const home=document.querySelector('#root main#home');if(!home)return false;
    const hero=home.querySelector(':scope > section');
    const reports=document.querySelector('#reports'),mind=document.querySelector('#mindprint');
    if(hero&&!document.getElementById('signal-capture')){const panel=mainPanel();hero.after(panel);if(location.hash==='#signal-capture')requestAnimationFrame(()=>panel.scrollIntoView({block:'start'}));}
    if(reports?.tagName==='SECTION'&&!document.querySelector('[data-signal-shortcut="golden"]'))reports.after(quickLink('golden'));
    if(mind?.tagName==='SECTION'&&!document.querySelector('[data-signal-shortcut="mindprint"]'))mind.after(quickLink('mindprint'));
    refreshPrivacy();return !!(hero&&reports?.tagName==='SECTION'&&mind?.tagName==='SECTION');
  }
  function start(){loadMarketing();if(mount())return;const root=document.querySelector('#root');if(!root)return;const observer=new MutationObserver(()=>{if(mount())observer.disconnect()});observer.observe(root,{childList:true,subtree:true});setTimeout(()=>observer.disconnect(),15000);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
