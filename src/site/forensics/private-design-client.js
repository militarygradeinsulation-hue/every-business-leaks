
(()=>{
const root=document;
const stage=root.querySelector('#ad-frame'),art=root.querySelector('#ad-art'),canvas=root.querySelector('#ad-canvas'),strength=root.querySelector('#ad-strength'),val=root.querySelector('#ad-value'),motion=root.querySelector('#ad-auto');
const ctx=canvas.getContext('2d',{alpha:false});const W=1536,H=864;
if(!ctx)return;
const map=document.createElement('canvas');map.width=W;map.height=H;const dc=map.getContext('2d');
function shape(points,gray,blur=0){dc.save();dc.filter=blur?'blur('+blur+'px)':'none';dc.fillStyle='rgb('+gray+','+gray+','+gray+')';dc.beginPath();points.forEach((p,i)=>i?dc.lineTo(p[0],p[1]):dc.moveTo(p[0],p[1]));dc.closePath();dc.fill();dc.restore()}
function rect(x,y,w,h,gray,blur=0){shape([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],gray,blur)}
// Depth map keeps all of the original source artwork and its text.
dc.fillStyle='#000';dc.fillRect(0,0,W,H);
// Sky/clouds in far distance.
rect(-100,71,1736,382,28,26);
// Distant industrial tanks and buildings.
shape([[835,461],[835,344],[842,245],[858,229],[880,242],[884,261],[900,237],[921,239],[930,335],[965,355],[992,303],[1068,279],[1091,266],[1188,305],[1211,340],[1213,277],[1229,277],[1237,432],[1356,428],[1358,378],[1399,372],[1408,426],[1545,451],[1545,485],[835,485]],114,15);
// Near central and left industrial architecture.
shape([[-50,451],[160,426],[240,389],[302,365],[388,344],[446,346],[462,367],[532,332],[596,292],[665,256],[730,273],[730,155],[751,121],[770,100],[790,105],[805,90],[829,98],[839,132],[839,330],[887,338],[944,355],[960,454],[960,486],[-50,486]],176,12);
// Pixel horizon and scanning foreground.
rect(-100,376,1736,114,240,24);
// Red paper surface, with wordmark on a uniform rigid plane.
rect(-100,484,1736,174,137,26);
rect(258,487,1030,176,154,22);
// Preserve typography and buttons as fixed UI planes.
rect(95,75,620,260,0,16);
rect(860,75,650,137,0,15);
rect(0,0,W,59,0,0);
rect(0,664,W,200,0,14);
rect(0,0,W,55,0,0);
rect(0,808,W,56,0,0);
// Keep coordinate text, navigation, and main CTA intact.
rect(1410,236,124,105,0,12);
rect(40,255,70,130,0,12);
const source=document.createElement('canvas'),sc=source.getContext('2d',{willReadFrequently:true});
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let w=0,h=0,src,output,zmap,ready=false,active=false,visible=true,x=0,y=0,tx=0,ty=0,intensity=1.25,auto=false,dirty=true,lastX=Infinity,lastY=Infinity,lastI=-1;
function resize(){
 if(!art.naturalWidth)return;
 const r=stage.getBoundingClientRect();
 w=Math.max(1,Math.min(1250,Math.round(r.width*(devicePixelRatio>1?1.2:1))));
 h=Math.max(1,Math.round(w*H/W));
 source.width=canvas.width=w;source.height=canvas.height=h;
 sc.drawImage(art,0,0,w,h);src=sc.getImageData(0,0,w,h).data;
 sc.clearRect(0,0,w,h);sc.drawImage(map,0,0,w,h);const d=sc.getImageData(0,0,w,h).data;
 zmap=new Float32Array(w*h);for(let i=0;i<zmap.length;i++)zmap[i]=d[i*4]/255;
 output=ctx.createImageData(w,h);ready=true;dirty=true;
}
function draw(){
 if(!ready)return;
 if(Math.abs(x)+Math.abs(y)<.001||intensity===0){canvas.style.opacity='0';return}
 const dest=output.data,dx=x*52*intensity*w/W,dy=y*25*intensity*h/H;
 let p=0;for(let j=0;j<h;j++){for(let i=0;i<w;i++,p++){
 const depth=zmap[p],o=p*4;
 if(depth<.001){dest[o]=src[o];dest[o+1]=src[o+1];dest[o+2]=src[o+2];dest[o+3]=255;continue}
 const xx=Math.min(w-1.001,Math.max(0,i-dx*depth)),yy=Math.min(h-1.001,Math.max(0,j-dy*depth));
 const ix=Math.floor(xx),iy=Math.floor(yy),fx=xx-ix,fy=yy-iy;
 const a=(iy*w+ix)*4,b=a+4,c=a+w*4,e=c+4;
 const q=(1-fx)*(1-fy),r=fx*(1-fy),s=(1-fx)*fy,t=fx*fy;
 dest[o]=src[a]*q+src[b]*r+src[c]*s+src[e]*t;
 dest[o+1]=src[a+1]*q+src[b+1]*r+src[c+1]*s+src[e+1]*t;
 dest[o+2]=src[a+2]*q+src[b+2]*r+src[c+2]*s+src[e+2]*t;dest[o+3]=255;
 }}
 ctx.putImageData(output,0,0);canvas.style.opacity='1';
}
function move(e){const r=stage.getBoundingClientRect();tx=Math.max(-1,Math.min(1,2*(e.clientX-r.left)/r.width-1));ty=Math.max(-1,Math.min(1,2*(e.clientY-r.top)/r.height-1));}
stage.addEventListener('pointerdown',e=>{if(e.target.closest('a'))return;active=true;stage.classList.add('dragging');move(e);try{stage.setPointerCapture(e.pointerId)}catch{}});
stage.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||active)move(e)});
function end(e){active=false;stage.classList.remove('dragging');if(e.pointerType!=='mouse')tx=ty=0}
stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);stage.addEventListener('pointerleave',()=>{if(!active)tx=ty=0});
strength.addEventListener('input',()=>{intensity=Number(strength.value)/100;val.value=strength.value+'%';dirty=true});
motion.addEventListener('click',()=>{auto=!auto;motion.setAttribute('aria-pressed',String(auto));motion.textContent=auto?'Pause motion':'Auto motion';if(!auto)tx=ty=0;dirty=true});
function tick(t){
 if(!stage.isConnected)return;
 if(visible&&ready){
 if(auto&&!active){tx=Math.sin(t/1550)*.88;ty=Math.cos(t/2130)*.52}
 const ease=reduced?1:.095;x+=(tx-x)*ease;y+=(ty-y)*ease;
 if(Math.abs(x-tx)<.001)x=tx;if(Math.abs(y-ty)<.001)y=ty;
 if(dirty||Math.abs(lastX-x)+Math.abs(lastY-y)>.002||lastI!==intensity){draw();lastX=x;lastY=y;lastI=intensity;dirty=false}
 }
 requestAnimationFrame(tick)
}
art.addEventListener('load',()=>{document.documentElement.classList.add('ad-art-ready');resize();});
const file=document.getElementById('ad-file'),status=document.getElementById('ad-status');let blobUrl;
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open('aetheris-private-design',1);r.onupgradeneeded=()=>r.result.createObjectStore('art');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function saveArt(blob){const db=await openDB();await new Promise((resolve,reject)=>{const tx=db.transaction('art','readwrite');tx.objectStore('art').put(blob,'original');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close()}
async function loadArt(){const db=await openDB();const result=await new Promise((resolve,reject)=>{const r=db.transaction('art').objectStore('art').get('original');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});db.close();return result}
function display(blob){if(blobUrl)URL.revokeObjectURL(blobUrl);blobUrl=URL.createObjectURL(blob);art.src=blobUrl;status.textContent='Artwork ready'}
file.addEventListener('change',async()=>{const blob=file.files?.[0];if(!blob)return;if(blob.size>8*1024*1024||!['image/jpeg','image/png','image/webp'].includes(blob.type)){status.textContent='Choose a JPEG, PNG or WebP under 8 MB.';return}try{const test=await createImageBitmap(blob);const ratio=test.width/test.height;test.close();if(Math.abs(ratio-16/9)>.08){status.textContent='Choose the original 16:9 artwork.';return}display(blob);try{await saveArt(blob)}catch{status.textContent='Artwork loaded for this session; browser storage unavailable.'}}catch{status.textContent='Unable to read that artwork.'}});

async function showArtwork(){
  try {
    const response=await fetch('/__design/artwork',{credentials:'same-origin',cache:'no-store'});
    if(response.ok && response.headers.get('content-type')?.includes('image/jpeg')){display(await response.blob());return}
  }catch{}
  try {const saved=await loadArt();if(saved instanceof Blob){display(saved);return}}catch{}
  document.getElementById('ad-import-label').hidden=false;
  document.getElementById('ad-private-loading').textContent='Original artwork is not yet stored on the server. Select the artwork to preview it now.';
  status.textContent='Artwork storage not connected';
}
art.addEventListener('error',()=>{document.documentElement.classList.remove('ad-art-ready');document.getElementById('ad-import-label').hidden=false;status.textContent='Artwork did not load.'});
showArtwork();
if(art.complete&&art.naturalWidth)resize();new ResizeObserver(resize).observe(stage);new IntersectionObserver(e=>{visible=e[0].isIntersecting}).observe(stage);requestAnimationFrame(tick);
})();

