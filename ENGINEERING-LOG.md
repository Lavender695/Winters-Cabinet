# 工程日志 · Winter's Cabinet

> 这份文档的用途是**面试可复述**：每个结论都写了「怎么发现的 → 怎么权衡 → 改了什么 → 用什么证据证明」。
> 数字分成三类，请务必区分，否则面试官追问一层就露馅：
>
> - **实测**：构建输出、脚本自检、对比度计算等当场跑出来的结果。
> - **推算**：按 `srcset`/`sizes` 规则和显示尺寸算出的下载量，没有经过真实网络抓包。
> - **判断**：基于常识或代码阅读的结论，未经本机验证（例如「中国大陆访问 Google Fonts 不稳定」）。
>
> 最后一次更新：2026-12-08，对应提交 `48b9ff6`（基线 `61e751b`）。

---

## 0. 怎么讲这个故事

**30 秒版**

> 这是一个用 Vite + React 19 + TypeScript 写的个人作品集，视觉上是可探索的「数字书房」场景，全部美术素材由 AI 生图 + 原创 SVG、手工排版实现。我做的主要不是加功能，而是把它从「能跑的静态稿」推进到「能被真实访客访问」：修掉了子路径部署必然白屏的绝对路径问题、把字体从 Google CDN 改为自托管子集、把首页 1.6 MB 的过采样图片压到约 400 KB，并补上了 favicon、社交卡片和每页元信息。同时我写了一个产物自检脚本，用零浏览器依赖的方式验证所有引用资源都可达。

**2 分钟版**（加三点技术细节）

1. **部署正确性**：Vite 的 `base` 是根绝对路径时，部署到 `user.github.io/repo/` 下所有资源都会 404。我没有止于把 `base` 改成 `'./'` —— 那样只解决构建产物里的引用，运行时 JSX 里的字符串字面量 `/assets/x.webp` 不会被 bundler 改写。真正的修法是把素材变成**构建期导入**（`import`），让 Vite 输出 `new URL("...", import.meta.url)`，CSS 里改用相对 `url()`。这样资源解析跟着模块走，任何子路径都成立。
2. **性能**：原图是按生图分辨率直接上线的（例如 1219 px 宽的卷宗图显示在 311–375 px 的位置，5.8 倍过采样）。我用 Pillow 生成 400w/800w 变体，配 `srcset`/`sizes`/`width`+`height`，并按实际显示尺寸校准 `sizes`（有一条被我一开始写大了，反而会多下载原图）。底图在 ≤700 px 视口切到 900w 版本，单张从 223 kB 降到 42 kB。
3. **验证方式**：这台机器上没有可用的浏览器（Playwright 装不上），所以我写了 `scripts/check-dist.mjs`：进程内起静态服务，解析 `index.html` 引用的脚本/样式/favicon/OG 图、CSS 里所有 `url()`、JS 里所有 `new URL(..., import.meta.url)`，逐个发起请求断言 200。它当场抓出了一个我没想到的坑——CSS 里内联 SVG 的 `filter:url(#noise)` 被我的正则误判成资源路径。

**一句话卖点**：这个项目最能讲的不是「我会 React」，而是**我能给一个视觉要求很高的前端项目建立工程约束，并且在没有浏览器的情况下自己造出验证手段**。

---

## 1. 项目事实（可直接引用）

| 项 | 值 |
| --- | --- |
| 技术栈 | Vite 7 · React 19 · TypeScript 5.9（`strict` + `noUnusedLocals`） |
| 运行时依赖 | 只有 `react` 和 `react-dom`，本轮**没有新增任何依赖** |
| 路由 | 自实现 hash 路由（`#/home`、`#/projects` …），无路由库 |
| 页面 | 8 个入口，其中 3 个是完整内容（书房首页、项目卷宗、卷宗详情），5 个是明确标注的占位/外链页 |
| 美术素材 | 6 张 AI 生成 WebP + 2 个原创 SVG（邮票齿边、票签齿边）+ 1 个 favicon SVG |
| 字体 | 4 个字族、7 个 latin 子集 woff2（其中 2 个是变量字体），自托管，共 176 kB |
| 构建产物 | HTML 1.84 kB · CSS 37.5 kB (gzip 9.0) · JS 246.9 kB (gzip 78.4) |
| 动效 | 纯 CSS 过渡 + 一个 canvas 光标星屑（`pointer:fine` 且非 `prefers-reduced-motion` 才启用，粒子上限 24，DPR 上限 2） |
| 文档 | `ARCHITECTURE.md` / `DESIGN.md` / `ASSETS.md` / `ROADMAP.md` / 本文 |

设计侧一句话：雾蓝 + 象牙纸 + 旧金/灰玫瑰/鼠尾草的古典文具语汇，字体是 Cormorant Garamond（衬线标题）+ Libre Baskerville（正文）+ DM Mono（档案小标签）+ Birthstone（手写强调）。

---

## 2. 起点审计：改之前它是什么样

我拿到项目时先做了一次通读 + 审计，没有急着改代码。这一步的产出是一张问题清单，每条都带证据：

| # | 问题 | 证据（怎么发现的） | 影响 |
| --- | --- | --- | --- |
| 1 | 没有版本控制 | `Test-Path .git` 为 False，而 `.gitignore` 写得很规范 | 已迭代三轮视觉的项目裸放在磁盘上，`git reset` 都没有退路 |
| 2 | 子路径部署必白屏 | `vite.config.ts` 无 `base`；`App.tsx`/CSS 里全是 `/assets/...` | 作者自己的 Blogsite 部署在 `github.io/<repo>/`，同样方式上线即 404 |
| 3 | 字体全走 Google CDN | `index.html` 里 5 条 `fonts.googleapis.com` 请求，其中 `Ma Shan Zheng` 是 CJK 字体 | 单点故障 + 第三方请求；中文语境下是可用性问题（判断，非本机验证） |
| 4 | 图片严重过采样 | 解析 WebP 头拿到真实尺寸：`dossier` 1219×1290，而 CSS 显示宽度约 311–375 px | 首页 5 张图合计 **1646 kB**（实测，取构建产物大小） |
| 5 | 没有 favicon / OG / 分页标题 | `public/` 只有 assets；`index.html` 无 `og:*`；hash 路由共用一个 `<title>` | 分享链接没有卡片，浏览器标签页空白 |
| 6 | CSS 是四层覆盖链 | 4 个样式文件；`style.css` 8 行 19 196 字符（压缩成单行）；17 处 `!important`；`.site` 背景被定义 4 次 | 下一次视觉调整的边际成本极高 |
| 7 | `App.tsx` 是单文件巨石 | 19 KB / 127 行，8 个页面写成嵌套三元；第 118 行单行 2 928 字符 | 加功能必然失控，但改它没有用户可见收益 |
| 8 | 微标签对比度不达标 | 手算 WCAG 对比度：`#8e9da0` on `#f6f0e6` = **2.48:1**（字号 8 px）；玫瑰色编号 3.18:1 | 装饰性可读性差；AA 要求 4.5:1 |
| 9 | 全站没有 `:focus-visible` | 全仓 grep `focus` 只命中一行 `searchRef.current?.focus()` | 键盘用户靠浏览器默认焦点环，在浅色纸面上几乎不可见 |
| 10 | 弹窗没有焦点管理 | `role="dialog" aria-modal="true"`，但无焦点捕获/还原/滚动锁定 | Tab 会跑到背景内容里 |
| 11 | 滚动条被完全隐藏 | `scrollbar-width: none` + `::-webkit-scrollbar{display:none}` | 长页无法判断位置，也不能拖动 |
| 12 | 卷宗无深链接 | 选中项是组件 state（`projectId`），不在 URL | 无法分享某一篇卷宗 |
| 13 | 中文排版细节 | 桌面与手机截图都是「…细微光 / 亮。」单字掉行；手机端票签与花藤重叠 | 观感瑕疵 |

**范围决策**：8–13 属于「改动会动到已验收画面 / 需要产品决策」，用户明确选择本轮只做上线阻断项 + 最小视觉破坏，因此它们被写进 `ROADMAP.md` 的 Known gaps 而不是悄悄跳过。这个决策本身就是面试可讲的点（见第 5 节）。

---

## 3. 六个改动：问题 → 诊断 → 取舍 → 结果

### 3.1 让站点能在任意子路径下工作

**诊断**：这里有两层坑，很多人只修第一层。

- 第一层：`vite.config.ts` 没有 `base`，构建产物里写死 `/assets/index-xxx.js`。
- 第二层（更隐蔽）：即使设了 `base: './'`，JSX 里的 `<img src="/assets/dossier.webp">` 是**运行时字符串**，不是 import，Vite 不会改写它。设成相对 base 后会解析到域名根，仍然 404。

**取舍**：

| 方案 | 结论 |
| --- | --- |
| 设 `base: '/repo/'` | 能用但把仓库名焊进配置，换部署目标就要改 |
| 保持绝对路径 + 反向代理/自定义域名 | 增加运维前提，不适合「先上线再说」 |
| **素材改为构建期导入 + `base: './'`** | ✅ 采用：资源解析跟着模块，任意子路径成立 |

**做法**：

1. 素材从 `public/assets/` 移到 `src/assets/`，JSX 改为 `import`。Vite 对相对 base 的输出是 `new URL("dossier-400-xxx.webp", import.meta.url)`，解析基准是 JS 文件自身位置，天然与部署路径解耦。
2. CSS 里 9 处 `url('/assets/...')` 改为相对 `url('./assets/...')`，由 Vite 处理成 hashed 文件名。两个 1 kB 的邮票/票签 SVG 被内联为 data URI（省两个请求，副作用是 CSS 从 28.5 kB 涨到 38.4 kB，gzip 后仍只有 9.0 kB）。
3. `src/assets/images.ts` 作为唯一素材出口，导出 `{ src, srcSet, width, height }`，以后换图只改这一处。

**验证（实测）**：

- `dist/index.html` 中所有引用都是 `./assets/...`、`./favicon.svg` 形式。
- 构建后 CSS：`--desk-img:url(./desk-*.webp)`，手机媒体查询里是 `--desk-img:url(./desk-900-*.webp)`。
- JS 中 11 处资源引用全部是 `new URL(..., import.meta.url)`。
- 全仓 grep `url('/assets/` 结果 0。

### 3.2 字体：自托管 latin 子集

**诊断**：5 条 Google Fonts 请求是单点故障，而且 `Ma Shan Zheng` 是个大体积 CJK 字体被挂在 cursive 栈里当兜底。

**关键判断**：我先确认了「这个兜底到底有没有用到」——`Birthstone` 出现在 `.script-label`、`.letter-signature`、`.letter-greeting`、`.home-title em` 等 5 处，**全部是英文文本**，Birthstone 的 latin 覆盖完全够用，`Ma Shan Zheng` 从未真正渲染过。删掉它对画面零影响。这个「先证明它没用，再删」的步骤比直接删更重要。

**做法**：`scripts/fetch-fonts.mjs` 用现代 UA 请求 `css2`，解析出 `@font-face` 分块，只保留下载 latin 子集，落盘到 `src/assets/fonts/`，并**自动生成** `src/fonts.css`（含原样的 `unicode-range`）。字重只取样式表真正请求过的：

| 字族 | 取的字重 | 依据 |
| --- | --- | --- |
| Birthstone | 400 | 单字重字体 |
| Cormorant Garamond | 400 / 500 / 600 / 400 italic | grep 样式表里出现的 `font:` 简写 |
| Libre Baskerville | 400 / 700 / 400 italic | 代码里写 `600`，但该字族没有 600，浏览器按匹配规则落到 700，所以取 700 |
| DM Mono | 400 / 500 | 同上（该字族只有 300/400/500） |

其中 Cormorant 的 400/500/600 与 Libre Baskerville 的 400/700 由**同一个变量字体文件**承担（见下方「踩的坑 2」），所以最终只有 7 个文件。

**中文怎么办**：不引 CJK Web 字体（一个字重动辄数 MB，子集化需要额外工具链），改为在 `:root` 里补系统衬线栈：`"Songti SC", "Noto Serif CJK SC", "Source Han Serif SC", SimSun`。代价是跨平台字形有差异，收益是零字节。

**验证（实测）**：`src/fonts.css` 生成 7 个 `@font-face`，合计 176 kB；构建后 7 个 woff2 落到 `dist/assets/`；全仓 grep `googleapis|gstatic|Ma Shan` 为 0；`check-dist.mjs` 逐个请求 200。

**踩的坑 2（这轮最值得讲的一个）**：第一版脚本按「字重」命名和下载，结果 `cormorant-garamond-400/500/600.woff2` 三个文件的 **SHA-256 完全相同**，`libre-baskerville-400/700` 也一样。原因是 Google 对这两个字族的常规体返回的是**变量字体**——同一个 URL 里的文件通过 `wght` 轴覆盖多个字重，而不是每个字重一个静态文件。

- 发现路径：构建产物里只有 7 个 woff2（而不是 10 个），且构建后 CSS 里三个不同 `font-weight` 的 `@font-face` 指向同一个文件——这个反常促使我去比对文件 hash。
- 确认手段：`fvar` 在 WOFF2 里按「已知表标签索引」编码，直接搜 ASCII 搜不到（`STAT`/`HVAR` 是新标签，反而能搜到）。我写了个 WOFF2 表目录解析器（读 header → 逐表读 flags 的 0–5 位取标签索引 → 处理 Base128 长度），确认常规体含 `fvar`/`gvar`/`avar`/`HVAR`，而 italic 与 DM Mono 是静态字体。
- 后果评估：**没有视觉回归**——固定字重的 `@font-face` 配变量文件，浏览器会应用字重轴，渲染正确；重复文件也在构建时被内容 hash 去重了。真正的成本是仓库里多存了约 87 kB 冗余字节、CSS 里多三条误导性声明。
- 修复：脚本改为按 `src` URL 归并，一个文件一条 `@font-face` 并声明 `font-weight: 400 600` / `400 700` 的字重范围，同时支持 Google 返回 `"400 600"` 这种范围写法。字体总量 283 kB → 176 kB。

### 3.3 图片：按显示尺寸反推变体

**诊断**：原图是按生图分辨率上线的，没有 `srcset`、没有 `loading="lazy"`、没有 `width`/`height`。手机 390 px 宽时卷宗图只显示约 210 px，却下载 1219 px 的图——**5.8 倍过采样**。

**做法**：`scripts/make-responsive-images.py`（Pillow，LANCZOS，quality 80，method 6）按「最大显示宽度 × 2（覆盖高像素比屏幕）」生成变体，而不是无脑生成 3 档：

| 源图 | 变体 | 为什么是这个尺寸 |
| --- | --- | --- |
| `dossier` 1219×1290 | 400w / 800w | 桌面显示 311–375 px，2x 需要 ≤800 |
| `notebook` 1230×1278 | 400w / 800w | 同上 |
| `envelope` 1536×1024 | 400w / 800w | 同上 |
| `hellebore` 1024×1536 | **只做 400w** | 最大显示约 180 CSS px，400w 已覆盖 2x，800w 纯浪费 |
| `desk` 1672×941 | 900w | ≤700 px 视口用；单张 223 kB → 42 kB |
| `art-nouveau-hellebore` 1024×1536 | 400w / 620w | 桌面装饰 310×465、手机 175×260 |

同时给四张物件图配 `srcset`/`sizes`/`width`+`height`（防 CLS），内页装饰图与生活页图加 `loading="lazy"`。底图用 CSS 自定义属性 `--desk-img` 按媒体查询切档——这样只需一个切换点，不用复制两份 `background-image` 渐变栈。

**中途踩的坑（很值得讲）**：`hellebore` 的 `sizes` 我一开始写 `18vw`，但它的桌面显示宽度是 `min(13%, 18vh)`。`sizes` 报大 → 浏览器在 DPR 2 屏幕上算出 374 px 需求 → 选中 400w（对），但若写 `18vw` 则会算成 518 px → 直接跳过变体去下载 1024 px 原图（299 kB）。**`sizes` 写错会让 `srcset` 完全失效**，这是最容易被忽略的一步。改完后是 `13vw`。

**验证**：见第 4 节表格（推算）与 `dist/` 里实际存在的 11 个变体文件（实测）。

### 3.4 分享卡片与索引基础

**做法**：

- `public/favicon.svg`：原创 SVG（纸片 + 衬线 W + 旧金/旧玫瑰双线），0.8 kB，`<link rel="icon" type="image/svg+xml">`。
- `public/og.jpg`：从 `previews/home-desktop.png` 按 1.905:1 居中裁切再缩到 1200×630。**第一版存成 PNG 是 1097 kB**，对爬虫太重，改成 progressive JPEG q84 后 121 kB。
- `index.html` 补 `og:type/site_name/title/description/url/image(+width/height/alt/locale)` 与 `twitter:card=summary_large_image` 及对应三项。
- OG 的绝对 URL 不能写死域名，所以引入构建期占位符 `__SITE_URL__` + 一个 `transformIndexHtml` 小插件，从 `VITE_SITE_URL` 注入；未设置时保持相对路径并在 `README` 写明上线前必须设置。
- 每页标题/描述：`PAGE_META` 表 + 一个 `useEffect` 写 `document.title` 与 meta description；Projects 页会带上具体卷宗名（`Online Note Platform · 项目卷宗 — Winter's Cabinet`）。

**诚实的局限**：这是纯客户端 SPA + hash 路由，**没有 SSR 或预渲染**。社交爬虫和搜索引擎只看初始 HTML，所以每页的动态标题对它们无效。这点写进了 `ARCHITECTURE.md`，不假装解决了。

### 3.5 三个可复现脚本（而不是一次性手工操作）

| 脚本 | 作用 | 为什么值得存在 |
| --- | --- | --- |
| `scripts/fetch-fonts.mjs` | 抓 latin 子集 → 写 `src/fonts.css` | 字体来源可追溯（`ASSETS.md` 要求记录 provenance），换字重可重跑 |
| `scripts/make-responsive-images.py` | 生成变体 + OG 卡片 | 换图后一条命令回到一致状态，不靠记忆 |
| `scripts/check-dist.mjs` | 起静态服务，逐个请求构建产物 | 见 3.6，把「部署会不会 404」变成可执行断言 |

三者都挂到 `package.json`：`npm run fonts` / `npm run images` / `npm run check:dist`。

### 3.6 验证方法本身（面试重点）

这台机器上没有可用的浏览器（Playwright 的浏览器缓存目录在沙箱外被拒，用系统 Edge 走 `channel` 也一样），所以我不能靠截图回归。于是我把「资源可达性」变成一个可执行检查：

`scripts/check-dist.mjs` 做四件事：

1. 用 `node:http` 在进程内起一个静态服务指向 `dist/`（避免外部依赖）；
2. 解析 `index.html` 里的 `<script src>`、`<link href>`、`og:image`/`twitter:image`；
3. 解析 CSS 里所有 `url(...)`，跳过 `data:`；
4. 解析 JS 里所有 `new URL("...", import.meta.url)`，拼成 `/assets/...` 再次请求。

每个请求断言 2xx 并记录状态码与字节数，最后输出 PASS/FAIL 与报告文件。

**它抓到的真问题 / 假问题**：

- 首轮跑出两个 404：`%23n` 和 `%23paper`。这是 CSS 里**内联 SVG 的 `filter:url(#noise)`** 与渐变 `fill:url(#paper)` 被我的正则当成了资源路径——`#` 被 URL 编码成 `%23`。判定为脚本误报后，加了 `#`/`%23` 白名单跳过。**教训：自检脚本本身也要被审**，否则会把误报当成 bug 去改代码。
- 最终 27 个资源全 200：HTML、CSS、JS、7 个字体、11 张图、favicon、OG 卡片。

**这个脚本的额外价值**：它是 CI 里最便宜的一道门（不依赖浏览器、秒级完成），能防住「改了引用路径但忘了改文件」这类回归。

---

## 4. 量化收益

### 4.1 首页图片下载量（**推算**，按 `srcset`/`sizes` 规则 + 变体实际字节）

改前：5 张图全部原图 = **1646 kB**（实测，取构建产物大小；桌面与手机下载的是同一批文件）。

| 场景 | 改前 | 改后 | 变化 | 选中的文件 |
| --- | --- | --- | --- | --- |
| 桌面 1440 DPR1（一屏布局） | 1646 kB | **398 kB** | −76% | 三张 400w + hellebore 400w + desk 原图 223 kB |
| 桌面 1440 DPR2 | 1646 kB | **677 kB** | −59% | 三张 800w + hellebore 400w + desk 原图 |
| 手机 390 DPR2 | 1646 kB | **496 kB** | −70% | 三张 800w + hellebore 400w + desk-900 42 kB |
| 手机 390 DPR1 | 1646 kB | **216 kB** | −87% | 四张 400w + desk-900 |

> 口径说明：这些数字来自 `sizes` 声明值与变体字节，**不是**网络抓包。真实浏览器会受缓存、`Save-Data`、解码能力影响。面试时建议说「按 srcset 规则推算约 400 kB，比原来低 75%」，并补一句「我用构建产物 + 自检脚本验证了每个变体都存在且可达」——这是可核查的部分。

### 4.2 构建体积

| 产物 | 改前 | 改后 | 说明 |
| --- | --- | --- | --- |
| JS | 238 kB | 247 kB | 增加的是素材映射与 `PAGE_META`，可忽略 |
| CSS | 28.5 kB | 37.5 kB (gzip 9.0) | 两个邮票/票签 SVG 被内联成 data URI；字体声明按变量字体归并后比第一版小 1 kB |
| HTML | 0.9 kB | 1.84 kB | OG/Twitter 标签 |
| 首屏图片 | 1646 kB | 398 kB（推算） | 见 4.1 |

### 4.3 一个可以现场算的例子（对比度）

面试里如果被问「你怎么判断可读性」，走这个过程：

`#8e9da0` on `#f6f0e6` → sRGB 归一化 → 线性化（`c ≤ 0.03928 ? c/12.92 : ((c+0.055)/1.055)^2.4`）→ 相对亮度 `L = 0.2126R + 0.7152G + 0.0722B` → 对比度 `(L1+0.05)/(L2+0.05)` = **2.48:1**，而 AA 要求小字号正文 4.5:1。同页正文 `#273e4d` on `#f6f0e6` 是 **9.84:1**，所以问题不在配色整体，而在于「档案微标签」这一层的字号 + 颜色组合。

---

## 5. 关键取舍

| 决策 | 我放弃了什么 | 为什么 |
| --- | --- | --- |
| 素材用构建期 import 而非 `public/` | `ASSETS.md` 里记录的路径要跟着改；产物文件名带 hash | 正确性 > 记录便利性；hash 还能带来长缓存 |
| 不引入 CJK Web 字体 | 跨平台中文字形的一致性 | 中文字体成本以 MB 计，收益是「风格统一」而非「能读」；正文用系统宋体已达标 |
| 只做 400w/800w 两档，不做 3 档 | 极致流量优化 | 边际收益递减，且每档都要进仓库；档位按显示尺寸反推比按惯例更准 |
| OG 图用 JPEG 而非 PNG | 无损质量 | 1097 kB → 121 kB，爬虫抓取成功率更重要 |
| **本轮不改对比度、焦点样式、弹窗焦点管理、滚动条** | 无障碍达标 | 用户明确要求「不改变已验收画面」；这些改动会让档案式微排版明显变重。这一取舍被写进 ROADMAP，而不是被忽略 |
| **本轮不拆 `App.tsx`、不收敛 CSS** | 长期可维护性 | 拆分不产生用户可见收益，且无浏览器时无法做视觉回归验证。风险被记录（Phase 4 之前必须做） |
| 不安装新依赖（less/PostCSS/sharp/ESLint） | 工程便利 | 本机安装链路不可用；Pillow + 纯 node 已足够，产物零新依赖是额外好处 |

---

## 6. 尚未解决的问题（面试时主动说，效果远好于被问出来）

**工程侧**

1. `App.tsx` 19 KB 单文件、8 个页面共用嵌套三元；内容（`projects` 数组）与视图混在一起。
2. CSS 四层覆盖链 + 17 处 `!important`，没有设计 token（`--desk-img`/`--ornament-img` 只是局部治理）。
3. 无 ESLint / Prettier / 测试 / CI。`check-dist.mjs` 是唯一自动化门，还没接进流水线。
4. 无 SSR/预渲染：hash 路由下内页不可分享、社交爬虫只能看到首页。
5. 卷宗选中项不在 URL 里，无法深链接到某一篇。

**无障碍 / 可用性**

1. 微标签 8–9 px、最低对比度 2.48:1（`#8e9da0`）。
2. 无 `:focus-visible` 自定义样式；导航是 `<button>` 而非 `<a href>`（不能中键新开、不能复制链接）；无 skip link。
3. 弹窗只有 `aria-modal`，无焦点捕获/还原/滚动锁定。
4. 滚动条完全隐藏，只能靠 3 px 进度线判断位置。

**视觉细节**

1. 首页信纸中文单字掉行（「…细微光 / 亮。」）。
2. 手机首页底部票签、邮票、花藤三者重叠；横向导航在 390 px 下被切断且没有滚动暗示。

---

## 7. 面试问答预案

**Q：为什么不直接用 `base: '/repo/'`？**
A：能用，但会把仓库名焊死进配置。更关键的是它只修正了构建产物里的引用，**修不了运行时字符串**。如果 JSX 里写着 `src="/assets/x.webp"`，设相对 base 后仍会解析到域名根。所以我改的是「资源怎么被引用」，而不是「base 填什么」。

**Q：`srcset` 真的生效了吗？你怎么确认？**
A：两个层面。一是我用 `sizes` 的声明值反推浏览器会选中哪一档（算出桌面 DPR1 选 400w、DPR2 选 800w），这能立刻暴露 `sizes` 写大的问题——我确实写大过（`18vw` vs 实际 `13vw`），它会让浏览器跳过变体直接下载原图。二是 `check-dist.mjs` 断言所有变体文件实际存在且可达。**唯一没有做的是真实网络抓包**，这点我会直说。

**Q：为什么字体不引中文 Web 字体？**
A：成本收益不成比例。中文一个字重子集化后仍是百 KB 到 MB 级，而站点正文用系统宋体已经满足可读性；我选择把「风格化」集中在英文标题（Cormorant / Birthstone），把「可读」交给系统字形。顺带删掉了一个从未真正渲染的 CJK 兜底字体——我先证明它没被用到才删的。

**Q：为什么字重不能一档一个文件？**
A：如果字体是静态的，就必须一档一个文件；但这两个字族 Google 提供的是变量字体，多个字重共用同一个文件。我一开始按静态字体处理，结果存了三份完全相同的字节（hash 相同），CSS 里也有三条指向同一文件的声明。是我先看到「构建产物只有 7 个 woff2 而不是 10 个」这个反常现象，才去比对 hash、再写 WOFF2 表目录解析器确认 `fvar` 存在，最后把脚本改成按 URL 归并 + 声明字重范围。**这个 bug 好在不影响渲染，坏在它会一直躺在仓库里不被发现**——所以我把它当成「构建产物统计能反过来暴露源码问题」的例子来讲。

**Q：你怎么判断某个 `.woff2` 是不是变量字体？**
A：不能直接搜字符串——WOFF2 的表标签里，63 个常见标签（含 `fvar`/`gvar`）是按 5 位索引编码的，只有新标签（如 `STAT`/`HVAR`）才以 4 字节 ASCII 出现。正确做法是读文件头（48 字节）拿 `numTables`，再逐表读 flags 的低 6 位取标签索引、处理 Base128 编码的原长度，最后看表列表里有没有 `fvar`。我用这个方法确认了 Cormorant/Libre 常规体是变量字体，而它们的 italic 和 DM Mono 是静态的。
**Q：自托管的收益具体是什么？**
A：去掉第三方单点故障与额外 DNS/TLS 握手，字体文件与站点同源、可长缓存，隐私上也不会把访客 IP 暴露给第三方。字节数上没有变少（本来也是同一批字体），所以我不把这条说成性能优化，而是**可用性与依赖治理**。

**Q：没有浏览器你怎么敢说没改坏？**
A：我没有说「没改坏」，我说的是「改动范围被限制在不影响布局的层面」：图片像素未变、布局 CSS 值未动、字体是同一批文件、中文兜底在这台机器上仍解析到 SimSun。然后我用 `check-dist.mjs` 证明了产物层面没有断链，用 `tsc` 与 `vite build` 的退出码证明了类型与构建。**渲染层面的回归我没有验证，这是已知缺口**——所以我把「补 Playwright 视觉回归」列为下一步。

**Q：为什么把无障碍问题留着不修？**
A：因为修它需要产品决策：8 px 的档案微标签是这套视觉语言的组成部分，提到 11 px + 4.5:1 会让「档案感」明显变淡。用户的明确要求是这一轮不改变已验收画面，所以我把问题量化（最差 2.48:1）、写进 ROADMAP，并给出「最小破坏版」与「完整达标版」两个方案等待选择。**先量化、再让人决策**，比替用户决定视觉要好。

**Q：如果继续做，下一步是什么？**
A：按收益排序：① 拆 `App.tsx` + CSS 收敛成 token（Phase 4 要加 7 个页面，越晚越贵）；② 无障碍（`:focus-visible`、skip link、`<dialog>` 焦点管理、对比度）；③ ESLint + 把 `check-dist` 接进 CI + 一个 Playwright 冒烟/视觉回归；④ 若要求内页可分享，则从 hash 路由迁到 `pushState` + 预渲染。

---

## 8. 复现方式

```bash
# 依赖安装（本机 npm 链路不可用时，产物目录 dist/ 已存在，可直接验证）
npm install

# 构建 + 类型检查
npm run build

# 断言所有构建产物可达（零浏览器依赖）
npm run check:dist

# 重新生成图片变体与 OG 卡片（需要 Python + Pillow 且支持 WebP）
npm run images

# 重新抓取字体子集并重写 src/fonts.css
npm run fonts

# 上线前必须设置站点绝对地址，否则 OG 卡片只有相对路径
VITE_SITE_URL=https://<user>.github.io/<repo> npm run build
```

**每类数字的复现位置**

| 数字 | 复现方式 |
| --- | --- |
| 图片/字体/JS/CSS 体积 | `npm run build` 的输出，或 `check-dist` 报告 |
| 资源可达性（27 项） | `npm run check:dist` |
| 原图真实像素 | 读 WebP 头（VP8/VP8L/VP8X 三种 chunk 分别解）或 `python -c "from PIL import Image; ..."` |
| 对比度 | 第 4.3 节的公式，任何 WCAG 计算器也能复算 |
| CSS 覆盖率指标（17 处 `!important`、4 次 `.site` 背景） | 对 `src/*.css` 做正则计数 |

---

## 9. 术语速查（面试时别说混）

- **过采样**：图片的固有像素远大于其显示尺寸，多出来的像素被浪费在下载与解码上。
- **`srcset` + `sizes`**：候选图片集 + 每种视口下图片的显示宽度；`sizes` 写错会导致浏览器选错档位，让优化失效。
- **CLS（累积布局偏移）**：图片没有 `width`/`height` 时，加载完成会撑开布局导致页面元素跳动。
- **DPR**：设备像素比，DPR 2 表示 1 CSS px 对应 2 物理像素，所以「400 CSS px 宽」在 DPR 2 屏上需要 800 px 的图。
- **latin 子集**：Google Fonts 按 `unicode-range` 把字体切成多块，只保留拉丁字符对应的那一块。
- **`base`**：Vite 构建时资源 URL 的前缀；相对 base 让产物不依赖部署路径。
- **hash 路由 vs `pushState`**：前者（`#/projects`）不会向服务器发请求，不需要托管方配置回退；后者 URL 更干净、可被爬虫索引，但需要服务端把未知路径回退到 `index.html`。
