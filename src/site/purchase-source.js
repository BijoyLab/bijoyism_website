// Only campaign codes, never full URLs, click IDs, personal data or query strings.
export const purchaseSourceKey='bijoyism-purchase-source-v1';
export const campaignCode=value=>typeof value==='string'&&/^[a-z0-9][a-z0-9._-]{0,79}$/i.test(value)?value:'';
const internalHosts=new Set(['bijoyism.cc','www.bijoyism.cc','bijoyism.cn','www.bijoyism.cn']);
const validContext=value=>value&&campaignCode(value.source)&&typeof value.medium==='string'&&typeof value.campaign==='string'&&(!value.medium||campaignCode(value.medium))&&(!value.campaign||campaignCode(value.campaign));

export function resolvePurchaseSource({href,referrer='',previous=null}){
 let page;try{page=new URL(href);}catch{return {source:'direct',medium:'',campaign:''};}
 const source=campaignCode(page.searchParams.get('utm_source'));
 // A new explicit tagged entry replaces the prior journey; internal hops retain it.
 if(source)return {source,medium:campaignCode(page.searchParams.get('utm_medium')),campaign:campaignCode(page.searchParams.get('utm_campaign'))};
 let host='';try{const url=new URL(referrer);if(['https:','http:'].includes(url.protocol))host=url.hostname;}catch{}
 if(host&&host!==page.hostname&&!internalHosts.has(host))return {source:campaignCode(host)||'direct',medium:'referral',campaign:''};
 if(validContext(previous))return {source:previous.source,medium:previous.medium,campaign:previous.campaign};
 return {source:'direct',medium:'',campaign:''};
}

// Call only while click reporting is enabled and GPC is not active. Storage is
// scoped to this tab and origin; storage failures must never interrupt buying.
export function capturePurchaseSource({href,referrer='',storage}){
 let previous=null;
 try{previous=JSON.parse(storage?.getItem(purchaseSourceKey)||'null');}catch{}
 const context=resolvePurchaseSource({href,referrer,previous});
 if(context.source!=='direct')try{storage?.setItem(purchaseSourceKey,JSON.stringify(context));}catch{}
 return context;
}
