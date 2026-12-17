// Both transports expose the same {code,message,data} contract.
export const ok=data=>({code:0,message:'ok',data});
export const fail=(code,message)=>({code,message,data:null});
export function unwrap(result){if(!result||result.code!==0)throw Error(result?.message||'Invalid API response');return result.data}
export function createMockApi(initial=[],{delay=500}={}){
 let rows=structuredClone(initial),nextError=false;
 async function run(fn){await new Promise(r=>setTimeout(r,delay));if(nextError){nextError=false;return fail(503,'模拟服务失败')}return fn()}
 return {failNext(){nextError=true},list(category){return run(()=>ok(structuredClone(rows.filter(p=>!category||category==='全部'||p.category===category))))},get(id){return run(()=>{const p=rows.find(x=>x.id===id);return p?ok(structuredClone(p)):fail(404,'文章不存在')})},update(id,d){return run(()=>{const i=rows.findIndex(x=>x.id===id);if(i<0)return fail(404,'文章不存在');if(!d.title?.trim()||!d.content?.trim())return fail(400,'标题和正文不能为空');rows[i]={...rows[i],title:d.title,content:d.content,category:d.category,summary:d.summary||''};return ok(structuredClone(rows[i]))})},remove(id){return run(()=>{if(!rows.some(p=>p.id===id))return fail(404,'文章不存在');rows=rows.filter(p=>p.id!==id);return ok({id})})},add(d){return run(()=>{if(!d.title?.trim()||!d.content?.trim())return fail(400,'标题和正文不能为空');const p={...d,id:crypto.randomUUID(),likes:0,publishedAt:new Date().toISOString().slice(0,10)};rows=[p,...rows];return ok(structuredClone(p))})},like(id){return run(()=>{const p=rows.find(x=>x.id===id);if(!p)return fail(404,'文章不存在');p.likes=(p.likes||0)+1;return ok(structuredClone(p))})}};
}
export function createRestApi(base,fetcher=fetch){
 async function request(path,options){
  try{
   const r=await fetcher(base+path,options);
   if(!r.ok)return fail(r.status,'HTTP '+r.status);
   if(r.status===204)return ok(null);
   const body=await r.json();
   return body&&typeof body.code==='number'&&'message' in body&&'data' in body?body:ok(body);
  }catch(e){return fail(503,e.message||'网络错误')}
 }
 const get=id=>request('/posts/'+encodeURIComponent(id));
 const write=(path,method,data)=>request(path,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 const valid=d=>Boolean(d.title?.trim()&&d.content?.trim());
 return {
  list:category=>request('/posts'+(!category||category==='全部'?'':'?category='+encodeURIComponent(category))),
  get,
  async update(id,d){if(!valid(d))return fail(400,'标题和正文不能为空');const current=await get(id);if(current.code!==0)return current;return write('/posts/'+encodeURIComponent(id),'PUT',{...current.data,title:d.title,content:d.content,category:d.category,summary:d.summary||'',id})},
  async remove(id){const r=await request('/posts/'+encodeURIComponent(id),{method:'DELETE'});return r.code===0?ok({id}):r},
  add:d=>valid(d)?write('/posts','POST',{...d,id:crypto.randomUUID(),likes:0,publishedAt:new Date().toISOString().slice(0,10)}):Promise.resolve(fail(400,'标题和正文不能为空')),
  async like(id){const current=await get(id);if(current.code!==0)return current;return write('/posts/'+encodeURIComponent(id),'PATCH',{likes:(current.data.likes||0)+1})}
 };
}
