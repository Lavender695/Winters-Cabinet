# Roadmap

## Phase 1 — research and specification

- [x] 核对用户任务简报与两个现有项目的公开仓库。
- [x] 建立初版视觉、架构、素材和路线文档。
- [x] 完成 Trianon 的 README、ASSETS.md、源码、实际页面与交互研究，并把结论回填到设计文档。
- [x] 锁定阶段 2 页面构图和资产清单。

## Phase 2 — high fidelity prototype

- [x] 用官方生图功能制作并保存关键独立艺术素材，记录提示词与来源。
- [x] 完成可实际打开的首页书房与 Projects 代表性卷宗内页。
- [x] 实现清晰导航、真实项目链接、键盘访问及手机布局。

## Phase 3 — visual review

- [x] 用真实浏览器截取桌面与手机画面，检查材质、空间、排版、色彩和交互状态。
- [x] 根据截图迭代桌面背景衔接与正文大小，交付可体验原型与截图。
- [x] 根据实际宽屏截图修正首页遮挡：桌面一屏构图、可见的独立入口，以及长页阅读进度和克制的光标动效。
- [x] 放大首页物件与正文、改造邮票齿边和票签，加入原创冬季花藤及玫瑰/鼠尾草/旧金点色，并对桌面与手机重新截图验收。
- [x] 收窄顶部双栏、上移首页视觉重心，并引入 Birthstone 英文手写字体；完成桌面与手机排版检查。

## Phase 4 — content expansion

- [ ] 扩展 Garden、Laboratory、About、Life、Ask Winter、Contact、网站历史。
- [x] Life 页改为按天聚合的收藏墙：主图 + 同日小图，沿中轴左右交替，位置与正文来自 `notes.txt`，内容待作者本人填入。
- [ ] Garden 接入 Blogsite 的公开内容或明确外链；全文搜索、知识图谱、双向链接、历史版本逐项实施与验证。
- [ ] Laboratory 的实验逐项实现；仅为实际可运行项目提供 Play / Learn / Source。
- [ ] Ask Winter 在安全服务端与真实数据准备好后接入模型、RAG 和工具调用。

## Phase 5 — engineering review

- [x] 检查生产构建、桌面与手机布局、基本键盘导航和减弱动效样式。
- [x] 图片与字体加载：响应式 WebP 变体 + `srcset`/`sizes`、latin 子集字体自托管、底图按视口分档；`npm run check:dist` 逐个请求构建产物确认可达。
- [x] 分享与索引基础：favicon、Open Graph/Twitter 卡片、每页 title 与 description、相对 `base` 支持子路径部署。
- [ ] 完成系统性性能与无障碍验收（Lighthouse、真实设备、对比度与焦点）。
- [ ] 核查内容真实性、链接、素材授权与外部依赖。

## Known gaps

目前没有真实肖像、私人摄影/收藏资料或模型 API 配置。Bilibili 企业案例只能用用户提供的公开描述；不得补造数字、成果或内部信息。Online Note Platform 的本地 Yjs 持久化不能作为多人实时协作的完成证据。

工程侧待处理（本轮未做，避免改动已验收画面）：

- 首页与档案页的 8–9px 微标签对比度低于 WCAG AA（最差 2.48:1），字号小于 11px，可读性依赖放大。
- 首页三个物件与两张票签已用 hover / `:focus-visible` 背光作为焦点反馈；其余元素（导航、快捷导航、弹窗按钮）仍只有浏览器默认样式。导航使用 `<button>` 而非 `<a href>`；无 skip link。
- 邮件弹窗与快捷导航只有 `aria-modal`，没有焦点捕获、焦点还原与背景滚动锁定。
- 滚动条被完全隐藏，长页只能靠顶部进度线判断位置。
- 卷宗的选中项存在组件状态而非 URL，无法直接分享某一篇卷宗。
- `src/App.tsx` 仍是单文件视图与内容混合，CSS 仍是四层覆盖链（17 处 `!important`），计划在阶段 4 之前拆分。
