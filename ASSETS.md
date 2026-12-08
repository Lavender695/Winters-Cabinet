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
| `public/assets/desk.webp` | 官方内置 imagegen | Prompt A | 已生成、转 WebP |
| `public/assets/envelope.webp` | 官方内置 imagegen | Prompt B | 已生成、转 WebP，保留透明通道 |
| `public/assets/dossier.webp` | 官方内置 imagegen | Prompt C | 已生成、转 WebP，保留透明通道 |
| `public/assets/hellebore.webp` | 官方内置 imagegen | Prompt D | 已生成、转 WebP，保留透明通道 |
| `public/assets/notebook.webp` | 官方内置 imagegen | Prompt E | 已生成、转 WebP，保留透明通道 |
| `public/assets/art-nouveau-hellebore.webp` | 官方内置 imagegen | Prompt F | 已生成、转 WebP，保留透明通道 |
| `public/assets/stamp-paper.svg` | 本项目原创 SVG | 模切邮票边、玫瑰色外线、旧金色内线 | 已完成 |
| `public/assets/ticket-paper.svg` | 本项目原创 SVG | 票签齿边、鼠尾草绿外线、旧金色内线 | 已完成 |

图像均于 2026-12-08 生成。原始 PNG 位于 Codex 的 `generated_images/01a25559-2ca0-76e2-86ad-2bd09e65d9bb`，网站使用项目内的 WebP 副本。参考项目 [Trianon](https://github.com/qimingjiu/Trianon) 仅作美术与交互研究，未复制其素材。页面字体来自 Google Fonts 的 Birthstone、Cormorant Garamond、Libre Baskerville、DM Mono 和 Ma Shan Zheng；[Birthstone 源码与 OFL 许可](https://github.com/googlefonts/birthstone) 可公开查阅。上线前应按目标部署环境复核字体加载策略。

### Final image prompts

**A · Desk.** Top-down photograph-like view of an exquisite pale French Rococo writing desk surface only; cool mist blue distressed painted wood, antique parchment patina, silver-blue damask shadows, engraved flourishes near corners, upper-left winter window light, generous empty center. No objects, text, logo, or interface.

**B · Envelope.** Isolated transparent top-down antique French envelope and folded stationery bundle; ivory cotton paper, powder-blue silk ribbon, round silver-blue wax seal embossed with `W`, fine engraving, soft upper-left light and contact shadow. No backdrop, readable text, or interface.

**C · Dossier.** Isolated transparent antique French archival folder; powder-blue cloth, ivory sheets, embossed Rococo border, blank linen label, champagne-gold clasp and botanical engraving, upper-left winter light. No backdrop, text, or interface.

**D · Botanical specimen.** Isolated transparent nineteenth-century hand-tinted copperplate specimen of winter hellebore and pale-blue forget-me-nots tied with faded silver-blue thread; cool ivory, dusty blue, muted sage, upper-left light. No page, label, text, or interface.

**E · Notebook.** Isolated transparent top-down closed antique French botanical notebook; faded deep winter-blue cloth, ivory raised spine, silver floral tooling, pale-blue silk bookmark and cream page edges, upper-left winter light. No text, backdrop, or interface.

**F · Art Nouveau hellebore.** Original transparent vertical website-margin ornament with winter hellebores, pale-blue forget-me-nots, one dusty-rose camellia, sage leaves, champagne-gold tendrils and a small empty oval medallion. Asymmetrical flowing S-curve, fine hand-tinted lithographic texture, upper-left winter light; no person, text, frame rectangle or website layout. Inspired by Art Nouveau's botanical linework, without copying an existing artwork.

The floral ornament was generated with the built-in imagegen tool on 2026-12-08. Its source PNG remains in the same Codex `generated_images` directory as the earlier assets; the website uses the project-local WebP. The [Mucha Foundation](https://www.muchafoundation.org/en/exhibitions/current-future-exhibitions/exhibition/alphonse-mucha-pioneer-of-modern-graphic-design-seoul) was used as a style reference only; no artwork from the foundation was downloaded or reused.
