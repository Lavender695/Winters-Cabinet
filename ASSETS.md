# Asset register and art direction

## Shared image brief

独立艺术物件，以法式洛可可与复古植物插画为语汇。冷调象牙白、雾蓝、银蓝为基底，局部香槟金和旧玫瑰色。柔和左上方光源，真实纸纤维、金属氧化与布料织纹，细节等级和俯视角统一。避免现代通用图标、现成网站截图、可读文字与水印。

## Stage 2 priority

| Asset | Purpose | Treatment |
| --- | --- | --- |
| 书桌或纸张底纹 | 页面空间与材质基底 | 可平铺或可裁切，不嵌入导航文字 |
| Winter 专属信封与火漆 | 首页主交互，进入 About | 独立透明背景；文字由 HTML 叠加 |
| 项目卷宗与标签 | 进入 Projects 及项目详情 | 独立图层，可开合/抽出 |
| 植物标本、邮票、丝带 | 场景点缀和次级入口 | 不覆盖主要阅读内容 |
| 项目内页纸张/铜版装饰 | 卷宗阅读场景 | 装饰与正文分离，保证对比度 |

## Provenance rules

- 用户已要求使用官方生图功能制作关键艺术素材。最终用于网页的生图文件须复制进本仓库，保留原始提示词、用途、生成方式及文件路径。
- 外部参考仅用于研究，不复制 Trianon 的图像或代码。外部字体、图片及纹理如被采用，补记作者、来源、许可和访问日期。
- 新增素材时在下表记录；未生成的条目不可标为完成。

| File | Origin | Prompt / source | Status |
| --- | --- | --- | --- |
| `src/assets/desk.webp` | 官方内置 imagegen | Prompt A | 已生成、转 WebP |
| `src/assets/envelope.webp` | 官方内置 imagegen | Prompt B | 已生成、转 WebP，保留透明通道 |
| `src/assets/dossier.webp` | 官方内置 imagegen | Prompt C | 已生成、转 WebP，保留透明通道 |
| `src/assets/hellebore.webp` | 官方内置 imagegen | Prompt D | 已生成、转 WebP，保留透明通道 |
| `src/assets/notebook.webp` | 官方内置 imagegen | Prompt E | 已生成、转 WebP，保留透明通道 |
| `src/assets/art-nouveau-hellebore.webp` | 官方内置 imagegen | Prompt F | 已生成、转 WebP，保留透明通道 |
| `src/assets/stamp-paper.svg` | 本项目原创 SVG | 模切邮票边、玫瑰色外线、旧金色内线 | 已完成 |
| `src/assets/home-stamp-paper.svg` | 本项目原创 SVG | 首页三张邮票：细齿孔、纸纤维、低饱和蓝灰油墨线；替代首页原有亮色边框 | 已完成 |
| `src/assets/ticket-paper.svg` | 本项目原创 SVG | 首页收藏票签：柔和纸色、侧边冲孔、细纸纹与克制的蓝灰印线 | 已更新 |
| `public/favicon.svg` | 本项目原创 SVG | 纸片 + 衬线 W + 旧金/旧玫瑰双线 | 已完成 |
| `public/og.jpg` | `previews/home-desktop.png` 裁切 | 1200×630，由脚本生成 | 已完成 |
| `src/assets/about-winter.webp` | 用户提供的个人照片，经内置 imagegen 编辑 | 保留本人样貌与上海夜景，轻度改善曝光、噪点和色彩，清理左下角入镜人物；用于 About 页 | 已完成，另有 400/800px 响应式 WebP |

About 肖像于 2026-12-09 用内置 imagegen 编辑用户在本次对话中提供的照片。生成的 PNG 位于 `C:/Users/lavender/.codex/generated_images/01a25b2f-73d7-7a12-9860-1caf4aff550c/exec-d98790c5-765e-4904-9737-4eb08b14a37f.png`，网站使用项目内的 WebP 副本。原提示词如下：

> Edit this exact personal photograph for the About page of a warm, vintage-paper styled personal website. Preserve the woman's real facial identity, facial features, natural skin texture, hairstyle, expression, white shirt, peace-sign hand, pose, and recognizable Shanghai Bund skyline/Oriental Pearl Tower. Make a restrained, realistic photographic retouch: reduce night noise and haze; improve facial exposure gently; recover highlight detail; balance purple/blue neon and warm skin tones; add subtle clarity without plastic smoothing. Remove the partial unrelated person intruding at the lower left edge, replacing that area naturally with continuation of dark river/background. Crop/recompose to a tasteful vertical portrait suitable for a 4:5 or 3:4 photographic print, eliminating excess blank sky while retaining the tower and city context. Do not invent or reshape facial features, hands, clothing, buildings, or add text, graphic frames, filters, stickers, or watermarks. It must still look like the same candid photo.

素材已从 `public/assets` 移入 `src/assets`，改为构建期导入（`src/assets/images.ts`），这样 `vite.config.ts` 的相对 `base` 能正确改写资源地址，站点可部署在任意子路径下。

### Generated derivatives

响应式变体由 `scripts/make-responsive-images.py`（Pillow，quality 80，method 6）生成，随源图一起放入 `src/assets`：

| Source | Derivatives | Why |
| --- | --- | --- |
| `dossier.webp` (1219×1290) | `dossier-400`, `dossier-800` | 首页物件约 311–375 CSS px 宽 |
| `notebook.webp` (1230×1278) | `notebook-400`, `notebook-800` | 同上 |
| `envelope.webp` (1536×1024) | `envelope-400`, `envelope-800` | 同上 |
| `hellebore.webp` (1024×1536) | `hellebore-400` | 最大显示约 180 CSS px，400w 已覆盖 2x |
| `desk.webp` (1672×941) | `desk-900` | ≤700px 视口用 900w 底图（42 KB 取代 218 KB） |
| `art-nouveau-hellebore.webp` (1024×1536) | `…-400`, `…-620` | 桌面装饰 310×465，手机 175×260 |

变体只在浏览器按 `srcset`/`sizes` 或媒体查询选中时才下载；原图仍作为最大候选保留给高像素比屏幕。

### Self-hosted fonts

字体不再从 `fonts.googleapis.com` 加载。`scripts/fetch-fonts.mjs` 取回 latin 子集的 woff2 并生成 `src/fonts.css`，中文由系统衬线栈承担（`Songti SC` / `Noto Serif CJK SC` / `Source Han Serif SC` / `SimSun`），因此不含 CJK Web 字体：

| File | Family | Declared weight / style | Size | Notes |
| --- | --- | --- | --- | --- |
| `src/assets/fonts/birthstone-400.woff2` | Birthstone | 400 normal | 33 KB | 静态单字重 |
| `src/assets/fonts/cormorant-garamond-400-600.woff2` | Cormorant Garamond | 400–600 normal | 37 KB | 变量字体，一个文件覆盖三个字重 |
| `src/assets/fonts/cormorant-garamond-400i.woff2` | Cormorant Garamond | 400 italic | 23 KB | 静态 |
| `src/assets/fonts/libre-baskerville-400-700.woff2` | Libre Baskerville | 400–700 normal | 33 KB | 变量字体，一个文件覆盖 400 与 700 |
| `src/assets/fonts/libre-baskerville-400i.woff2` | Libre Baskerville | 400 italic | 21 KB | 静态 |
| `src/assets/fonts/dm-mono-400.woff2` | DM Mono | 400 normal | 14 KB | 静态 |
| `src/assets/fonts/dm-mono-500.woff2` | DM Mono | 500 normal | 15 KB | 静态 |

合计 7 个文件、176 KB。Google 对 Cormorant Garamond 与 Libre Baskerville 的常规体返回的是**变量字体**（WOFF2 表目录里含 `fvar`/`gvar`/`avar`/`HVAR`），同一 URL 覆盖多个字重；脚本按 URL 归并后只存一份，并在 `@font-face` 里声明字重范围（`font-weight: 400 600`），而不是为每个字重各存一份相同的字节。

这些字族均为 SIL Open Font License 1.1，可自托管与再分发；授权文本见各字族的 Google Fonts 仓库。`Ma Shan Zheng` 已移除：它原本只作为 cursive 栈的中文兜底，而站点里使用该栈的文本全部是英文，从未真正触发过中文回退。

图像均于 2026-12-08 生成。原始 PNG 位于 Codex 的 `generated_images/01a25559-2ca0-76e2-86ad-2bd09e65d9bb`，网站使用项目内的 WebP 副本。参考项目 [Trianon](https://github.com/qimingjiu/Trianon) 仅作美术与交互研究，未复制其素材。字体原取自 Google Fonts，现以 OFL 子集自托管于 `src/assets/fonts`，运行时不再请求外网；[Birthstone 源码与 OFL 许可](https://github.com/googlefonts/birthstone) 可公开查阅。新增素材或字重的复现步骤见本节脚本，脚本本身即来源记录。

### Final image prompts

**A · Desk.** Top-down photograph-like view of an exquisite pale French Rococo writing desk surface only; cool mist blue distressed painted wood, antique parchment patina, silver-blue damask shadows, engraved flourishes near corners, upper-left winter window light, generous empty center. No objects, text, logo, or interface.

**B · Envelope.** Isolated transparent top-down antique French envelope and folded stationery bundle; ivory cotton paper, powder-blue silk ribbon, round silver-blue wax seal embossed with `W`, fine engraving, soft upper-left light and contact shadow. No backdrop, readable text, or interface.

**C · Dossier.** Isolated transparent antique French archival folder; powder-blue cloth, ivory sheets, embossed Rococo border, blank linen label, champagne-gold clasp and botanical engraving, upper-left winter light. No backdrop, text, or interface.

**D · Botanical specimen.** Isolated transparent nineteenth-century hand-tinted copperplate specimen of winter hellebore and pale-blue forget-me-nots tied with faded silver-blue thread; cool ivory, dusty blue, muted sage, upper-left light. No page, label, text, or interface.

**E · Notebook.** Isolated transparent top-down closed antique French botanical notebook; faded deep winter-blue cloth, ivory raised spine, silver floral tooling, pale-blue silk bookmark and cream page edges, upper-left winter light. No text, backdrop, or interface.

**F · Art Nouveau hellebore.** Original transparent vertical website-margin ornament with winter hellebores, pale-blue forget-me-nots, one dusty-rose camellia, sage leaves, champagne-gold tendrils and a small empty oval medallion. Asymmetrical flowing S-curve, fine hand-tinted lithographic texture, upper-left winter light; no person, text, frame rectangle or website layout. Inspired by Art Nouveau's botanical linework, without copying an existing artwork.

The floral ornament was generated with the built-in imagegen tool on 2026-12-08. Its source PNG remains in the same Codex `generated_images` directory as the earlier assets; the website uses the project-local WebP. The [Mucha Foundation](https://www.muchafoundation.org/en/exhibitions/current-future-exhibitions/exhibition/alphonse-mucha-pioneer-of-modern-graphic-design-seoul) was used as a style reference only; no artwork from the foundation was downloaded or reused.
