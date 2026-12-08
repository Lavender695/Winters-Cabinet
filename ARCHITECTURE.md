# Architecture

## Product map

首页为书房入口，连向 Projects、Digital Garden、Laboratory、About、Life、Ask Winter 和 Contact。网站历史尚未实现，列入后续阶段。阶段 2 聚焦首页与 Projects 的代表性内页，其余入口显示当前状态或指向真实外部内容。

## Implementation boundaries

- 当前原型采用 Vite、React 与 TypeScript；页面切换使用 URL hash，免去静态托管的路径回退配置。
- 页面内容与视图暂集中在 `src/App.tsx`，这是阶段 2 的实现边界。扩展内容系统前应拆分路由、页面组件及结构化数据。
- 艺术素材以 WebP 保存在 `public/assets`，页面通过语义化按钮包裹独立图片；目前通过 CSS 指定布局尺寸，后续需补齐响应式图片与更细的加载策略。
- 为 Project、Garden 预留结构化内容模型；外部 Blogsite 暂以真实链接联动。未来同步须确定发布格式、更新机制与权属后实施。
- Ask Winter 目前只有不发送、不保存输入的前端演示；未来后端接口尚未开发。不对外宣称真实 RAG 或 Function Calling。
- 所有用户输入及未来模型请求经过服务端校验与限流；密钥不得进入客户端。

## Verified external projects

| Project | Verified implementation | Link strategy |
| --- | --- | --- |
| Blogsite | VitePress Markdown 站、自动侧栏、本地搜索、前端学习内容 | 指向[线上博客](https://lavender695.github.io/Blogsite/)与[源码](https://github.com/Lavender695/Blogsite) |
| Online Note Platform | Next.js、Plate 富文本编辑器、Supabase 笔记、Yjs + IndexedDB 本地持久化、三模式 AI API | 项目卷宗指向[演示](https://online-note-platform.vercel.app/)与[源码](https://github.com/Lavender695/Online-Note-Platform) |

Online Note Platform 的 `EditorKit` 中 Collaboration 仅有注释，因此多人实时协作不列为已验证功能。

## Quality gates

构建通过；桌面与手机宽度可操作；键盘可达；减弱动效有效；浏览器截图检查首页和代表性内页；关键链接真实可达。未完成的功能在界面和路线图中一致标记。
