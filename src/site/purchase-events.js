// First-party, cookie-free click reporting. Purchases require Amazon Attribution.
import {capturePurchaseSource,resolvePurchaseSource} from './purchase-source.js';
export function bindPurchaseEvents(signal){
 let enabled=false;
 const landing={href:location.href,referrer:document.referrer};
 const reportingAllowed=()=>enabled&&!navigator.globalPrivacyControl;
 const sourceFor=(input,persist)=>{
  if(!persist)return resolvePurchaseSource(input);
  let storage;try{storage=window.sessionStorage;}catch{}
  return capturePurchaseSource({...input,storage});
 };
 fetch('/api/purchase-events/',{signal}).then(r=>r.ok?r.json():null).then(value=>{
  if(signal?.aborted)return;
  enabled=value?.enabled===true;
  if(reportingAllowed())sourceFor(landing,true);
 }).catch(()=>{});
 document.addEventListener('click',event=>{
  const link=event.target instanceof Element?event.target.closest('a[data-purchase-platform]'):null;
  if(!link)return;
  let destination;try{destination=new URL(link.href);}catch{return;}
  const source=sourceFor({href:location.href,referrer:document.referrer},reportingAllowed());
  const detail={event:'purchase_click',platform:link.dataset.purchasePlatform,productId:link.dataset.purchaseProduct,language:document.documentElement.lang,page:location.pathname,position:link.dataset.purchasePosition||(link.closest('.purchase-bottom')?'bottom':link.closest('dialog')?'dialog':'product'),destination:destination.origin+destination.pathname,...source,attributionParameterPresent:destination.searchParams.has('maas')||destination.searchParams.has('ascsubtag'),attributionStatus:'unverified',attributed:null};
  document.dispatchEvent(new CustomEvent('bijoyism:purchase-click',{detail}));
  if(reportingAllowed()){
   const body=JSON.stringify(detail);
   const sent=navigator.sendBeacon?.('/api/purchase-events/',new Blob([body],{type:'application/json'}));
   if(!sent)fetch('/api/purchase-events/',{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:true}).catch(()=>{});
  }
 },{signal});
}
