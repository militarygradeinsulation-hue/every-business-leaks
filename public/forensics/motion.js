(()=>{
const canvas=document.querySelector('.visual canvas'),ctx=canvas.getContext('2d'),motion=document.querySelector('#motion')
const portrait=document.querySelector('.visual img'),layer=portrait.parentElement,hero=document.querySelector('.hero')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let playing=true,frame,visible=true,t=.92,prev=0,px=0,py=0,x=0,y=0,w,h,cloud=[]
// Sample luminous dots from the portrait and distribute them across a curved depth field.
function sample(){
 const sampler=document.createElement('canvas')
 sampler.width=720;sampler.height=480
 const c=sampler.getContext('2d')
 c.drawImage(portrait,0,0,720,480)
 const data=c.getImageData(0,0,720,480).data
 for(let i=0;i<data.length;i+=4){
  if(data[i]<90||Math.random()>.14)continue
  const u=(i/4%720)/720,v=Math.floor(i/2880)/480
  const z=Math.sqrt(Math.max(0,1-((u-.445)/.29)**2-((v-.38)/.4)**2))
  cloud.push([u,v,z*.8+Math.random()*.2,Math.random(),data[i]/255])
 }
}
if(portrait.complete&&portrait.naturalWidth)sample();else portrait.addEventListener('load',sample,{once:true})
function size(){
 w=layer.clientWidth;h=layer.clientHeight
 const d=Math.min(1.6,devicePixelRatio)
 canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0)
}
new ResizeObserver(size).observe(layer);size()
hero.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch')return
 px=e.clientX/innerWidth*2-1;py=(e.clientY-hero.getBoundingClientRect().top)/hero.clientHeight*2-1
})
hero.onpointerleave=()=>{px=py=0}
const nodes=[[.438,.273],[.52,.303],[.61,.118],[.643,.21],[.705,.255],[.516,.178],[.591,.235]]
function glow(x,y,r,a){
 const g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'rgba(255,240,175,'+a+')');g.addColorStop(.12,'rgba(255,118,29,'+a*.85+')');g.addColorStop(1,'rgba(255,60,5,0)')
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function animate(now){
 frame=requestAnimationFrame(animate)
 if(now-prev<22)return
 t+=Math.min(.05,(now-prev)/1000);prev=now
 x+=(px-x)*.09;y+=(py-y)*.09
 const scroll=Math.min(1,scrollY/hero.offsetHeight),mobile=innerWidth<=760
 layer.style.transform='translate3d('+(x*10+Math.sin(t*.6)*4)+'px,'+((mobile?26:100)*scroll+y*7+Math.cos(t*.9)*4)+'px,0)'
 ctx.clearRect(0,0,w,h)
 ctx.globalCompositeOperation='lighter'
 const wave=(t*.19)%1.5-.25
 const yaw=Math.sin(t*.78)*.022+x*.025,pitch=Math.cos(t*.9)*.014+y*.024
 ctx.fillStyle='#ff9a46'
 for(let i=0;i<cloud.length;i+=mobile?2:1){
  const [u,v,z,r,b]=cloud[i]
  const distance=(v+.08*Math.sin(7*u)-wave)*13
  const energy=1/(1+distance*distance)
  const drift=u>.56?((t*.24+r)%1):0
  const scale=1+z*.014
  const sx=w*((u-.46)*scale+.46+yaw*z*.36+drift*drift*.16)
  const sy=h*((v-.4)*scale+.4+pitch*z*.44+Math.sin(17*u+2*t+r)*(.002+drift*.016))
  ctx.globalAlpha=(.28+.19*Math.sin(6*t+r*50)+energy*.52)*b*(1-drift)
  const radius=(mobile?.75:1.1)+energy*1.15
  ctx.fillRect(sx,sy,radius+drift*9,radius)
 }
 ctx.globalAlpha=1
 nodes.forEach(([a,b],i)=>{
  let pulse=(.5+.5*Math.cos(t*3.2-i*.91))**5
  glow(a*w,b*h,(.019+.064*pulse)*w,.27+pulse*.7)
  if(i===0)return
  const [p,q]=nodes[i-1],f=(t*.7+i*.23)%1
  glow((p+(a-p)*f)*w,(q+(b-q)*f)*h,6,.88*Math.sin(Math.PI*f))
 })
}
function run(){
 cancelAnimationFrame(frame)
 document.body.classList.toggle('still',!playing)
 motion.setAttribute('aria-label',playing?'Pause animation':'Play animation')
 motion.querySelector('path').setAttribute('d',playing?'M9 6v12m6-12v12':'M8 5l10 7-10 7z')
 window.dispatchEvent(new Event("motionchange"))
 if(reduce.matches){
  layer.style.transform='none'
  ctx.clearRect(0,0,w,h)
 }
 if(playing&&visible&&!document.hidden&&!reduce.matches)frame=requestAnimationFrame(animate)
}
motion.onclick=()=>{playing=!playing;run()}
reduce.onchange=run
window.addEventListener("pageshow",run)
document.addEventListener('visibilitychange',run)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;run()}).observe(hero)
run()
})()
