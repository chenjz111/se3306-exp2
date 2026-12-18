# 实验二 · 五检查点代码审查
来源：部署基线 dd340332135f4d97d4afbc9e3d8699f7721bdb55 与本次隔离练习。下文“保留”表示原代码通过规则检查，不把不存在的问题写成已修 bug；演示反例明示为反例。

| 检查点 | 代码原文与规则 | 决策及实际运行证据 |
| --- | --- | --- |
| 1 组件职责 | 原 `Training` 把六组练习写在一个压缩函数行；虽未超 200 物理行，仍难按职责阅读。博客原 `BlogView` 组装 Header、表单、列表、详情，行数不等同复杂度。 | 展开 Training，移出静态 ES6 数据与显示声明，保留已有 `KeyDemo`、`Timer` 与 `useWindowSize` 边界。见补丁与 03–15；未把已部署博客拆文件。 |
| 2 Hook 顺序 | 原 `const [editing,setEditing]=useState(null)` 在 BlogView 顶层；`editing&&<PostForm .../>` 只控制子组件，符合 [React Rules of Hooks](https://react.dev/reference/rules/rules-of-hooks)。 | 保留顶层调用。重写时新增的 `useRef`、`useEffect` 仍固定顺序。打开表单、保存、编辑和切换状态均实测，无 Hook 顺序报错。 |
| 3 Effect 与闭包 | 原 `setTimeout(()=>setLog('闭包快照：'+count),1000)` 读的是事件发生时的 count，不能用于累计最新值。原 `clearInterval` 与窗口监听清理正确。 | 故意比较 `setClosure(closure+1)` 与 `setClosure(c=>c+1)` 的三个批量更新；前者 0→1，后者 1→4。卸载实际打印 `interval cleaned` 和 `resize listener cleaned`。 |
| 4 状态最小化 | 原 `posts.find(p=>p.id===id)` 与 `posts.length` 已正确派生；React 建议不要把可算出的值重复写 state。 | 保留派生，不增加 count/detail state。实际增删、刷新、阅读及更新通过；产品表格用 q/stock 派生筛选结果。 |
| 5 AI 声明和证据 | 原仓库 `ai-review.md` 有建议和历史测试，但说明闭包、Babel 和绿框未实测。 | 增补真实 Babel 编译、console 输出、两博客、Query 三态与回滚截图；未获得的 React DevTools 扩展绿框仍明确未录制。 |

关键差异：
```diff
- 将 ES6 表达式与样例藏在长 JSX 行中
+ 将 esCode、es 提到模块顶层，页面逐条展示代码与运行结果
- 旧闭包示例仅观察一个延时输出
+ 同一起点比较 3 个批量状态替换与 3 个函数式更新
  const detail = posts.find(p => p.id === id)  // 继续派生，不复制进 state
  editing && <PostForm .../>                    // 继续条件渲染子组件
- Babel / Hook 示例仅保留说明
+ 加入真实编译 JSON、浏览器日志、原始断言和截图
```

[AI 使用声明](AI%20使用声明.md)
