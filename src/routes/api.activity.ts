import {createFileRoute} from '@tanstack/react-router';
import {z} from 'zod';
import {sendCommandEvent} from '../lib/command-bridge.server';
const schema=z.object({key:z.string().uuid(),topic:z.enum(['booking','podcast','audit','mindprint','command','email','phone','signal-golden','signal-mindprint','signal-diagnostic','signal-return'])}).strict();
const buckets=new Map<string,{n:number;until:number}>();
function allowed(ip:string){const now=Date.now();if(buckets.size>10000){for(const [k,v] of buckets)if(v.until<now)buckets.delete(k);if(buckets.size>10000)return false;}const b=buckets.get(ip);if(!b||b.until<now){buckets.set(ip,{n:1,until:now+60000});return true;}return ++b.n<=60;}
export const Route=createFileRoute('/api/activity')({staticData:{sitemap:false},server:{handlers:{POST:async({request})=>{
 if(request.headers.get('origin')!==new URL(request.url).origin||request.headers.get('sec-fetch-site')==='cross-site')return new Response(null,{status:403});
 if(!allowed(request.headers.get('cf-connecting-ip')||'unknown'))return new Response(null,{status:429});
 try{const reader=request.body?.getReader();if(!reader)return new Response(null,{status:400});let raw='',n=0;const decoder=new TextDecoder();while(true){const r=await reader.read();if(r.done)break;n+=r.value.length;if(n>1000){await reader.cancel();return new Response(null,{status:413});}raw+=decoder.decode(r.value,{stream:true});}raw+=decoder.decode();
 const p=schema.safeParse(JSON.parse(raw));if(!p.success)return new Response(null,{status:400});
 const sent=await sendCommandEvent({key:'click-'+p.data.key,kind:'click',topic:p.data.topic});return new Response(null,{status:sent?204:503});
 }catch{return new Response(null,{status:400});}
}}}});