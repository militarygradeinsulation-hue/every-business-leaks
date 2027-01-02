import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../public/forensics/red-home-offers.js',import.meta.url),'utf8');
function fixture(){
  const values=new Map();
  let time=100000;
  const localStorage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};
  const context=vm.createContext({localStorage,Date:{now:()=>time}});
  const prefix=source.slice(source.indexOf("  'use strict';"),source.indexOf('  const make ='));
  vm.runInContext(prefix+';globalThis.api={start,claim,REVIEW,SCAN}',context);
  return {api:context.api,time:v=>time=v};
}
test('10-second offer never restarts after refresh',()=>{
  const {api,time}=fixture();const deadline=api.start(api.REVIEW,10000,false);
  assert.equal(deadline,110000);assert.equal(api.start(api.REVIEW,10000,false),null);
  time(110000);assert.equal(api.claim(api.REVIEW,deadline,'own'),null);
  assert.equal(api.start(api.REVIEW,10000,false),null);
});
test('five-minute offer resumes original deadline without resetting and claims once',()=>{
  const {api,time}=fixture();const deadline=api.start(api.SCAN,300000,true);
  time(350000);assert.equal(api.start(api.SCAN,300000,true),deadline);
  assert.equal(api.claim(api.SCAN,deadline,'scan').choice,'scan');
  assert.equal(api.claim(api.SCAN,deadline,'scan'),null);
  assert.equal(api.start(api.SCAN,300000,true),null);
});
test('independent offers expire at their exact deadlines',()=>{
  const {api,time}=fixture();const review=api.start(api.REVIEW,10000,false);
  const scan=api.start(api.SCAN,300000,true);
  time(109999);assert.equal(api.claim(api.REVIEW,review,'competitor').choice,'competitor');
  time(400000);assert.equal(api.claim(api.SCAN,scan,'scan'),null);assert.equal(api.start(api.SCAN,300000,true),null);
});

test('conversion path removes interruption and starts discounts only on the scans route',()=>{
 assert.ok(!source.includes('function showReview'));
 assert.ok(source.includes("document.querySelector('[data-ae-scan-page]')"));
 assert.ok(source.includes("scanBanner(scanPage.querySelector"));
 assert.ok(!source.includes("compactHome(home);scanBanner"));
 assert.ok(source.includes("primary.href='/scans'"));
 assert.ok(source.includes("proof.href='/reports/stay-dry-roofing.pdf'"));
 new vm.Script(source);
});
