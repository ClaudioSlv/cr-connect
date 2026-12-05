import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createVisualLibrary,BASE,indexHtml} from './visual-library.mjs';
const guides=JSON.parse(await readFile(new URL('./injecao-index.json',import.meta.url),'utf8'));
test('all 48 original guide numbers and expanded DTC ranges are indexed',()=>{
  assert.deepEqual(guides.map(g=>g.id),Array.from({length:48},(_,i)=>i+1));
  assert(guides.find(g=>g.id===6).codes.includes('P0302'));
  assert(guides.find(g=>g.id===28).codes.includes('P0506'));
  assert.equal((indexHtml(guides).match(/data-guide=/g)||[]).length,48);
});
test('unauthenticated guide and image requests retain the app login gate',async()=>{
  let reads=0;
  const worker=createVisualLibrary({fetch:async()=>Response.redirect('https://example.com/login',307)},guides);
  for(const path of [BASE,BASE+'/1',BASE+'/imagem/1.webp']){
    const response=await worker.fetch(new Request('https://example.com'+path),{CR_VISUAL_GUIDES:{get(){reads++;}}},{});
    assert.equal(response.status,307);
  }
  assert.equal(reads,0);
});
test('authenticated viewers can open guide 48 and its original image',async()=>{
  const worker=createVisualLibrary({fetch:async()=>new Response('authenticated app')},guides);
  const page=await worker.fetch(new Request('https://example.com'+BASE+'/48'),{},{});
  assert.equal(page.status,200);assert((await page.text()).includes('P0700'));
  const image=await worker.fetch(new Request('https://example.com'+BASE+'/imagem/48.webp'),{CR_VISUAL_GUIDES:{get:async(key)=>{assert.equal(key,'injecao-48.webp');return new Uint8Array([1,2,3]).buffer;}}},{});
  assert.equal(image.headers.get('content-type'),'image/webp');assert.equal((await image.arrayBuffer()).byteLength,3);
  const bad=await worker.fetch(new Request('https://example.com'+BASE+'/49'),{},{});assert.equal(bad.status,404);
});
test('ordinary app requests pass through unchanged',async()=>{
  const worker=createVisualLibrary({fetch:async()=>new Response('unchanged',{status:201})},guides);
  assert.equal(await (await worker.fetch(new Request('https://example.com/api/clientes'),{},{})).text(),'unchanged');
});
