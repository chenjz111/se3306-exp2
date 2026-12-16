// Both transports expose the same {code,message,data} contract.
export const ok=data=>({code:0,message:'ok',data});
export const fail=(code,message)=>({code,message,data:null});
export function unwrap(result){if(!result||result.code!==0)throw Error(result?.message||'Invalid API response');return result.data}
export function createMockApi(initial=[],{delay=500}={}){
 let rows=structuredClone(initial),nextError=false;
 async function run(fn){await new Promise(r=>setTimeout(r,delay));if(nextError){nextError=false;return fail(503,'模拟服务失败')}return fn()}
 return {failNext(){nextError=true},list(category){return run(()=>ok(structuredClone(rows.filter(p=>!category||category==='全部'||p.category===category))))},add(d){return run(()=>{if(!d.title?.trim()||!d.content?.trim())return fail(400,'标题和正文不能为空');const p={...d,id:crypto.randomUUID(),likes:0,publishedAt:new Date().toISOString().slice(0,10)};rows=[p,...rows];return ok(structuredClone(p))})},like(id){return run(()=>{const p=rows.find(x=>x.id===id);if(!p)return fail(404,'文章不存在');p.likes=(p.likes||0)+1;return ok(structuredClone(p))})}};
}
export function createRestApi(base,fetcher=fetch){
 async function request(path,options){try{const r=await fetcher(base+path,options);if(!r.ok)return fail(r.status,'HTTP '+r.status);return ok(await r.json())}catch(e){return fail(503,e.message||'网络错误')}}
 return {list:category=>request('/posts'+(!category||category==='全部'?'':'?category='+encodeURIComponent(category))),add:d=>request('/posts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...d,id:crypto.randomUUID(),likes:0,publishedAt:new Date().toISOString().slice(0,10)})}),like:p=>request('/posts/'+encodeURIComponent(p.id),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({likes:(p.likes||0)+1})})};
}
