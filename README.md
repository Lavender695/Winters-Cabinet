# Winter's Cabinet

Winter Li 的个人网站与数字书房，使用 Vite、React 和 TypeScript 构建。首页是一张可探索的书桌；Projects、Digital Garden、About、Life 和 Contact 收纳作品、笔记与生活记录。

![Winter's Cabinet 首页桌面预览](previews/home-desktop.png)

## 当前内容

- **Projects**：寻星、Blogsite 和 Bilibili 编辑器工作三份卷宗。寻星提供线上演示，源码仓库目前私有；Blogsite 提供博客与公开源码链接。
- **Digital Garden**：通往现有 Blogsite 的入口。
- **Life**：按日期聚合的照片与画作收藏墙；点击可查看大图。位置和文字由 `art/collection/notes.txt` 维护。
- **About**：个人介绍与照片。
- **Contact**：GitHub 和稀土掘金两个公开入口。
- 页面与项目可通过 `Ctrl/Cmd + K` 快速查找；支持手机布局和减弱动效设置。

## 本地运行

```bash
npm ci
npm run dev
```

打开 `http://localhost:5173/`。

## 构建与部署

```bash
npm run build
npm run check:dist
```

构建结果位于 `dist/`。资源使用相对路径，可以部署在域名根目录或子路径。仓库目前没有自动部署流程；推送代码本身不会发布网站。

正式部署时，在构建前设置 `VITE_SITE_URL` 为站点的完整地址，以生成可供分享的 Open Graph 图片链接。例如使用 GitHub Pages 子路径时：

```bash
# macOS / Linux
VITE_SITE_URL=https://Lavender695.github.io/personal-website npm run build
```

```powershell
# PowerShell
$env:VITE_SITE_URL = 'https://Lavender695.github.io/personal-website'
npm run build
```

`npm run check:dist` 会通过本地静态服务检查构建产物的资源路径。

## 内容与素材维护

- `npm run collection`：将 `art/collection/` 中的原图生成 400w、800w、1200w WebP，并重写 `src/content/collection.ts`。生成图会去除 EXIF（含 GPS）；原图不进 Git。命名规则见 [收藏图片说明](art/collection/README.md)。
- `npm run images`：从 `src/assets/` 的源图生成响应式 WebP，并根据 `previews/home-desktop.png` 生成 `public/og.jpg`。需要 Python 和 Pillow。
- `npm run fonts`：重新获取 Latin 字体子集并生成 `src/fonts.css`，需要网络连接。

## 其他预览

- [首页 · 手机](previews/home-mobile.png)
- [项目卷宗 · 桌面](previews/projects-desktop.png) / [项目卷宗 · 手机](previews/projects-mobile.png)
- [关于页 · 桌面](previews/about-with-photo.png)

视觉、素材与后续计划分别见 [DESIGN.md](DESIGN.md)、[ASSETS.md](ASSETS.md)、[ROADMAP.md](ROADMAP.md)；实现边界与工程记录见 [ARCHITECTURE.md](ARCHITECTURE.md)、[ENGINEERING-LOG.md](ENGINEERING-LOG.md)。
