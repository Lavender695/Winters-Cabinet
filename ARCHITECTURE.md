# Architecture

## Product map

首页为书房入口，连向 Projects、Digital Garden、Laboratory、About、Life、Ask Winter 和 Contact。网站历史尚未实现，列入后续阶段。阶段 2 聚焦首页与 Projects 的代表性内页，其余入口显示当前状态或指向真实外部内容。

## Implementation boundaries

- 当前原型采用 Vite、React 与 TypeScript；页面切换使用 URL hash，免去静态托管的路径回退配置。
- `vite.config.ts` 使用相对 `base: './'`，且所有素材经 `src/assets/images.ts` 导入、CSS 使用相对 `url()`，因此构建产物可部署在根域名或任意子路径（如 `https://<user>.github.io/<repo>/`）下而不 404。
- 页面内容与视图暂集中在 `src/App.tsx`，这是阶段 2 的实现边界。扩展内容系统前应拆分路由、页面组件及结构化数据。
- 艺术素材以 WebP 保存在 `src/assets`，页面通过语义化按钮包裹独立图片；响应式变体与 OG 图由 `scripts/make-responsive-images.py` 生成，`srcset`/`sizes` 控制实际下载量，桌面与手机的底图通过 `--desk-img` 变量分档。
- 字体以 latin 子集自托管于 `src/assets/fonts`，`@font-face` 由 `scripts/fetch-fonts.mjs` 生成到 `src/fonts.css`；运行时不再请求 `fonts.googleapis.com`。中文使用系统衬线栈，项目不附带 CJK Web 字体。
- 每页标题与描述由 `src/App.tsx` 中的 `PAGE_META` 在切换时写入 `document.title` 与 meta description；Open Graph 的绝对 URL 由构建期 `VITE_SITE_URL` 注入，未设置时保持相对路径。项目没有 SSR 或预渲染，社交与搜索引擎只读取初始 HTML。
- 为 Project、Garden 预留结构化内容模型；外部 Blogsite 暂以真实链接联动。未来同步须确定发布格式、更新机制与权属后实施。
- Life 页的收藏是数据驱动的：`art/collection/` 放原图（不进 git、不进产物），`notes.txt` 按天写位置与正文，`scripts/build-collection.py` 把同一天的照片聚合成一条 feed，输出 400w/800w/1200w WebP 并剥掉全部 EXIF（含 GPS），重写 `src/content/collection.ts`。加照片只改数据源，不改组件。大图用原生 `<dialog>`，焦点捕获、Esc 关闭与焦点还原交给浏览器。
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
