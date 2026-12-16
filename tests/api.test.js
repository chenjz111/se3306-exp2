import {test} from 'node:test';import assert from 'node:assert/strict';import {createMockApi,createRestApi,unwrap} from '../src/api/posts.js';
const seed=[{id:'1',title:'a',content:'a',category:'技术',likes:0},{id:'2',title:'b',content:'b',category:'生活',likes:0}];
test('mock envelope and category',async()=>{const api=createMockApi(seed,{delay:0});assert.deepEqual(await api.list('技术'),{code:0,message:'ok',data:[seed[0]]});});
test('mock create and fail without changing data',async()=>{const api=createMockApi(seed,{delay:0});api.failNext();assert.throws(()=>unwrap({code:503,message:'模拟服务失败',data:null}),/失败/);assert.equal((await api.add({title:'x',content:'y',category:'技术'})).code,503);assert.equal(unwrap(await api.list()).length,2);const p=unwrap(await api.add({title:'x',content:'y',category:'技术'}));assert.ok(p.id);assert.equal(unwrap(await api.list()).length,3);assert.equal(unwrap(await api.like(p.id)).likes,1);assert.equal((await api.add({title:' ',content:'y'})).code,400)});
test('REST uses unified envelope for raw JSON and errors',async()=>{const api=createRestApi('https://example.invalid',async url=>{assert.match(url,/posts/);return {ok:true,json:async()=>seed}});assert.deepEqual(unwrap(await api.list('技术')),seed);const broken=createRestApi('',async()=>({ok:false,status:500}));assert.equal((await broken.list()).code,500)});

test('mock detail, update and delete match contract',async()=>{
 const api=createMockApi(seed,{delay:0});assert.equal(unwrap(await api.get('1')).title,'a');
 const updated=unwrap(await api.update('1',{title:'edited',content:'body',category:'生活'}));assert.equal(updated.id,'1');assert.equal(updated.title,'edited');
 assert.deepEqual(unwrap(await api.remove('1')),{id:'1'});assert.equal((await api.get('1')).code,404);
});
test('REST accepts standard envelopes and preserves metadata',async()=>{
 const calls=[];const row={...seed[0],publishedAt:'2026-01-01',likes:2};
 const api=createRestApi('https://example.invalid',async(url,options)=>{
  calls.push({url,options});
  if(options?.method==='DELETE')return {ok:true,status:204};
  return {ok:true,json:async()=>({code:0,message:'ok',data:options?.body?JSON.parse(options.body):row})};
 });
 const changed=unwrap(await api.update('1',{title:'edited',content:'body',category:'技术'}));
 assert.equal(changed.publishedAt,row.publishedAt);assert.equal(changed.likes,2);assert.equal(calls[1].options.method,'PUT');
 assert.deepEqual(unwrap(await api.remove('1')),{id:'1'});
});
