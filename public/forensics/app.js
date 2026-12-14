import estimates from './estimates.js'

const $=selector=>document.querySelector(selector)
const all=selector=>[...document.querySelectorAll(selector)]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const moving=()=>!reduced.matches&&!document.body.classList.contains('still')
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
const home=!!$('.hero')
const menu=$('#menu')
const nav=$('#nav')

function toggle(open){
 nav.classList.toggle('show',open)
 menu.setAttribute('aria-expanded',open)
}
menu.onclick=()=>toggle(!nav.classList.contains('show'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('show')){toggle(false);menu.focus()}})
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggle(false)})

const configs=[
 [['Bid requests with no reply, per month',4,50,1,''],['Average contract value',40000,500000,1000,'$'],['Your win rate on bids',20,100,1,'%']],
 [['Monthly marketing spend',8000,50000,100,'$'],['Share with no linked contract',30,100,1,'%']],
 [['Work orders per month',300,2000,10,''],['Minutes retyped per order',10,60,1,''],['Loaded hourly labor cost',45,150,1,'$']]
]
const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
function calculator(){
 const inputs=$('#inputs'), output=$('output'), scope=$('.scope')
 const saved=configs.map(fields=>fields.map(f=>f[1]))
 let current=-1
 function trace(value){
  const amp=clamp(Math.log10(1+value)*7,0,41)
  let lines=''
  for(let i=0;i<19;i++){
   let d=''
   for(let x=0;x<=280;x+=3){
    const env=Math.exp(-(((x-145)/83)**2))
    const y=55+env*(amp*Math.sin(.036*x+i*.16+current)+14*Math.cos(.053*x+i*.25))+(i-9)*.8
    d+=(x?'L':'M')+x+' '+y.toFixed(1)
   }
   lines+=`<path opacity="${.28+i*.03}" d="${d}"/>`
  }
  scope.innerHTML=lines
 }
 function update(){
  const labels=[]
  const [a,b,c]=Array.from(inputs.querySelectorAll('input'),(el,j)=>{
   const v=Number(el.value),unit=configs[current][j][4]
   saved[current][j]=v
   const label=unit==='$'?money(v):v.toLocaleString('en-US')+unit
   labels.push(label)
   el.setAttribute('aria-valuetext',label)
   el.previousElementSibling.textContent=label
   el.style.setProperty('--value',(v/Number(el.max)*100)+'%')
   return v
  })
  const result=[a*b*c/100,a*b/100,a*b*c/60][current]
  if(current===2)labels[1]+=' ÷ 60'
  $('#math').textContent=labels.join(' × ')
  output.value=money(result)
  trace(result)
 }
 function select(i){
  if(current===i)return
  current=i
  const g=estimates[i]
  all('.tabs button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  all('#story article').forEach((a,j)=>a.hidden=j!==i)
  $('#resultTitle').textContent=g.result
  $('#note').textContent=g.basis
  inputs.innerHTML=configs[i].map(([name,,max,step],j)=>`<label>${name}<strong aria-hidden="true"></strong><input type="range" min="0" max="${max}" step="${step}" value="${saved[i][j]}"></label>`).join('')
  update()
 }
 // Keep bookmarks and referral links from the previous homepage useful.
 const sectionsByOldHash=new Map([
  ['#top','home'],['#leak','method'],['#fix','services'],['#proof','reports'],
  ['#work','reports'],['#pricing','services'],['#deliverables','services'],
  ['#experience','leadership'],['#about','leadership'],['#book','contact'],
  ['#cost-of-existing','subscription-tax'],['#lying-dashboards','broken-handoffs']
 ])
 const restore=()=>{
  // The podcast moved to its own page.
  if(location.hash==='#podcast'){location.replace('/podcast');return}
  const target=sectionsByOldHash.get(location.hash)
  if(target){
   history.replaceState(history.state,'','#'+target)
   document.getElementById(target).scrollIntoView({behavior:'instant'})
   return
  }
  const i=estimates.findIndex(g=>location.hash==='#'+g.area.toLowerCase())
  if(i<0)return
  select(i)
  $('#method').scrollIntoView({behavior:'instant'})
 }
 inputs.addEventListener('input',update)
 $('#reset').onclick=()=>{
  all('#inputs input').forEach((el,j)=>el.value=configs[current][j][1])
  update()
 }
 all('[data-area]').forEach(el=>el.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  const i=+el.dataset.area,hash='#'+estimates[i].area.toLowerCase()
  if(location.hash!==hash)history.pushState(null,'',hash)
  select(i)
  if(el.tagName==='A'){
   all('.tabs button')[i].focus({preventScroll:true})
   $('#method').scrollIntoView()
  }
 })
 select(0)
 restore()
 window.addEventListener('hashchange',restore)
}
if(home){
 calculator()
 import('./motion.js')
 const rateItems=all('.rates details')
 const illuminate=()=>{
  const index=rateItems.findIndex(item=>item.open)
  all('.slice').forEach((item,i)=>item.classList.toggle('on',index===i))
 }
 rateItems.forEach(d=>d.addEventListener('toggle',illuminate))
 illuminate()
}

// Keep offscreen scenes still. Scroll depth is tied to the actual viewport.
const panes=all('.scene')
const sections=all('nav a[href^="#"]')
const header=$('header')
const halo=$('.halo')
let pending=false
function drawScroll(){
 pending=false
 const height=innerHeight, progress=scrollY/Math.max(1,document.documentElement.scrollHeight-height)
 const positions=panes.map(el=>el.getBoundingClientRect())
 const motion=moving()
 let current=''
 for(let i=0;i<panes.length;i++){
  const el=panes[i],rect=positions[i]
  if(rect.top<height*.47&&rect.bottom>height*.29)current='#'+el.id
  if(rect.top>height+150||rect.bottom< -150)continue
  const phase=motion?clamp((height-rect.top*2-rect.height)/(height+rect.height),-1,1):0
  el.style.setProperty('--phase',phase.toFixed(3))
  el.style.setProperty('--step',(phase*(innerWidth<760?20:47)).toFixed(2)+'px')
  el.style.setProperty('--turn',(phase*13).toFixed(2)+'deg')
  if(el.id==='how')el.style.setProperty('--spread',motion?clamp(2.7+phase*4.5,0,5.6)+'%':'2%')
 }
 sections.forEach(el=>{
  if(el.hash===current)el.setAttribute('aria-current','location')
  else el.removeAttribute('aria-current')
 })
 if(motion)halo.style.transform='translateY('+Math.sin(scrollY*.002)*18+'vh)'
 header.style.setProperty('--progress',clamp(progress,0,1))
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(drawScroll)}}
for(const event of ['scroll','resize','load','motionchange','pageshow'])window.addEventListener(event,schedule,{passive:true})
new ResizeObserver(schedule).observe(document.body)
schedule()
if(moving()&&'IntersectionObserver' in window){
 const reveal=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){
   e.target.classList.remove('waiting')
   reveal.unobserve(e.target)
  }
 },{rootMargin:'0px 0px 20px'})
 all('.reveal').forEach(el=>{
  if(el.getBoundingClientRect().top>innerHeight){
   el.classList.add('waiting')
   reveal.observe(el)
  }
 })
}
const pointer=matchMedia('(hover:hover) and (pointer:fine)')
all('.choices a,.glass,.btn,details').forEach(tile=>{
 const clear=()=>{tile.style.removeProperty('--rx');tile.style.removeProperty('--ry')}
 tile.addEventListener('pointermove',e=>{
  if(!pointer.matches||!moving())return clear()
  const rect=tile.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top
  tile.style.setProperty('--mx',x+'px')
  tile.style.setProperty('--my',y+'px')
  const angle=tile.hasAttribute('data-area')?9:tile.classList.contains('casefile')?6:tile.classList.contains('model')?1.6:0
  if(!angle)return
  tile.style.setProperty('--rx',angle*(.5-y/rect.height)+'deg')
  tile.style.setProperty('--ry',angle*(x/rect.width-.5)+'deg')
 })
 tile.addEventListener('pointerleave',clear)
 tile.addEventListener('pointercancel',clear)
})

// Particles travel along a trefoil. Orthogonal tangent frames keep each ring round.
function trefoil(canvas){
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const path=t=>[Math.sin(t)+2*Math.sin(2*t), Math.cos(t)-2*Math.cos(2*t),-Math.sin(3*t)]
 const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
 const unit=v=>{const d=Math.hypot(...v);return v.map(n=>n/d)}
 const points=[]
 for(let i=0;i<256;i++){
  const u=i*Math.PI/128,p=path(u),v=unit(path(u+.001).map((a,j)=>a-p[j]))
  const normal=unit(cross(v,[0,0,1])),side=cross(normal,v)
  for(let j=0;j<24;j++){
   const a=j*Math.PI/12+3*u
   const [x,y,z]=p.map((n,k)=>n+.47*(Math.cos(a)*normal[k]+Math.sin(a)*side[k]))
   points.push([x,y,z,u,j%5===0])
  }
 }
 let frame=0,visible=false,w,h,last=0,time=0
 function size(){
  const dpr=Math.min(devicePixelRatio,1.6)
  w=canvas.clientWidth;h=canvas.clientHeight
  canvas.width=w*dpr;canvas.height=h*dpr
  ctx.setTransform(dpr,0,0,dpr,0,0)
  if(visible)draw()
 }
 function draw(){
  ctx.clearRect(0,0,w,h)
  const yaw=.5+Math.sin(time*.44)*.58,tilt=.49+.13*Math.cos(time*.31),rot=.42+time*.12
  const X=Math.cos(yaw),Y=Math.sin(yaw),T=Math.cos(tilt),U=Math.sin(tilt),A=Math.cos(rot),B=Math.sin(rot)
  ctx.globalCompositeOperation='lighter'
  for(const [x,y,z,u,hot] of points){
   const a=x*X-z*Y,b=x*Y+z*X,c=y*T-b*U,depth=b*T+y*U
   const scale=h*1.28/(10-depth)
   const pulse=Math.pow(Math.max(0,Math.cos(u*3-time*2.35)),9)
   const r=clamp((hot?1.55:.97)+depth*.2+pulse*.82,.5,3)*Math.min(1.2,w/420+.22)
   ctx.globalAlpha=clamp(.44+depth*.11+pulse*.35,.15,1)
   ctx.fillStyle=hot?'#ffb66e':'#ff681c'
   ctx.fillRect(w*.48+(a*A-c*B)*scale,h*.5+(a*B+c*A)*scale,r,r)
  }
 }
 function tick(now){
  if(now-last>=32){time+=Math.min(.05,(now-last)/1000);last=now;draw()}
  frame=requestAnimationFrame(tick)
 }
 function play(){
  cancelAnimationFrame(frame)
  if(!visible||document.hidden)return
  draw()
  if(moving())frame=requestAnimationFrame(tick)
 }
 new ResizeObserver(size).observe(canvas)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;play()}).observe(canvas)
 document.addEventListener('visibilitychange',play)
 window.addEventListener('motionchange',play)
 size()
}
if($('.knot canvas'))trefoil($('.knot canvas'))

// Keep a failed pitch in the form and offer the same text in the guest's email app.
const guestForm=$('#guest-form')
if(guestForm){
 const fields=guestForm.querySelector('.guest-fields')
 const button=guestForm.querySelector('button')
 const label=button.querySelector('span')
 const status=guestForm.querySelector('.guest-status')
 const mail=guestForm.querySelector('.guest-direct a')
 const direct=mail.href
 mail.addEventListener('click',()=>{
  const data=new FormData(guestForm)
  const pitch=[data.get('story'),data.get('name'),data.get('email')].filter(Boolean).join('\n\n')
  mail.href=pitch ? direct+'&body='+encodeURIComponent(pitch) : direct
 })
 guestForm.addEventListener('submit',async event=>{
  event.preventDefault()
  if(button.disabled||fields.hidden)return
  const body=new URLSearchParams(new FormData(guestForm))
  const idle=label.textContent
  button.disabled=true
  label.textContent='Sending…'
  status.textContent=''
  const controller=new AbortController()
  const timeout=setTimeout(()=>controller.abort(),20000)
  try{
   const response=await fetch(guestForm.action,{
    method:'POST',headers:{Accept:'application/json'},body,signal:controller.signal
   })
   const result=await response.json()
   if(typeof result.message!=='string')throw new Error('Unexpected response')
   if(response.ok&&result.sent===true){
    guestForm.reset()
    guestForm.dataset.sent='true'
    fields.hidden=true
    mail.href=direct
   }
   status.textContent=result.message
  }catch{
   status.textContent='We couldn’t confirm your submission. Try again or email your story directly.'
  }finally{
   clearTimeout(timeout)
   button.disabled=false
   label.textContent=idle
   status.focus({preventScroll:true})
   status.scrollIntoView({block:'nearest'})
  }
 })
}

function soundWave(canvas){
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 let w,h,frame,visible=false,time=1,last=0
 function draw(){
  ctx.clearRect(0,0,w,h)
  ctx.globalCompositeOperation='lighter'
  for(let i=0;i<26;i++){
   const p=i/25
   ctx.beginPath()
   for(let x=0;x<=w;x+=2){
    const t=x/w
    const envelope=Math.sin(t*Math.PI)**1.2
    const y=h*(.5+envelope*(.29*Math.sin(t*15-time+2.6*p)+.13*Math.cos(t*27+time*.6+p*4)))
    ctx.lineTo(x,y)
   }
   ctx.strokeStyle=i%5===0?'#ffae6469':'#f8532438'
   ctx.lineWidth=i%5===0?1.1:.8
   ctx.stroke()
  }
 }
 function tick(now){
  if(now-last>=40){time+=Math.min(.06,(now-last)/1000);last=now;draw()}
  frame=requestAnimationFrame(tick)
 }
 function play(){
  cancelAnimationFrame(frame)
  if(!visible||document.hidden)return
  draw()
  if(moving())frame=requestAnimationFrame(tick)
 }
 new ResizeObserver(()=>{
  w=canvas.clientWidth;h=canvas.clientHeight
  const dpr=Math.min(devicePixelRatio,2)
  canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)
  play()
 }).observe(canvas)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;play()}).observe(canvas)
 document.addEventListener('visibilitychange',play)
 window.addEventListener('motionchange',play)
 reduced.addEventListener('change',play)
}
if($('.voice canvas'))soundWave($('.voice canvas'))

// Show the quick-fix card once per visitor: after 60% scroll or on exit intent.
const nudge=$('#fixnudge')
if(nudge){
 const key='aetheris-fixnudge'
 let seen=false
 try{seen=localStorage.getItem(key)==='1'}catch{}
 const remember=()=>{try{localStorage.setItem(key,'1')}catch{}}
 const fixes=$('#quick-fixes')
 const show=()=>{
  if(seen)return
  const r=fixes.getBoundingClientRect()
  if(r.top<innerHeight&&r.bottom>0)return
  seen=true
  remember()
  nudge.hidden=false
  requestAnimationFrame(()=>nudge.classList.add('show'))
  removeEventListener('scroll',onScroll)
  document.removeEventListener('mouseout',onExit)
 }
 const hide=()=>{nudge.classList.remove('show');setTimeout(()=>nudge.hidden=true,350)}
 const onScroll=()=>{
  const max=document.documentElement.scrollHeight-innerHeight
  if(max>0&&scrollY/max>=.6)show()
 }
 const onExit=e=>{if(!e.relatedTarget&&e.clientY<=0)show()}
 if(!seen){
  addEventListener('scroll',onScroll,{passive:true})
  document.addEventListener('mouseout',onExit)
 }
 nudge.querySelector('.fixclose').addEventListener('click',hide)
 nudge.querySelector('a').addEventListener('click',hide)
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nudge.hidden)hide()})
}

// Work page: filter, search and pages of 25 that replace each other.
const workAll=$('#work-all')
if(workAll){
 const PAGE=25
 const cards=[...workAll.querySelectorAll('.workcard')],input=workAll.querySelector('input[type=search]'),count=workAll.querySelector('.workcount'),none=workAll.querySelector('.worknone'),pager=workAll.querySelector('.workpager'),of=workAll.querySelector('.workpageof'),grid=workAll.querySelector('.workgrid')
 const [prev,next]=pager.querySelectorAll('button')
 let cat='all',page=0,matches=[]
 const pages=()=>Math.max(1,Math.ceil(matches.length/PAGE))
 const render=()=>{
  cards.forEach(c=>{c.hidden=true})
  const start=page*PAGE,slice=matches.slice(start,start+PAGE)
  slice.forEach(c=>{c.hidden=false})
  const n=matches.length
  count.textContent=n?((start+1)+'–'+(start+slice.length)+' of '+n+(n===1?' build':' builds')):'0 builds'
  none.hidden=n>0
  pager.hidden=n<=PAGE
  of.textContent='Page '+(page+1)+' of '+pages()
  prev.disabled=page===0;next.disabled=page>=pages()-1
 }
 const apply=()=>{
  const q=(input.value||'').trim().toLowerCase()
  matches=cards.filter(c=>(cat==='all'||(cat==='contractors'?c.dataset.pro==='1':c.dataset.cat===cat))&&(!q||c.dataset.q.includes(q)))
  page=0;render()
 }
 const go=step=>{
  page=Math.min(pages()-1,Math.max(0,page+step));render()
  const top=grid.getBoundingClientRect().top+scrollY-140
  scrollTo({top,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
  const first=matches[page*PAGE];if(first)first.focus({preventScroll:true})
 }
 prev.addEventListener('click',()=>go(-1));next.addEventListener('click',()=>go(1))
 workAll.querySelectorAll('.workfilters button').forEach(b=>b.addEventListener('click',()=>{cat=b.dataset.cat;workAll.querySelectorAll('.workfilters button').forEach(x=>x.classList.toggle('on',x===b));apply()}))
 input.addEventListener('input',apply)
 apply()
}
// Back to top: appears after scrolling down.
const toTop=$('.totop')
if(toTop){
 const onS=()=>{toTop.hidden=scrollY<900}
 addEventListener('scroll',onS,{passive:true});onS()
 toTop.addEventListener('click',e=>{e.preventDefault();scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});const h=document.getElementById('home');if(h)h.focus({preventScroll:true})})
}

// Homepage build rail: arrow buttons scroll one screen of cards.
const rail=$('#work .workrail')
if(rail){
 const prev=$('#work .railbtn.prev'),next=$('#work .railbtn.next')
 const upd=()=>{const max=rail.scrollWidth-rail.clientWidth-4;prev.hidden=rail.scrollLeft<=4;next.hidden=rail.scrollLeft>=max}
 const step=d=>rail.scrollBy({left:d*Math.max(300,rail.clientWidth-80),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
 prev.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1))
 rail.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd()
 rail.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();step(1)}if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}})
}

// Demo investigation: add up the leaks as each file opens.
{
 const demo=document.querySelector('#demo')
 if(demo){
  const clues=[...demo.querySelectorAll('details.clue')],sum=demo.querySelector('.demosum'),meter=demo.querySelector('.demometer i'),count=demo.querySelector('.democount span'),end=demo.querySelector('.demoend')
  const total=Number(sum.dataset.total)||1
  let shown=0,raf=0
  const fmt=n=>'$'+Math.round(n).toLocaleString('en-US')
  const update=()=>{
   const open=clues.filter(c=>c.dataset.seen==='1')
   const target=open.reduce((a,c)=>a+Number(c.dataset.impact),0)
   count.textContent=open.length
   meter.style.width=(target/total*100).toFixed(1)+'%'
   end.hidden=open.length<clues.length
   cancelAnimationFrame(raf)
   const from=shown,start=performance.now()
   const step=t=>{const k=Math.min(1,(t-start)/700);shown=from+(target-from)*(1-Math.pow(1-k,3));sum.textContent=fmt(shown);if(k<1)raf=requestAnimationFrame(step)}
   raf=requestAnimationFrame(step)
  }
  clues.forEach(c=>c.addEventListener('toggle',()=>{if(c.open&&c.dataset.seen!=='1'){c.dataset.seen='1';update()}}))
 }
}
