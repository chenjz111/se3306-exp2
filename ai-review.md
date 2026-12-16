# 五检查点 AI 代码审查（实际参考源码）
审查对象：本仓库 ChatGPT 辅助参考版本。下列原文来自当前 src/，不是假造的历史失败版本；建议 diff 尚未由学生实施或验证的均标明。课程基础任务要求本人手写。本记录是辅助审查示范，不代替本人审查。

| 检查点 | 实际原文及判断 | 建议改动 / 验证方式 |
|---|---|---|
| 1 组件职责 | BlogView 同时管理筛选、编辑与详情。未超过 200 行（源码被压成少量长行，不能用行数替代职责判断），阅读性可改进。 | 将 PostForm / PostList / PostDetail 分文件，保持 props 契约。复跑 CRUD、筛选和详情；尚未实际拆分。 |
| 2 Hook 顺序 | BlogView 在函数顶层调用 useState；`editing&&<PostForm .../>` 是条件渲染子组件而非条件调用 Hook。未发现该规则违规。 | 保留调用顺序；错误示例 `if(editing) useState(...)` 仅为示例，不是本仓库原文。反复打开/关闭表单，确认无 hook order 报错。 |
| 3 Effect 与闭包 | Training 的实际旧值演示 `setTimeout(()=>setLog('闭包快照：'+count),1000)` 捕获当前渲染快照；同文件函数式更新 `setTimeout(()=>setCount(c=>c+1),1000)` 是已有对照。Timer 有 clearInterval；窗口 Hook 有 removeEventListener。 | 若任务要求累加最新值，使用函数式更新而不是捕获 count；旧值演示应保留作对比。本人连续点击、卸载计时器并截图。原浏览器验收仅确认基础 state，不声称对这两个闭包路径已测。 |
| 4 最小状态 | `const detail=posts.find(p=>p.id===id)`、`count={posts.length}`、`posts.filter(...)` 已由 posts 派生，未重复存储。 | 不增设 detail / count state；检查增删后数量和详情同步。原 CRUD 验收已通过，但分类计数尚未实现。 |
| 5 AI 声明及留痕 | 根目录已有 AI 使用声明.md，原 ai-reviews.md 只概括辅助过程，缺具体证据。 | 增补本审查及实际测试链接，保留未完成的本人修改/验证项。 |

## 可供本人实施的具体 diff
```diff
# Zustand: 明确只持久化文章（建议，当前源码尚未应用）
- {name:'se3306-exp2-blog'}
+ {name:'se3306-exp2-blog', partialize: state => ({ posts: state.posts })}

# 旧闭包错误示例 → 最新状态累加（概念对照，非实际历史提交）
- setTimeout(() => setCount(count + 1), 1000)
+ setTimeout(() => setCount(c => c + 1), 1000)
```
官方对照：React Rules of Hooks /learn/state-as-a-snapshot /learn/choosing-the-state-structure /learn/removing-effect-dependencies。原工程 [浏览器证据](https://github.com/chenjz111/se3306-exp1/actions/runs/49833374398) 验证井字棋、状态、过滤、Hook/Zustand CRUD 和持久化、Query 点赞。尚未验证模拟 addPost 乐观回滚、Babel、DevTools 绿框；不把建议描述成实测。
