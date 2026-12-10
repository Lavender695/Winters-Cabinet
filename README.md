# Winter's Cabinet

Winter Li 的私人数字书房原型。首页以独立生成的古典文具素材构成可探索场景；Projects 以卷宗方式展示经过公开源码核对的项目。其他入口提供真实外链或明确标注的未完成状态。

## 本地运行

```bash
npm install
npm run dev
```

浏览器打开 `http://localhost:5173/`。运行 `npm run build` 检查生产构建，`npm run check:dist` 会在本地起一个静态服务并逐个请求构建产物，确认资源路径与文件都在。

## 部署

构建产物使用相对路径，可放在任意子路径下。上线前设置站点绝对地址，否则社交卡片只有相对 URL：

```bash
VITE_SITE_URL=https://<user>.github.io/<repo> npm run build
```

## 维护脚本

- `npm run images` — 从 `src/assets` 的源图生成响应式 WebP 变体与 `public/og.jpg`（需要 Python + Pillow）。
- `npm run fonts` — 重新抓取 latin 子集字体并重写 `src/fonts.css`。
- `npm run collection` — 把 `art/collection/` 里的原图转成网页用图（600w / 1200w、剥掉 EXIF 与 GPS）并重写 `src/content/collection.ts`。命名规则见 `art/collection/README.md`。

## 当前可体验

- 书房物件导航、拆信弹窗、Projects 三份卷宗（寻星、Blogsite、Bilibili 编辑器工作）
- Life 页的收藏墙：同一天的照片归为一条（一张主图 + 同日小图），沿中轴左右交替、按日期倒序；位置与正文写在 `notes.txt`，点开看大图
- Digital Garden 到 Blogsite 的真实链接
- `Ctrl/Cmd + K` 快捷导航与搜索
- 手机布局和 `prefers-reduced-motion` 支持
- 桌面首页一屏构图、隐藏滚动条；长页与手机有阅读进度提示
- 鼠标移动时的轻量星屑效果（触屏与减弱动效时关闭）
- 独立邮票与票签轮廓、原创新艺术冬季花藤装饰
- About 页的个人照片与介绍，Contact 页的公开联系入口

视觉决定、来源与后续工作见 [DESIGN.md](DESIGN.md)、[ASSETS.md](ASSETS.md)、[ROADMAP.md](ROADMAP.md)。工程侧的问题诊断、量化收益、取舍与验证方式见 [ENGINEERING-LOG.md](ENGINEERING-LOG.md)。

## 截图

- [首页 · 桌面](previews/home-desktop.png) / [首页 · 手机](previews/home-mobile.png)
- [项目卷宗 · 桌面](previews/projects-desktop.png) / [项目卷宗 · 手机](previews/projects-mobile.png)
- [关于页 · 桌面](previews/about-with-photo.png)
