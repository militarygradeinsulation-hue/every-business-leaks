type Event={key:string;kind:'inquiry'|'podcast'|'click';topic:string;name?:string;email?:string;organization?:string;summary?:string};
export async function sendCommandEvent(event:Event):Promise<boolean>{
 const secret=process.env["COMMAND_INTAKE_SECRET"];
 if(!secret||secret.length<32)return false;
 try{
 const raw=JSON.stringify(event),timestamp=String(Date.now()),enc=new TextEncoder();
 const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const bytes=new Uint8Array(await crypto.subtle.sign('HMAC',key,enc.encode(timestamp+'.'+raw)));
 const signature=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
 const res=await fetch('https://aetheriscommand.lovable.app/api/aetheris-intake',{method:'POST',redirect:'error',signal:AbortSignal.timeout(4000),headers:{'Content-Type':'application/json','x-aetheris-timestamp':timestamp,'x-aetheris-signature':signature},body:raw});
 if(!res.ok)return false;
 const result=await res.json() as {received?:boolean};
 return result.received===true;
 }catch{return false;}
}