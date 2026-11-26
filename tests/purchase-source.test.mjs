import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {bindPurchaseEvents} from '../src/site/purchase-events.js';
import {resolvePurchaseSource,capturePurchaseSource,purchaseSourceKey} from '../src/site/purchase-source.js';
import {validatePurchaseEvent} from '../src/server/purchase-events.mjs';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),'utf8'));
const products=read('../src/site/data/products.json'),channels=read('../src/site/data/purchase-channels.json');

async function environment(run,{enabled=true,gpc=false,denied=false}={}){
 const names=['document','location','window','navigator','fetch','Element'];
 const original=Object.fromEntries(names.map(name=>[name,Object.getOwnPropertyDescriptor(globalThis,name)]));
 const records=new Map(),listeners=new Set(),events=[],beacons=[];
 let storageCalls=0;
 const storage={getItem:key=>{storageCalls++;return records.get(key)||null;},setItem:(key,value)=>{storageCalls++;records.set(key,value);}};
 class Link{constructor(){this.href=channels.td01.amazon.url+'&maas=diagnostic';this.dataset={purchasePlatform:'amazon',purchaseProduct:'td01',purchasePosition:'product'};}closest(selector){return selector==='a[data-purchase-platform]'?this:null;}}
 const document={referrer:'https://example.org/article?private=ignored',documentElement:{lang:'en'},addEventListener:(type,callback,{signal})=>{listeners.add(callback);signal.addEventListener('abort',()=>listeners.delete(callback),{once:true});},dispatchEvent:event=>events.push(event.detail)};
 const window={get sessionStorage(){if(denied)throw new Error('storage denied');return storage;}};
 const globals={document,window,location:new URL('https://bijoyism.cc/en/?utm_source=creator&utm_medium=video&utm_campaign=path_v1&email=private'),navigator:{globalPrivacyControl:gpc,sendBeacon:(url,body)=>{beacons.push({url,body});return true;}},Element:Link,fetch:async()=>({ok:true,json:async()=>({enabled})})};
 for(const [name,value] of Object.entries(globals))Object.defineProperty(globalThis,name,{value,writable:true,configurable:true});
 const bind=()=>{const controller=new AbortController();bindPurchaseEvents(controller.signal);return controller;};
 const settle=()=>new Promise(resolve=>setImmediate(resolve));
 const click=()=>{for(const callback of listeners)callback({target:new Link()});};
 try{await run({records,events,beacons,document,bind,settle,click,storageCalls:()=>storageCalls});}
 finally{for(const name of names)if(original[name])Object.defineProperty(globalThis,name,original[name]);else delete globalThis[name];}
}

test('tagged entry survives a full page remount and a parameter never becomes confirmed attribution',async()=>{
 await environment(async env=>{
  const first=env.bind();await env.settle();first.abort();
  globalThis.location=new URL('https://bijoyism.cc/en/products/td01-animal-discovery/');
  env.document.referrer='https://bijoyism.cc/en/';
  const second=env.bind();await env.settle();env.click();
  assert.equal(env.beacons.length,1);
  const event=JSON.parse(await env.beacons[0].body.text());
  assert.deepEqual([event.source,event.medium,event.campaign],['creator','video','path_v1']);
  assert.equal(event.attributionParameterPresent,true);assert.equal(event.attributed,null);assert.equal(event.attributionStatus,'unverified');
  assert.ok(!event.destination.includes('?'));assert.ok(!JSON.stringify(event).includes('private'));
  const accepted=validatePurchaseEvent({...event,attributed:true},products,channels);
  assert.equal(accepted.attributed,null);assert.equal(accepted.attributionStatus,'unverified');assert.equal(accepted.attributionParameterPresent,true);
  assert.equal(accepted.asin,channels.td01.amazon.asin);second.abort();
 });
});

test('disabled reporting or GPC performs no source storage access and sends no click report',async()=>{
 for(const options of [{enabled:false},{gpc:true}])await environment(async env=>{
  const controller=env.bind();await env.settle();env.click();
  assert.equal(env.storageCalls(),0);assert.equal(env.beacons.length,0);assert.equal(env.records.size,0);controller.abort();
 },options);
});

test('storage denial and invalid campaign values cannot interrupt buying or reach accepted telemetry',async()=>{
 await environment(async env=>{
  const controller=env.bind();await env.settle();env.click();assert.equal(env.beacons.length,1);controller.abort();
 },{denied:true});
 const context=resolvePurchaseSource({href:'https://bijoyism.cc/en/?utm_source=user@example.org&utm_campaign=https://private.example/x',referrer:'https://bijoyism.cn/zh/'});
 assert.deepEqual(context,{source:'direct',medium:'',campaign:''});
 const result=validatePurchaseEvent({event:'purchase_click',platform:'amazon',productId:'td01',language:'en',page:'/en/',position:'home',destination:channels.td01.amazon.url,source:'user@example.org',campaign:'https://private.example/x',attributed:true},products,channels);
 assert.equal(result.source,'direct');assert.equal(result.campaign,'');assert.equal(result.attributed,null);
 const broken=capturePurchaseSource({href:'https://bijoyism.cc/en/',storage:{getItem:()=>'{bad json'}});
 assert.deepEqual(broken,{source:'direct',medium:'',campaign:''});
});

test('unmounted page cannot write source data after its settings request resolves',async()=>{
 await environment(async env=>{
  const controller=env.bind();controller.abort();await env.settle();env.click();
  assert.equal(env.storageCalls(),0);assert.equal(env.beacons.length,0);
 });
});

test('explicit new campaign replaces an old journey and self referrals retain it across languages',()=>{
 const previous={source:'first',medium:'video',campaign:'old'};
 assert.equal(resolvePurchaseSource({href:'https://bijoyism.cc/zh/products/',referrer:'https://bijoyism.cc/en/',previous}).source,'first');
 assert.equal(resolvePurchaseSource({href:'https://bijoyism.cc/en/?utm_source=second',previous}).source,'second');
 const writes=[];capturePurchaseSource({href:'https://bijoyism.cc/en/',referrer:'https://publisher.example/story?email=private',storage:{getItem:()=>null,setItem:(k,v)=>writes.push([k,v])}});
 assert.deepEqual(writes,[[purchaseSourceKey,JSON.stringify({source:'publisher.example',medium:'referral',campaign:''})]]);
});
