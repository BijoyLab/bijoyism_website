import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {structuredGraph,sitemapEntries,contentModifiedOn} from '../src/site/seo.js';
import {renderPage} from '../src/site/pages.js';
import {playIdeas} from '../src/site/play-content.js';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),'utf8'));
const products=read('../src/site/data/products.json'),channels=read('../src/site/data/purchase-channels.json');

test('care content edit date agrees across languages, legacy route and sitemap without redating other evidence',()=>{
 assert.equal(contentModifiedOn('our-products/care'),'2026-11-25');
 for(const locale of ['en','zh']){
  const route='guides/care';
  const page=renderPage({lang:locale,route,products,channels,ideas:playIdeas});
  const graph=structuredGraph(locale,route,page,products,playIdeas,channels);
  const article=graph.find(n=>n['@type']==='Article');
  const care=sitemapEntries(locale,[route])[0];
  assert.equal(article.dateModified,'2026-11-25');
  assert.equal(care.lastModified,article.dateModified);
  assert.ok(!page.body.includes('2026-11-25'));
  const testing=sitemapEntries(locale,['guides/testing'])[0];
  assert.equal(testing.lastModified,'2026-11-25');
  const testingPage=renderPage({lang:locale,route:'guides/testing',products,channels,ideas:playIdeas});
  assert.ok(testingPage.body.includes('2026-04-02'));
 }
});
