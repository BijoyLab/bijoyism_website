import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {renderSite} from '../src/site/site-render.js';
import {getRoutes,renderPage} from '../src/site/pages.js';
import {playIdeas as ideas} from '../src/site/play-content.js';
import {companyFacts} from '../src/site/company-facts.js';
import {structuredGraph} from '../src/site/seo.js';
import {siteConfig} from '../src/site/site-config.js';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),'utf8'));
const products=read('../src/site/data/products.json'),channels=read('../src/site/data/purchase-channels.json');

test('public care instructions follow the current shared fact without historical rinse claims',()=>{
 const truth=read('../../../Product/00-core/product-facts.compact.json');
 assert.equal(truth.shared.surface_care,'表面防泼溅，可湿布擦拭');
 for(const lang of ['en','zh'])for(const route of getRoutes(products,ideas)){
  const html=renderSite({lang,route,products,channels,ideas});
  assert.doesNotMatch(html,/rinse|submerge|soak|prolonged contact with water|冲洗|浸泡|长时间接触水|长时间泡水/i,`${lang}/${route}`);
  if(route==='guides/care'){
   assert.ok(html.includes(lang==='zh'?truth.shared.surface_care:'splash-resistant surfaces that can be wiped with a damp cloth'));
   assert.ok(html.includes(lang==='zh'?'成人监护':'adult supervision'));
   assert.ok(html.includes(lang==='zh'?'发现损坏时停止使用':'stop using a damaged tile'));
  }
 }
});

test('all page renderers omit internal review dates and company-source notes',()=>{
 for(const lang of ['en','zh'])for(const route of getRoutes(products,ideas)){
  const html=renderSite({lang,route,products,channels,ideas});
  const visible=html.replace(/<[^>]+>/g,' ');
  assert.doesNotMatch(visible,/资料审核|已审核|审核日期|Reviewed\s*:/i,`${lang}/${route}`);
  assert.ok(!html.includes(companyFacts[lang].sourceNote),`${lang}/${route}`);
  assert.ok(!visible.includes(siteConfig.reviewedOn),`${lang}/${route}`);
 }
});

test('removing editorial notes preserves company facts, evidence and structured dates',()=>{
 for(const lang of ['en','zh']){
  const about=renderSite({lang,route:'about',products,channels,ideas});
  assert.ok(about.includes(lang==='zh'?'深圳恒之安科技有限公司':'Shenzhen Hengzhian Technology Co., Ltd.'));
  const page=renderPage({lang,route:'guides/testing',products,channels,ideas});
  assert.ok(page.body.includes('CPCC202602050363E'));
  assert.ok(page.body.includes('2026-04-02'));
  assert.ok(page.body.includes('TD01 / TD02 / TD03'));
  const graph=structuredGraph(lang,'guides/testing',page,products,ideas,channels);
  assert.equal(graph.find(n=>n['@type']==='Article').dateModified,'2026-11-25');
 }
});
