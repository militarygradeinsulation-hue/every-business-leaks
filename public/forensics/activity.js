// Anonymous CTA events only; never record destination URLs, form values, cookies or query strings.
document.addEventListener('click',function(e){
 const a=e.target instanceof Element ? e.target.closest('a[href]'):null;
 if(!a)return;
 let url;try{url=new URL(a.href,location.href)}catch{return;}
 let topic='';
 if(url.protocol==='mailto:')topic='email';
 else if(url.protocol==='tel:')topic='phone';
 else if(url.hostname==='cal.com'&&url.pathname.startsWith('/aetheristechnology/'))topic='booking';
 else if(url.hostname==='mindsteal.lovable.app')topic='mindprint';
 else if(url.hostname==='aetheriscommand.lovable.app')topic='command';
 else if(url.origin===location.origin&&url.pathname==='/podcast')topic='podcast';
 else if(url.origin===location.origin&&(/^\/(margin-leak-audit|ai-setup-audit|combined-ai-audit|audit-intake|audit-payment)$/.test(url.pathname)||url.hash==='#audit'))topic='audit';
 if(!topic||!crypto.randomUUID)return;
 const body=JSON.stringify({key:crypto.randomUUID(),topic});
 try{if(!navigator.sendBeacon('/api/activity',new Blob([body],{type:'application/json'})))void fetch('/api/activity',{method:'POST',body,headers:{'Content-Type':'application/json'},keepalive:true}).catch(()=>{});}catch{}
},true);