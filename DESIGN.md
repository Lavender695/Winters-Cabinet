# Winter's Cabinet — design direction

## Intent

Winter Li 的私人数字书房：兼具古典纸品的可触感与现代工程的清晰表达。访客从书桌上的独立物件进入内容，仍能通过显式导航快速到达目标。Trianon 是美术完成度与交互节奏的主要参考；本项目的构图、文字和素材须独立创作。

## Visual system

- 主色：雾蓝、银蓝、象牙白、奶白；辅色：克制的香槟金、灰玫瑰、深墨蓝。
- 第二轮配色增加旧玫瑰色、鼠尾草绿和暖黄铜，主要用于长页植物边饰；首页邮票与票签改为低饱和象牙纸、蓝灰油墨，正文纸面保持高对比度。
- 材质：纤维纸、压纹信封、旧银与暗金金属、半透明丝带、植物铜版画。光从左上方柔和照入，各素材保持一致的色温、透视与阴影。
- 排版：英文题名使用古典衬线或书法感字形，正文保持高可读性；中文正文使用适合长文的宋体或屏显衬线字体。小号标签与编号承担目录和档案语义。
- 第三轮将 [Birthstone](https://github.com/googlefonts/birthstone) 用于英文标题的强调词、手写题签、信件称呼与签名；衬线体仍承担长标题与阅读正文。顶部品牌栏和导航合计高度由 135px 调整为 104px（手机约 100px），桌面书桌场景整体上移。
- 布局：桌面场景保留层叠、留白和可探索性；内页采用档案纸张的层级，但正文区域减少装饰。
- 首页标签与次级入口采用独立 SVG 纸品：细齿孔、轻微纸纤维与克制的印刷线，色温匹配信封和卷宗。Projects 目录保留略微错位的独立邮票签，避免统一方框堆叠。
- 长页蓝底使用原创冬季花藤、浅玫瑰与鼠尾草色晕，植物只探入纸张外缘，不覆盖阅读区。形态参考[穆夏基金会对其装饰画与花卉图形的介绍](https://www.muchafoundation.org/en/exhibitions/current-future-exhibitions/exhibition/alphonse-mucha-pioneer-of-modern-graphic-design-seoul)；素材工艺参考[Trianon 的 ASSETS.md](https://github.com/qimingjiu/Trianon/blob/main/ASSETS.md)，不复用原图。
- 禁止将整页截图做背景。信封、卷宗、书本、邮票等重要物件要成为独立元素和可聚焦的交互目标。

## Interaction principles

- 物件提供清晰的名称、目的地、悬停与键盘焦点反馈；显式导航保证效率。
- 开信、抽出卷宗、翻页等动作强调重量与阻尼；使用 `prefers-reduced-motion` 时减少位移与连续动画。
- 桌面首页在视口高度至少 720px 时完整落在一屏；手机与较矮窗口保留纵向探索。阅读页隐藏系统滚动条，改用顶部细线表示阅读进度，并保持目录导航可见。
- 精细指针经过页面时留下少量银白与香槟色柔光星屑；每颗的初始大小、角度、速度和寿命轻微随机，触屏与减弱动效设置禁用该效果。
- 深层内容优先真实链接。未连接的 AI、内容同步及实验明确标示演示或计划状态。
- 适配手机时转为有序的书架或物件目录，避免桌面绝对定位导致内容不可达。

## Content truth

- 已知身份、教育、实习、技术兴趣来自用户任务简报。Bilibili 案例只写公开、概念性的技术工作，不披露内部实现或虚构成果。
- Blogsite 是 VitePress Markdown 学习笔记站，源码见 [配置](https://github.com/Lavender695/Blogsite/blob/master/docs/.vitepress/config.mts) 与 [文章目录](https://github.com/Lavender695/Blogsite/tree/master/docs/src)。它有自动侧栏与本地搜索；尚无证据表明它实现双向链接或文章版本史。
- Online Note Platform 的 [编辑器配置](https://github.com/Lavender695/Online-Note-Platform/blob/master/src/components/editor-kit.tsx) 和 [AI API](https://github.com/Lavender695/Online-Note-Platform/blob/master/src/app/api/ai/route.ts) 可作为已实现能力展示。其 [Yjs 笔记 Hook](https://github.com/Lavender695/Online-Note-Platform/blob/master/src/hooks/use-notes.ts) 使用 IndexedDB 本地持久化；目前不得宣称多人实时协作已经完成。
- 缺少真实肖像、旅行、摄影或私人收藏资料时，使用清楚标记的示例内容或留空征集，不伪造经历。

## Initial review target

阶段 2 交付可打开的首页书桌场景与一个完整项目卷宗内页。先验证首屏美术统一性、物件可点击性、阅读排版、移动端访问和减弱动效设置，再扩展其余页面。
