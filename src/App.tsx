import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, Clock, Copy, Search, X } from 'lucide-react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { SenciumMark } from './components/SenciumMark';
import { ARTICLES, slugifyHeading } from './articles';
import CROSS_SITE_INDEX from './crossSiteSearch.json';

interface CrossSiteItem {
  slug: string;
  title: string;
  date: string;
  summary: string;
  siteKey: string;
  siteTitle: string;
  url: string;
}

const ECOSYSTEM_BAR = [
  { label: '主站', url: 'https://sencium.org/' },
  { label: '生', url: 'https://sheng.sencium.org/', key: 'sheng' },
  { label: '老', url: 'https://lao.sencium.org/', key: 'lao' },
  { label: '病', url: 'https://bing.sencium.org/', key: 'bing' },
  { label: '死', url: 'https://si.sencium.org/', key: 'si' },
  { label: '学堂', url: 'https://senecon.sencium.org/', key: 'senecon' },
  { label: '方法', url: 'https://methods.sencium.org/', key: 'methods' },
];

const CROSS_LINKS = [
  {
    "label": "申椿 · 生活",
    "desc": "回到具体日常与如椿生长",
    "url": "https://sheng.sencium.org/"
  },
  {
    "label": "申椿 · 衰老",
    "desc": "长寿变迁与岁月书影",
    "url": "https://lao.sencium.org/"
  },
  {
    "label": "申椿主站 · 阅读札记",
    "desc": "《形影神》与大化书单",
    "url": "https://sencium.org/notes"
  }
];

function headingText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(headingText).join('');
  if (node && typeof node === 'object' && 'props' in node) {
    return headingText((node as { props?: { children?: ReactNode } }).props?.children);
  }
  return '';
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function PreBlock({ children }: { children?: ReactNode }) {
  const [copied, setCopied] = useState(false);
  const text = headingText(children);
  const handleCopy = () => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };
  return (
    <div className="relative group my-5">
      <button
        type="button"
        onClick={handleCopy}
        className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-mono-tab opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer bg-white/15 text-[#EDECE7] hover:bg-white/25"
      >
        {copied ? <><Check className="w-3 h-3" /> 已复制</> : <><Copy className="w-3 h-3" /> 复制</>}
      </button>
      <pre>{children}</pre>
    </div>
  );
}

function GlobalSearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [idx, setIdx] = useState(0);
  const navigate = useNavigate();

  const results = useMemo(() => {
    const list = CROSS_SITE_INDEX as CrossSiteItem[];
    const q = query.trim().toLowerCase();
    if (!q) return list.slice(0, 12);
    return list
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.siteTitle.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setIdx(0);
    }
  }, [open]);

  useEffect(() => {
    setIdx(0);
  }, [query]);

  const openItem = (item: CrossSiteItem) => {
    onClose();
    if (item.siteKey === 'si' || ARTICLES.some((a) => a.slug === item.slug)) {
      navigate(`/article/${item.slug}`);
    } else {
      window.open(item.url, '_blank', 'noopener,noreferrer');
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowDown' && results.length) {
        e.preventDefault();
        setIdx((i) => (i + 1) % results.length);
      } else if (e.key === 'ArrowUp' && results.length) {
        e.preventDefault();
        setIdx((i) => (i - 1 + results.length) % results.length);
      } else if (e.key === 'Enter' && results[idx]) {
        e.preventDefault();
        openItem(results[idx]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-start justify-center pt-[11vh] px-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl border shadow-2xl overflow-hidden animate-rise bg-[#131A22] border-white/15 text-[#EDECE7]"
      >
        <div className="flex items-center gap-3 px-5 py-3.5 border-b border-white/10">
          <Search className="w-4 h-4 opacity-60 shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索申椿网页群全部文章：如 DID、Bunching、健康经济学、科斯..."
            className="w-full bg-transparent text-[14.5px] focus:outline-none"
          />
          <button type="button" onClick={onClose} className="p-1 opacity-60 hover:opacity-100 cursor-pointer" aria-label="关闭搜索">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto divide-y divide-white/8">
          {results.length === 0 ? (
            <div className="py-10 text-center text-[13.5px] opacity-60">未找到匹配文稿，换个关键词试试</div>
          ) : (
            results.map((item, i) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => openItem(item)}
                onMouseEnter={() => setIdx(i)}
                className={`w-full text-left px-5 py-3.5 flex items-start justify-between gap-3 transition-colors cursor-pointer ${
                  i === idx ? 'bg-white/8' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="font-editorial text-[15px] font-semibold truncate">{item.title}</div>
                  <div className="text-[12.5px] opacity-65 truncate mt-0.5">{item.summary}</div>
                </div>
                <span className="shrink-0 font-mono-tab text-[11px] px-2 py-0.5 rounded-full border border-white/15" style={{ color: '#C96442' }}>
                  {item.siteTitle.replace('申椿 · ', '')}
                </span>
              </button>
            ))
          )}
        </div>

        <div className="px-5 py-2.5 border-t border-white/10 flex items-center justify-between text-[11px] font-mono-tab opacity-55">
          <span>↑↓ 选择 · Enter 打开 · Esc 关闭</span>
          <span>共 {CROSS_SITE_INDEX.length} 篇跨站索引</span>
        </div>
      </div>
    </div>
  );
}

function Header({ onOpenSearch }: { onOpenSearch: () => void }) {
  return (
    <header className="sticky top-0 z-30 backdrop-blur-md border-b bg-[#0B0F14]/90 border-white/10">
      <div className="max-w-[1200px] mx-auto px-6 h-[64px] flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <SenciumMark className="h-6 w-6 transition-transform duration-300 group-hover:scale-105" />
          <span className="font-editorial text-[18px] font-bold">申椿 · 死亡</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1.5 text-[12px]" aria-label="申椿网页群切换">
          {ECOSYSTEM_BAR.map((item) => {
            const active = item.key === 'si';
            return (
              <a
                key={item.label}
                href={item.url}
                className={`px-2.5 py-1 rounded-full transition-all ${
                  active
                    ? 'bg-[#EDECE7] text-[#0B0F14] font-semibold'
                    : 'text-[#9AA1AC] hover:text-[#EDECE7] hover:bg-white/8'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] transition-colors cursor-pointer bg-white/8 text-[#EDECE7] hover:bg-white/15"
            aria-label="全局搜索"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">搜索</span>
            <kbd className="hidden lg:inline font-mono-tab text-[10px] opacity-60">⌘K</kbd>
          </button>
          <a
            href="https://sencium.org/"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-opacity hover:opacity-80 bg-white/10 text-[#EDECE7]"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> 返回主站
          </a>
        </div>
      </div>
    </header>
  );
}

function HomeView() {
  useEffect(() => {
    document.title = '申椿 · 死亡';
  }, []);

  return (
    <>
      <section className="relative overflow-hidden border-b border-white/10">
        <div
          className="pointer-events-none absolute -top-28 -right-24 w-[420px] h-[420px] rounded-full blur-3xl opacity-20"
          style={{ background: 'radial-gradient(circle, #C96442 0%, transparent 70%)' }}
        />
        <div className="max-w-[1200px] mx-auto px-6 pt-14 pb-14 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5 animate-rise">
              <div className="inline-flex items-center gap-2 font-mono-tab text-[12px] tracking-[0.18em] uppercase" style={{ color: '#C96442' }}>
                <span className="w-6 h-[1.5px] inline-block" style={{ backgroundColor: '#C96442' }} />
                MORTALITY & FINITUDE · 纵浪大化
              </div>
              <h1 className="font-editorial text-[28px] sm:text-[36px] font-bold leading-[1.28] tracking-[-0.02em] [text-wrap:balance]">
                纵浪大化，无复独多虑
              </h1>
              <p className="text-[16px] leading-[1.82]" style={{ color: '#9AA1AC' }}>
                直面死亡率、健康不平等与现代医疗边界，在有限之中学会以更轻盈的姿态安顿当下。
              </p>
            </div>
            <div className="lg:col-span-5 animate-rise" style={{ animationDelay: '0.08s' }}>
              <div className="rounded-2xl overflow-hidden aspect-[16/10] border shadow-lg border-white/10">
                <img src="/images/hero.jpg" alt="死亡" className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-8">
          <h2 className="font-editorial text-[24px] font-bold">全部文稿</h2>
          <span className="font-mono-tab text-[12px] opacity-60">阅读全文、公式推导与目录导航</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {ARTICLES.map((art, i) => (
            <Link
              key={art.slug}
              to={`/article/${art.slug}`}
              className="group block text-left rounded-2xl p-6 sm:p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-white/10 hover:border-white/30 animate-rise"
              style={{ backgroundColor: '#131A22', animationDelay: `${Math.min(i * 0.04, 0.3)}s` }}
            >
              <div className="flex items-center justify-between text-[12px] mb-3">
                <span className="font-mono-tab font-medium" style={{ color: '#C96442' }}>死亡</span>
                <span className="font-mono-tab opacity-60 flex items-center gap-2">
                  <span>约 {art.readingMinutes} 分钟</span>
                  <span>·</span>
                  <span>{art.date}</span>
                </span>
              </div>
              <h3 className="font-editorial text-[20px] font-bold leading-snug mb-2.5 group-hover:opacity-85 transition-opacity">{art.title}</h3>
              <p className="text-[13.5px] leading-[1.75]" style={{ color: '#9AA1AC' }}>
                {art.summary}
              </p>
              <div className="mt-4 inline-flex items-center gap-1 text-[13px] font-medium" style={{ color: '#C96442' }}>
                <BookOpen className="w-3.5 h-3.5" /> 阅读全文
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

function ArticleView() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const artIdx = ARTICLES.findIndex((a) => a.slug === slug);
  const article = artIdx >= 0 ? ARTICLES[artIdx] : undefined;
  const prevArticle = artIdx > 0 ? ARTICLES[artIdx - 1] : undefined;
  const nextArticle = artIdx >= 0 && artIdx < ARTICLES.length - 1 ? ARTICLES[artIdx + 1] : undefined;

  const [activeId, setActiveId] = useState('');
  const [progress, setProgress] = useState(0);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  useEffect(() => {
    document.title = article ? `${article.title} · 申椿 · 死亡` : '申椿 · 死亡';
  }, [article]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      setProgress(total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0);

      if (!article?.toc.length) return;
      let current = article.toc[0].id;
      for (const item of article.toc) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= 130) current = item.id;
      }
      setActiveId(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [article]);

  useEffect(() => {
    if (!lightboxSrc) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxSrc(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxSrc]);

  if (!article) {
    return (
      <div className="max-w-[820px] mx-auto px-6 py-24 space-y-4">
        <h1 className="font-editorial text-[28px] font-bold">未找到对应文章</h1>
        <Link to="/" className="inline-flex items-center gap-1.5 text-[14px] underline">
          <ArrowLeft className="w-4 h-4" /> 返回列表
        </Link>
      </div>
    );
  }

  return (
    <>
      {/* Reading Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-[2.5px] z-50 pointer-events-none">
        <div
          className="h-full transition-[width] duration-75"
          style={{ width: `${progress}%`, backgroundColor: '#C96442' }}
        />
      </div>

      {/* Image Lightbox */}
      {lightboxSrc && (
        <div
          onClick={() => setLightboxSrc(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6 cursor-zoom-out"
        >
          <button
            type="button"
            onClick={() => setLightboxSrc(null)}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
            aria-label="关闭大图"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxSrc}
            alt="放大预览"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[88vh] rounded-xl shadow-2xl bg-white"
          />
        </div>
      )}

      <div className="max-w-[1200px] mx-auto px-6 py-12 sm:py-16">
        <div className="mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[13px] opacity-70 hover:opacity-100 transition-opacity"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> 返回死亡目录
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Sticky Left TOC with ScrollSpy */}
          {article.toc.length > 0 && (
            <aside className="hidden lg:block lg:col-span-3 sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pr-3">
              <div className="font-mono-tab text-[11px] uppercase tracking-[0.16em] opacity-55 mb-3">
                目录 · CONTENTS
              </div>
              <ul className="space-y-2 border-l border-white/10 pl-3.5 text-[13px]">
                {article.toc.map((item) => (
                  <li key={item.id} className={item.level === 3 ? 'pl-3' : ''}>
                    <a
                      href={`#${item.id}`}
                      onClick={() => setActiveId(item.id)}
                      className={`block leading-snug transition-all ${
                        activeId === item.id ? 'font-semibold opacity-100 translate-x-0.5' : 'opacity-60 hover:opacity-100'
                      }`}
                      style={activeId === item.id ? { color: '#C96442' } : undefined}
                    >
                      {item.text}
                    </a>
                  </li>
                ))}
              </ul>
            </aside>
          )}

          {/* Main Article Column */}
          <article className={`animate-rise ${article.toc.length > 0 ? 'lg:col-span-9 max-w-[780px]' : 'lg:col-span-10 max-w-[780px]'}`}>
            <header className="pb-8 mb-8 border-b border-white/10 space-y-4">
              <div className="flex flex-wrap items-center gap-3 font-mono-tab text-[12px] tracking-[0.08em]" style={{ color: '#C96442' }}>
                <span>申椿 · 死亡</span>
                <span className="opacity-40">·</span>
                <span>{article.date}</span>
                <span className="opacity-40">·</span>
                <span className="inline-flex items-center gap-1 opacity-80">
                  <Clock className="w-3.5 h-3.5" /> 约 {article.readingMinutes} 分钟（{article.wordCount.toLocaleString()} 字）
                </span>
              </div>
              <h1 className="font-editorial text-[26px] sm:text-[34px] font-bold leading-[1.3] tracking-[-0.015em] [text-wrap:balance]">
                {article.title}
              </h1>
              <p className="text-[15.5px] leading-[1.8]" style={{ color: '#9AA1AC' }}>
                {article.summary}
              </p>
            </header>

            <div className="prose-sencium">
              <Markdown
                remarkPlugins={[remarkGfm, remarkMath]}
                rehypePlugins={[rehypeKatex]}
                components={{
                  h2: ({ children }) => <h2 id={slugifyHeading(headingText(children))}>{children}</h2>,
                  h3: ({ children }) => <h3 id={slugifyHeading(headingText(children))}>{children}</h3>,
                  pre: ({ children }) => <PreBlock>{children}</PreBlock>,
                  img: ({ src, alt, ...rest }) => (
                    <img
                      src={src}
                      alt={alt}
                      {...rest}
                      onClick={() => {
                        if (src && alt !== '公式') setLightboxSrc(src);
                      }}
                    />
                  ),
                  a: ({ href, children, ...rest }) => {
                    const localPrefix = 'https://si.sencium.org/article/';
                    if (href && href.startsWith(localPrefix)) {
                      const targetSlug = href.slice(localPrefix.length);
                      return (
                        <a
                          href={`/article/${targetSlug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(`/article/${targetSlug}`);
                          }}
                          {...rest}
                        >
                          {children}
                        </a>
                      );
                    }
                    return (
                      <a href={href} target="_blank" rel="noreferrer" {...rest}>
                        {children}
                      </a>
                    );
                  },
                }}
              >
                {article.body}
              </Markdown>
            </div>

            {/* Prev / Next Navigation */}
            {(prevArticle || nextArticle) && (
              <nav className="mt-14 pt-8 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4" aria-label="相邻文章">
                {prevArticle ? (
                  <Link
                    to={`/article/${prevArticle.slug}`}
                    className="group rounded-xl p-4 border transition-all hover:-translate-y-0.5 border-white/10 hover:border-white/30"
                    style={{ backgroundColor: '#131A22' }}
                  >
                    <div className="font-mono-tab text-[11px] opacity-60 flex items-center gap-1">
                      <ArrowLeft className="w-3 h-3" /> 上一篇 · {prevArticle.date}
                    </div>
                    <div className="font-editorial text-[15px] font-bold mt-1.5 group-hover:opacity-80">{prevArticle.title}</div>
                  </Link>
                ) : <div />}

                {nextArticle && (
                  <Link
                    to={`/article/${nextArticle.slug}`}
                    className="group rounded-xl p-4 border text-right transition-all hover:-translate-y-0.5 border-white/10 hover:border-white/30"
                    style={{ backgroundColor: '#131A22' }}
                  >
                    <div className="font-mono-tab text-[11px] opacity-60 flex items-center justify-end gap-1">
                      下一篇 · {nextArticle.date} <ArrowRight className="w-3 h-3" />
                    </div>
                    <div className="font-editorial text-[15px] font-bold mt-1.5 group-hover:opacity-80">{nextArticle.title}</div>
                  </Link>
                )}
              </nav>
            )}

            {/* Cross-Subdomain Further Reading */}
            <section className="mt-12 pt-10 border-t border-white/10 space-y-5">
              <div className="font-mono-tab text-[12px] uppercase tracking-[0.16em] opacity-60">
                延伸阅读 · 申椿网页群
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {CROSS_LINKS.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    className="group rounded-xl p-4 border transition-all hover:-translate-y-0.5 border-white/10 hover:border-white/30"
                    style={{ backgroundColor: '#131A22' }}
                  >
                    <div className="font-editorial text-[15px] font-bold flex items-center justify-between gap-2">
                      <span>{link.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" style={{ color: '#C96442' }} />
                    </div>
                    <p className="text-[12.5px] mt-1 leading-relaxed" style={{ color: '#9AA1AC' }}>
                      {link.desc}
                    </p>
                  </a>
                ))}
              </div>
            </section>
          </article>
        </div>
      </div>
    </>
  );
}

export default function App() {
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#0B0F14', color: '#EDECE7' }}>
        <Header onOpenSearch={() => setSearchOpen(true)} />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomeView />} />
            <Route path="/article/:slug" element={<ArticleView />} />
            <Route path="*" element={<HomeView />} />
          </Routes>
        </main>
        <footer className="border-t border-white/10 py-8">
          <div className="max-w-[1200px] mx-auto px-6 flex flex-col sm:flex-row justify-between gap-3 text-[13px] opacity-70">
            <span>申椿 · 死亡 · si.sencium.org</span>
            <a href="https://sencium.org/" className="hover:underline">申椿主站 (sencium.org)</a>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}
