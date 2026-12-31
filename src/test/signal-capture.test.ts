// @vitest-environment jsdom
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { webcrypto } from 'node:crypto';

const script = readFileSync('public/forensics/signal-capture.js','utf8');
let destinations:string[], events:Blob[];
function start(config:Record<string,string>={},search='',hash=''){
 document.head.innerHTML='<script type="application/json" id="ae-signal-config">'+JSON.stringify(config)+'</script>';
 document.body.innerHTML='<div id="root"><main id="home"><section id="hero"></section><section id="mindprint"></section><section id="reports"></section></main></div>';
 destinations=[];events=[];
 const fakeLocation={origin:'https://businessforensics.tech',pathname:'/',search,hash,assign:(url:string)=>destinations.push(url),reload:vi.fn()};
 const browser={location:fakeLocation};
 const navigator={sendBeacon:(_path:string,blob:Blob)=>{events.push(blob);return true;}};
 runInNewContext(script,{window:browser,document,localStorage,location:fakeLocation,navigator,URL,crypto:webcrypto,Blob,fetch:vi.fn(),matchMedia:()=>({matches:true}),MutationObserver,CustomEvent,setTimeout:vi.fn(),Date});
 document.dispatchEvent(new Event('DOMContentLoaded'));
 return {browser, fakeLocation};
}
const input=()=>document.querySelector<HTMLInputElement>('#ae-signal-url')!;
const submit=()=>document.querySelector('form.ae-signal-form')!.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
const select=(name:string)=>document.querySelector<HTMLButtonElement>('[data-offer="'+name+'"]')!.click();
const button=(selector:string)=>document.querySelector<HTMLButtonElement>(selector)!.click();

describe('Signal Capture public handoff',()=>{
 beforeEach(()=>localStorage.clear());
 it('mounts once after the existing sections without loading trackers by default',()=>{
  start({googleAdsId:'AW-123456789',linkedinPartnerId:'123456'});
  expect(document.querySelectorAll('#signal-capture')).toHaveLength(1);
  expect(document.querySelector('[data-signal-shortcut="golden"]')).not.toBeNull();
  expect(document.querySelector('[data-signal-shortcut="mindprint"]')).not.toBeNull();
  expect(document.querySelectorAll('head script[src]')).toHaveLength(0);
 });
 it('routes sanitized real company URL to native verification; rejects private and credential-bearing URLs',()=>{
  start();
  for(const url of ['localhost','http://127.0.0.1','https://user:pass@example.com','https://private.internal','https://example.com:1234']){input().value=url;submit();expect(destinations).toHaveLength(0);}
  input().value='https://example.com/private?token=sensitive';submit();
  expect(destinations[0]).toBe('https://aetheris.technology/signal-capture/golden?website=https%3A%2F%2Fexample.com%2F');
  expect(events).toHaveLength(0);
 });
 it('accepts only personal LinkedIn references, drops query strings and hands off to existing verified registration',()=>{
  start();select('mindprint');
  for(const url of ['https://evil.example/in/test','https://linkedin.com/company/co','https://linkedin.com@evil.example/in/test']){input().value=url;submit();expect(destinations).toHaveLength(0);}
  input().value='https://www.linkedin.com/in/jane-test?tracking=secret';submit();
  expect(destinations[0]).toBe('https://mindsteal.lovable.app/?signal_capture=1#brain-code-registration&profile=https%3A%2F%2Fwww.linkedin.com%2Fin%2Fjane-test%2F');
 });
 it('opens the real diagnostic anonymously and never requires marketing permission',()=>{
  start();select('diagnostic');submit();expect(destinations[0]).toBe('/owner-score');expect(events).toHaveLength(0);
 });
 it('loads configured consent-based tags only on the clean homepage and records no entered URL',()=>{
  start({googleAdsId:'AW-123456789',linkedinPartnerId:'123456'});
  button('.ae-signal-privacy-allow');
  expect(document.querySelectorAll('head script[src]')).toHaveLength(2);
  input().value='example.com';submit();expect(events).toHaveLength(1);
  const stored=JSON.parse(localStorage.getItem('aetheris.signal.experience.v1')!);expect(stored.tool).toBe('golden');expect(JSON.stringify(stored)).not.toContain('example.com');
  button('.ae-signal-privacy-deny');expect(localStorage.getItem('aetheris.signal.experience.v1')).toBeNull();expect(JSON.parse(localStorage.getItem('aetheris.signal.privacy.v1')!).choice).toBe('deny');
 });
 it('does not load advertising scripts on a URL with query or fragment even with prior opt-in',()=>{
  localStorage.setItem('aetheris.signal.privacy.v1',JSON.stringify({choice:'allow',expires:Date.now()+100000}));
  start({googleAdsId:'AW-123456789',linkedinPartnerId:'123456'},'?private=1','#signal');expect(document.querySelectorAll('head script[src]')).toHaveLength(0);
 });
});
