import { useEffect, useMemo, useRef, useState } from 'react'
import CursorStardust from './CursorStardust'
import LifeGallery from './LifeGallery'
import { dossier, envelope, hellebore, notebook } from './assets/images'
import aboutWinter400 from './assets/about-winter-400.webp'
import aboutWinter800 from './assets/about-winter-800.webp'
import aboutWinterFull from './assets/about-winter.webp'
import { collection, type CollectionPhoto } from './content/collection'

type Page = 'home' | 'projects' | 'garden' | 'about' | 'life' | 'contact'
type Project = { id: string; number: string; title: string; subtitle: string; status: string; summary: string; background: string; architecture: string[]; challenges: string[]; reflection: string; links: { label: string; href: string }[] }

const pages: { id: Page; label: string; cn: string; mark: string }[] = [
  { id: 'home', label: 'The Study', cn: '书房', mark: '01' },
  { id: 'projects', label: 'Projects', cn: '项目卷宗', mark: '02' },
  { id: 'garden', label: 'Digital Garden', cn: '数字花园', mark: '03' },
  { id: 'about', label: 'About', cn: '关于我', mark: '04' },
  { id: 'life', label: 'Life', cn: '私人收藏', mark: '05' },
  { id: 'contact', label: 'Contact', cn: '联络', mark: '06' },
]

const projects: Project[] = [
  {
    id: 'xunxing', number: 'Dossier 01', title: '寻星', subtitle: 'Xunxing · A place for ideas to take shape', status: '独立项目 · 线上可体验',
    summary: '一款围绕富文本写作、笔记管理与 AI 辅助的在线笔记应用。',
    background: '希望把复杂编辑能力收束进安静、连续的书写体验。寻星围绕编辑器、笔记存储、搜索与 AI 辅助逐步完善。',
    architecture: ['Next.js 应用与 API 路由', 'Plate 富文本编辑器', 'Yjs + IndexedDB 本地保存', 'Clerk 登录与 Supabase 云端笔记', 'AI 续写、摘要与当前文档问答'],
    challenges: ['让丰富的编辑能力服务于连续写作。', '明确本地保存与云端同步的状态边界。', '把 AI 帮助放在当前文档的写作上下文里。'],
    reflection: '寻星仍在持续开发；接下来会继续打磨保存、同步与协作体验，让复杂能力保持清晰可预期。',
    links: [{ label: 'Open demo', href: 'https://xunxing.vercel.app/' }],
  },
  {
    id: 'blog', number: 'Dossier 02', title: 'Blogsite', subtitle: 'Notes from a growing garden', status: '持续生长 · 线上可读',
    summary: '使用 VitePress 组织的学习笔记与技术文章，涵盖前端、工程化与计算机基础。',
    background: '把碎片化学习沉淀成可检索、可重新阅读的公开笔记。',
    architecture: ['VitePress 2 alpha', 'Markdown 内容组织', '自动侧栏', '站内本地搜索', '按 React、Vue3、JavaScript、工程化等主题分组'],
    challenges: ['让持续增长的笔记仍然易于导航。', '在内容分类与快速检索之间建立清楚的入口。'],
    reflection: '此处是通往现有博客的目录入口。双向链接、知识图谱与历史版本尚未接入。',
    links: [{ label: 'Read the garden', href: 'https://lavender695.github.io/Blogsite/' }, { label: 'View source', href: 'https://github.com/Lavender695/Blogsite' }],
  },
  {
    id: 'bilibili', number: 'Dossier 03', title: 'Bilibili · Editor Work', subtitle: 'Enterprise writing, carefully engineered', status: '实习经历 · 公开概述',
    summary: '在 Bilibili 实习期间参与企业级协同富文本编辑器开发。',
    background: '企业级文档编辑需要同时照顾复杂内容结构、操作体验与团队协作。此处仅概述可公开的经历。',
    architecture: ['富文本编辑器', '协同编辑方向', 'React / TypeScript 相关实践'],
    challenges: ['在复杂交互里保持编辑行为可预期。', '协调内容结构与产品体验。'],
    reflection: '具体内部架构、数据、代码与业务细节不在此公开。更多技术复盘将由 Winter 审核后补充。',
    links: [],
  },
]

const PAGE_META: Record<Page, { title: string; description: string }> = {
  home: { title: "Winter's Cabinet — Winter Li", description: 'Winter Li 的私人数字书房：作品、技术实验与数字花园。' },
  projects: { title: '项目卷宗 — Winter\'s Cabinet', description: '把问题、尝试与取舍逐页留在这里：寻星、Blogsite 与 Bilibili 编辑器工作的公开概述。' },
  garden: { title: '数字花园 — Winter\'s Cabinet', description: '按 React、Vue3、JavaScript 与工程化分类的技术笔记，已整理在 Blogsite。' },
  about: { title: '关于 Winter — Winter\'s Cabinet', description: 'Winter Li，重庆邮电大学计算机科学与技术专业学生，关注编辑技术、AI Agent 与更温柔的表达方式。' },
  life: { title: '私人收藏 — Winter\'s Cabinet', description: '摄影、书籍与旅途的收纳室，整理中。' },
  contact: { title: '联络 — Winter\'s Cabinet', description: '通过 GitHub 与 Winter 联系。' },
}

function pageFromHash(): Page { const value = location.hash.replace('#/', '') as Page; return pages.some(p => p.id === value) ? value : 'home' }

function App() {
  const [page, setPage] = useState<Page>(pageFromHash)
  const [projectId, setProjectId] = useState('xunxing')
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [lightbox, setLightbox] = useState<CollectionPhoto | null>(null)
  const lightboxRef = useRef<HTMLDialogElement>(null)
  const [sampleBlock, setSampleBlock] = useState<'heading' | 'paragraph' | 'quote'>('paragraph')
  const [scrollProgress, setScrollProgress] = useState(0)
  const searchRef = useRef<HTMLInputElement>(null)
  const mobileMenuRef = useRef<HTMLElement>(null)
  const project = projects.find(p => p.id === projectId)!
  const filtered = useMemo(() => [...pages, ...projects.map(p => ({ id: p.id, label: p.title, cn: '项目卷宗', mark: p.number }))].filter(p => `${p.label} ${p.cn}`.toLowerCase().includes(query.toLowerCase())), [query])

  useEffect(() => {
    const onHash = () => { setPage(pageFromHash()); setMobileMenuOpen(false); window.scrollTo({ top: 0, behavior: 'instant' }) }
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setMobileMenuOpen(false); setPaletteOpen(open => !open) }
      if (event.key === 'Escape') { setPaletteOpen(false); setMobileMenuOpen(false) }
    }
    window.addEventListener('hashchange', onHash); window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('hashchange', onHash); window.removeEventListener('keydown', onKey) }
  }, [])
  useEffect(() => { if (paletteOpen) searchRef.current?.focus() }, [paletteOpen])
  useEffect(() => {
    if (!mobileMenuOpen) return
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!mobileMenuRef.current?.contains(event.target as Node)) setMobileMenuOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick)
  }, [mobileMenuOpen])
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>('.chapter-nav')
    const active = nav?.querySelector<HTMLElement>('button.active')
    if (nav && active && nav.scrollWidth > nav.clientWidth) {
      nav.scrollTo({ left: active.offsetLeft - nav.offsetLeft - (nav.clientWidth - active.clientWidth) / 2, behavior: 'instant' })
    }
  }, [page])
  useEffect(() => {
    const updateProgress = () => {
      const travel = document.documentElement.scrollHeight - window.innerHeight
      setScrollProgress(travel > 0 ? Math.min(1, window.scrollY / travel) : 0)
    }
    updateProgress()
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress)
    return () => {
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
    }
  }, [page])
  useEffect(() => {
    const meta = PAGE_META[page]
    document.title = page === 'projects' ? `${project.title} · 项目卷宗 — Winter's Cabinet` : meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description)
  }, [page, project])
  useEffect(() => {
    const dialog = lightboxRef.current
    if (!dialog) return
    if (lightbox && !dialog.open) dialog.showModal()
    if (!lightbox && dialog.open) dialog.close()
  }, [lightbox])

  function navigate(next: Page) { location.hash = `/${next}`; setPage(next); setMobileMenuOpen(false) }
  function selectResult(id: string) { if (pages.some(p => p.id === id)) navigate(id as Page); else { setProjectId(id); navigate('projects') }; setPaletteOpen(false); setQuery('') }

  return <div className={`site page-${page}`}>
    <CursorStardust />
    {page !== 'home' && <div className="ambience" aria-hidden="true" />}
    <div className="reading-progress" style={{ transform: `scaleX(${scrollProgress})` }} aria-hidden="true" />
    <header className="site-header" ref={mobileMenuRef}>
      <a className="wordmark" href="#/home" aria-label="Winter's Cabinet 首页"><span className="wordmark-w">W</span><span className="wordmark-text">WINTER'S<br/><em>CABINET</em></span></a>
      <nav className="chapter-nav" aria-label="主导航">{pages.map(p => <button key={p.id} className={page === p.id ? 'active' : ''} onClick={() => navigate(p.id)}><span>{p.mark}</span>{p.label}</button>)}</nav>
      <div className="header-actions">
        <button className="header-action" onClick={() => setPaletteOpen(true)} aria-label="打开搜索与快捷导航">SEARCH <kbd>⌘ K</kbd></button>
        <button className="mobile-menu-toggle" type="button" aria-expanded={mobileMenuOpen} aria-controls="mobile-site-menu" aria-label={mobileMenuOpen ? '关闭页面菜单' : '打开页面菜单'} onClick={() => setMobileMenuOpen(open => !open)}>{mobileMenuOpen ? 'CLOSE' : 'MENU'} <span aria-hidden="true">{mobileMenuOpen ? '×' : '☰'}</span></button>
      </div>
      <nav className="mobile-menu" id="mobile-site-menu" aria-label="移动端页面导航" hidden={!mobileMenuOpen}>
        {pages.map(p => <button key={p.id} type="button" className={page === p.id ? 'active' : ''} aria-current={page === p.id ? 'page' : undefined} onClick={() => navigate(p.id)}><small>{p.mark}</small><span>{p.label}</span><em>{p.cn}</em></button>)}
        <button className="mobile-menu-search" type="button" onClick={() => { setMobileMenuOpen(false); setPaletteOpen(true) }}><span>⌕</span> Search the cabinet</button>
      </nav>
    </header>
    {page === 'home' ? <main className="home-main">
      <div className="home-overline">A PRIVATE DIGITAL SPACE <span>·</span> CHONGQING, CHINA</div>
      <h1 className="home-title">Winter's <em>Cabinet</em></h1>
      <p className="home-subtitle">这里是我的个人网站，<br/>也是我的抽屉，一个收藏与展示的平台。</p>
      <div className="desk-scene">
        <div className="scene-caption scene-caption-left">NO. 001 <span>THE STUDY</span></div>
        <div className="scene-caption scene-caption-right">A ROOM TO WANDER IN <span>SCROLL & EXPLORE</span></div>
        <button className="object object-dossier" onClick={() => navigate('projects')} aria-label="打开项目卷宗"><img src={dossier.src} srcSet={dossier.srcSet} sizes="(max-width: 700px) 54vw, 26vw" width={dossier.width} height={dossier.height} alt="雾蓝色装饰档案卷宗"/><span className="object-label"><b>02</b><strong>Projects</strong><small>项目卷宗 →</small></span></button>
        <button className="object object-book" onClick={() => navigate('garden')} aria-label="走进数字花园"><img src={notebook.src} srcSet={notebook.srcSet} sizes="(max-width: 700px) 53vw, 26vw" width={notebook.width} height={notebook.height} alt="蓝色花卉精装笔记本"/><span className="object-label"><b>03</b><strong>Digital Garden</strong><small>阅读笔记 →</small></span></button>
        <button className="object object-envelope" onClick={() => navigate('about')} aria-label="打开关于 Winter 的信封"><img src={envelope.src} srcSet={envelope.srcSet} sizes="(max-width: 700px) 56vw, 26vw" width={envelope.width} height={envelope.height} alt="带有 W 火漆和丝带的信封"/><span className="object-label"><b>04</b><strong>About Winter</strong><small>拆一封信 →</small></span></button>
        <img className="botanical" src={hellebore.src} srcSet={hellebore.srcSet} sizes="(max-width: 700px) 36vw, 13vw" alt="冬季铁筷子花与勿忘我植物标本"/>
        <article className="center-letter"><div className="letter-rule">✦ &nbsp; A NOTE FROM THE DESK &nbsp; ✦</div><div className="letter-monogram">W</div><p className="letter-greeting">Dear visitor,</p><p>Heyyyy，我是 Winter Li。<br/>用代码书写成长，用 AI 延伸能力。</p><p>请随意翻阅这里的每一页笔记，给我一个被看见的机会。</p><div className="letter-signature">Winter</div></article>
        <button className="scene-ticket ticket-life" onClick={() => navigate('life')}><span>V · SMALL TREASURES</span><strong>THE COLLECTION</strong><small>翻开私人相册 ↗</small></button>
      </div>
      <div className="home-bottom"><span>AN OPEN CABINET OF IDEAS & MEMORIES</span><button onClick={() => navigate('contact')}>CONTACT WINTER <span>↗</span></button><span>MADE WITH CURIOSITY & CARE</span></div>
    </main> : null}
    {page === 'projects' ? <main className="interior projects-page"><div className="interior-kicker">THE CABINET / NO. 02 / ARCHIVE</div><div className="interior-heading"><div><span className="script-label">From the archive</span><h1>Project <em>Dossiers</em></h1><p>把问题、尝试与取舍，逐页留在这里。</p></div><img src={dossier.src} srcSet={dossier.srcSet} sizes="(max-width: 700px) 140px, 265px" loading="lazy" alt=""/></div><div className="archive-layout"><aside className="archive-index"><div className="index-heading">CONTENTS <span>001 — 003</span></div>{projects.map(p => <button key={p.id} onClick={() => setProjectId(p.id)} className={projectId === p.id ? 'selected' : ''}><small>{p.number}</small><strong>{p.title}</strong><span>{p.subtitle}</span></button>)}<div className="archive-note">Forthcoming<br/><span>AI Agents · Creative Coding</span><p>新的研究会在成熟后收入卷宗。</p></div></aside><article className="project-paper" key={project.id}><div className="paper-top"><span>WINTER LI / SELECTED WORK</span><span>{project.number.toUpperCase()}</span></div><div className="paper-title"><span>{project.status}</span><h2>{project.title}</h2><i>{project.subtitle}</i></div><p className="project-summary">{project.summary}</p><div className="paper-divider">✦</div><section><h3><span>01</span> Project note <small>项目背景</small></h3><p>{project.background}</p></section><section><h3><span>02</span> Composition <small>技术架构</small></h3><ul className="architecture-list">{project.architecture.map(item => <li key={item}>{item}</li>)}</ul></section><section><h3><span>03</span> Working through <small>技术难点</small></h3><ul>{project.challenges.map(item => <li key={item}>{item}</li>)}</ul></section><section className="reflection"><h3><span>04</span> Marginalia <small>复盘与边界</small></h3><p>{project.reflection}</p></section>{project.id === 'xunxing' && <section className="editor-study"><div className="study-heading"><div><span>INTERACTIVE STUDY / 01</span><h3>Document anatomy <small>文档结构示意</small></h3></div><p>这是本站制作的交互示意，并非原项目运行画面。</p></div><div className="study-controls" role="group" aria-label="选择文档块类型">{(['heading','paragraph','quote'] as const).map(type => <button key={type} className={sampleBlock === type ? 'selected' : ''} onClick={() => setSampleBlock(type)}>{type}</button>)}</div><div className="study-preview"><div className="study-tree"><span>document</span><span>└─ {sampleBlock}</span><span>   └─ text</span></div><div className={`study-render study-${sampleBlock}`}>{sampleBlock === 'heading' ? 'Thoughts take shape' : sampleBlock === 'quote' ? '“A place for thoughts to take shape.”' : 'A place for thoughts to take shape.'}</div></div></section>}<div className="paper-links">{project.links.length ? project.links.map(link => <a key={link.href} href={link.href} target="_blank" rel="noreferrer">{link.label} ↗</a>) : <span>公开资料整理中</span>}</div><div className="paper-bottom">A STUDY IN PROCESS <span>✦</span> WINTER'S CABINET</div></article></div></main> : null}
    {page !== 'home' && page !== 'projects' ? <main className={`interior simple-page ${page === 'life' ? 'life-shell' : ''}`} key={page}><div className="interior-kicker">THE CABINET / {pages.find(p => p.id === page)?.mark}</div><span className="script-label">{page === 'life' ? 'Collected moments' : 'A page from the cabinet'}</span><h1>{pages.find(p => p.id === page)?.label}</h1>{page === 'garden' ? <div className="simple-paper"><h2>一座正在生长的花园</h2><p>公开笔记已经在 Blogsite 整理成册。你可以按 React、Vue3、JavaScript、工程化与计算机基础阅读，也可以使用博客的本地搜索。</p><a href="https://lavender695.github.io/Blogsite/" target="_blank" rel="noreferrer">进入 Blogsite 阅读 ↗</a><a href="https://github.com/Lavender695/Blogsite" target="_blank" rel="noreferrer">查看源码 ↗</a><small>本站内的双向链接、知识图谱与版本历史仍在规划中。</small></div> : null}{page === 'about' ? <div className="simple-paper about-paper"><div className="about-copy"><h2>Dear visitor,</h2>
    
    <p>很感激你点开我的网站！</p>
    <p>我是李雯婷，也可以叫我 Winter Li，是一名28届本科生，来自重庆邮电大学，计算机科学与技术专业。致力于让技术为真实的价值服务。</p>
    <p>同时，我也担任红岩网校前端研发部的干事之一，负责团队官网与校方美育中后台的维护。红岩网校是一个从事互联网产品开发运营的校级学生组织，从中诞生了一大批优秀的IT互联网人才，有关我们请跳转 <a href="https://redrock.team/" target="_blank" rel="noreferrer">RedRock Team</a> </p>
    <p>大二时，我曾在 Bilibili 生态技术部实习，作为主力之一参与 AI 友好的企业级协同富文本编辑器开发，为几个下游平台提供服务。仍在持续探索前后端研发与 AI Agent，对有趣的技术和创意的想法保持好奇~</p>
    <p>技术之外，我喜欢绘画、番剧、游戏、阅读、音乐、旅行等。关于未来嘛，我有很多梦想呀……或许某天会实现的。欢迎与我交流。</p>
    <a href="https://github.com/Lavender695" target="_blank" rel="noreferrer">拜访我的 GitHub </a>
    
    </div><figure className="about-portrait"><img src={aboutWinter800} srcSet={`${aboutWinter400} 400w, ${aboutWinter800} 800w, ${aboutWinterFull} 1122w`} sizes="(max-width: 700px) 70vw, 300px" width="1122" height="1402" alt="Winter 在上海外滩夜景前的留影"/><figcaption>WINTER LI · A MOMENT IN SHANGHAI</figcaption></figure></div> : null}{page === 'life' ? <LifeGallery entries={collection} onPhotoOpen={setLightbox} /> : null}{page === 'contact' ? <div className="simple-paper"><h2>Leave a note</h2><p className="contact-verse">海内存知己，天涯若比邻。</p><a href="https://github.com/Lavender695" target="_blank" rel="noreferrer">GitHub · Lavender695 ↗</a><a href="https://juejin.cn/user/4308315289960251" target="_blank" rel="noreferrer">稀土掘金 ↗</a></div> : null}</main> : null}
    <dialog className="lightbox" ref={lightboxRef} aria-label="收藏照片" onClose={() => setLightbox(null)} onClick={event => { if (event.target === event.currentTarget) setLightbox(null) }}>{lightbox && <figure><img src={lightbox.src} srcSet={lightbox.srcSet} sizes="(max-width: 700px) 92vw, 1100px" width={lightbox.width} height={lightbox.height} alt={lightbox.alt}/><figcaption><span>{lightbox.caption}</span><button type="button" onClick={() => setLightbox(null)}>CLOSE ✕</button></figcaption></figure>}</dialog>
    <footer className="site-footer"><span>WINTER'S CABINET © 2026</span><span>CODE & CURIOSITY, PRESSED INTO PAPER</span><button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>BACK TO TOP ↑</button></footer>
    {paletteOpen && <div className="palette-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setPaletteOpen(false) }}><div className="palette" role="dialog" aria-modal="true" aria-label="快捷导航"><div className="palette-search"><span>⌕</span><input ref={searchRef} value={query} onChange={e => setQuery(e.target.value)} placeholder="Search the cabinet..."/><kbd>ESC</kbd></div><div className="palette-list">{filtered.map(item => <button key={item.id} onClick={() => selectResult(item.id)}><small>{item.mark}</small><span>{item.label}<em>{item.cn}</em></span><b>↗</b></button>)}{filtered.length === 0 && <p>没有找到对应的藏品。</p>}</div><div className="palette-foot">PRESS CTRL / ⌘ + K TO RETURN ANYTIME</div></div></div>}
  </div>
}

export default App
