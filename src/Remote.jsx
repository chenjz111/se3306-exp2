import React,{useState} from 'react';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {createMockApi,createRestApi,unwrap} from './api/posts';
import seed from './seed.json';
const mock=createMockApi(seed),rest=createRestApi(import.meta.env.VITE_API_URL||'http://localhost:3000');
const categories=['全部','技术','生活','随笔'];
export default function Remote(){
 const [mode,setMode]=useState('rest'),[cat,setCat]=useState('全部'),[title,setTitle]=useState(''),[content,setContent]=useState(''),[category,setCategory]=useState('技术');
 const qc=useQueryClient(),api=mode==='mock'?mock:rest,key=['posts',mode,cat];
 const query=useQuery({queryKey:key,queryFn:async()=>unwrap(await api.list(cat)),retry:false});
 const mutation=useMutation({
  mutationFn:async action=>unwrap(await (action.kind==='add'?api.add(action.draft):api.like(mode==='mock'?action.post.id:action.post))),
  onMutate:async action=>{
   await qc.cancelQueries({queryKey:key});const previous=qc.getQueryData(key);
   qc.setQueryData(key,rows=>{
    if(!rows)return rows;
    if(action.kind==='like')return rows.map(p=>p.id===action.post.id?{...p,likes:(p.likes||0)+1}:p);
    if(cat!=='全部'&&cat!==action.draft.category)return rows;
    return [{...action.draft,id:'optimistic-'+crypto.randomUUID(),likes:0},...rows];
   });return {key,previous};
  },
  onError:(_err,_action,ctx)=>{if(ctx)qc.setQueryData(ctx.key,ctx.previous)},
  onSuccess:(_data,action)=>{if(action.kind==='add'){setTitle('');setContent('')}},
  onSettled:()=>qc.invalidateQueries({queryKey:['posts',mode]})
 });
 function submit(e){e.preventDefault();if(!title.trim()||!content.trim())return;mutation.mutate({kind:'add',draft:{title:title.trim(),content:content.trim(),summary:'',category}})}
 return <section><h2>TanStack Query · API 适配层</h2>
 <p>本地 mock 与 json-server 均通过统一响应信封；远程演示数据会共享，请勿填写私人信息。</p>
 <label>数据来源<select value={mode} disabled={mutation.isPending} onChange={e=>{mutation.reset();setMode(e.target.value)}}><option value="rest">REST / json-server</option><option value="mock">本地 mock</option></select></label>
 <label>筛选分类<select value={cat} disabled={mutation.isPending} onChange={e=>setCat(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
 {mode==='mock'&&<button disabled={mutation.isPending||query.isPending} onClick={()=>mock.failNext()}>模拟下一次写入失败</button>}
 <form onSubmit={submit}><label>标题<input value={title} required onChange={e=>setTitle(e.target.value)}/></label><label>正文<textarea value={content} required onChange={e=>setContent(e.target.value)}/></label><label>发布分类<select value={category} onChange={e=>setCategory(e.target.value)}>{categories.slice(1).map(c=><option key={c}>{c}</option>)}</select></label><button disabled={mutation.isPending||query.isPending}>发布远程文章</button></form>
 {query.isPending?<p>加载中…</p>:query.isError?<p className="error">加载失败：{query.error.message} <button onClick={()=>query.refetch()}>重试</button></p>:query.data.map(p=><article key={p.id}>{p.title} <button disabled={mutation.isPending} onClick={()=>mutation.mutate({kind:'like',post:p})}>赞 {p.likes||0}</button></article>)}
 {mutation.isError&&<p role="alert" className="error">写入失败，已回滚。</p>}
 </section>
}
