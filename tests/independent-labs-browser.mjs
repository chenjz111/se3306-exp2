import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true});
try{
 const p=await browser.newPage();p.setDefaultTimeout(10000);
 await p.goto('http://127.0.0.1:3411');await p.getByRole('heading',{name:'井字棋 · 状态提升'}).waitFor();
 for(let n of [0,3,1,4,2]) await p.locator('section button').nth(n).click();
 await p.getByText('获胜：X',{exact:true}).waitFor();await p.getByRole('button',{name:'回到 2',exact:true}).click();await p.getByText('下一位：X',{exact:true}).waitFor();
 await p.getByRole('button',{name:'基础训练',exact:true}).click();
 await p.getByRole('button',{name:'产品表格',exact:true}).click();
 await p.goto('http://127.0.0.1:3412');await p.getByRole('heading',{name:/学习博客/}).waitFor();
 await p.getByRole('button',{name:'Zustand 博客',exact:true}).click();
 await p.getByRole('button',{name:'写文章',exact:true}).click();await p.getByLabel('标题',{exact:true}).fill('独立项目测试');await p.getByLabel('正文',{exact:true}).fill('合成内容');await p.getByRole('button',{name:'保存',exact:true}).click();await p.getByRole('heading',{name:'独立项目测试'}).waitFor();
 await p.reload();await p.getByRole('button',{name:'Zustand 博客',exact:true}).click();await p.getByRole('heading',{name:'独立项目测试'}).waitFor();
 await p.getByRole('button',{name:'Query',exact:true}).click();await p.getByRole('heading',{name:'TanStack Query · API 适配层'}).waitFor();await p.locator('section article').first().waitFor();assert.ok(await p.locator('section article').count()>0);
 console.log('PASS split tic wins/time travel/training/navigation and split blog persistence/API read');
}finally{await browser.close()}
