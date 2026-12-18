# SE3306 实验二 · React 与 Zustand

Node 22：`npm install`、`npm run dev`，另开终端 `npm run api`，生产构建 `npm run build`。

井字棋、基础练习、产品筛选、Hook/Zustand 博客及 TanStack Query。 [公网演示](https://se3306-cjz-exp2.onrender.com)（原验证分支部署）、[API](https://se3306-cjz-exp2-api.onrender.com/posts)、[交互验收](https://github.com/chenjz111/se3306-exp1/actions/runs/49833374398)。部署配置 VITE_API_URL 指向公网 API。


## 指导书指定独立子工程
- `lab2-tic`: 井字棋、基础训练、产品表格。进入目录执行 `npm ci && npm run dev`。
- `lab2-blog`: Hook 博客、Zustand 博客、Query。进入目录执行 `npm ci && npm run dev`；另一个终端运行 `npm run api`；生产部署可在构建时设置 `VITE_API_URL`。
- 两个工程各自 `npm run build`，分别生成自己的 dist。原根目录统一工作台保留，现有公网部署已同步独立入口。
- 原拆分提交 4e386b1 的两个独立 GitHub Actions 构建 [通过](https://github.com/chenjz111/se3306-exp2/actions/runs/50105159886)。下述报告记录真实调试证据。

## 最终验收与材料

两个独立项目均已构建及部署：[井字棋](https://se3306-cjz-exp2.onrender.com/lab2-tic/) / [博客](https://se3306-cjz-exp2.onrender.com/lab2-blog/)。基础练习、Babel、React Profiler、Hook/Zustand 与 Query 回滚均有实测；官方 React DevTools 插件面板未直接录制。独立练习增强补丁及 25 张截图保存在本地补证包，不等同于当前公网源码新增功能。

[实验报告](实验报告-验收记录.md) · [AI 使用声明](AI%20使用声明.md)
