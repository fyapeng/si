import { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, Search, X } from 'lucide-react';
import { SenciumMark } from './components/SenciumMark';
import hallIndex from './halls.json';
import issue from './issue.json';
import legacySlugs from './legacySlugs.json';
import './magazine.css';
import { MagazineSection } from './components/MagazineSection';

const baseUrl = (key: string) => 'https://' + key + '.sencium.org/';
const hallUrl = (key: string, path = '') => (key === issue.key ? '/' : baseUrl(key)) + path;
const topics = [
  { key: 'lao', title: '阿尔茨海默与照护', path: 'topics' },
  { key: 'bing', title: '人体系统疾病图谱', path: 'topics' },
  { key: 'bing', title: '医学资料查询', path: 'manual' },
  { key: 'si', title: '死亡教育四堂课', path: 'topics' },
];
const entries = hallIndex.flatMap(hall => [
  { key: hall.key, title: hall.feature, path: '#feature', words: hall.keywords.slice(0, 4).join(' ') },
  { key: hall.key, title: hall.reading, path: '#reading', words: hall.keywords[4] },
  ...topics.filter(topic => topic.key === hall.key).map(topic => ({ ...topic, words: '' })),
].map(entry => ({ ...entry, char: hall.char, name: hall.name })));

function Header() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const openContents = () => {
    setQuery('');
    if (!dialog.current?.open) dialog.current?.showModal();
    dialog.current?.querySelector('input')?.focus();
  };
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else openContents();
      }
    };
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, []);
  const needle = query.trim().toLowerCase();
  const results = entries.filter(row => [row.name, row.char, row.title, row.words].join(' ').toLowerCase().includes(needle));
  return <>
    <a className="skip-mag" href="#main">跳至正文</a>
    <header className="hall-header"><div className="hall-bar">
      <a className="hall-brand" href="/"><SenciumMark className="hall-mark" /><span>申椿 · {issue.name}</span></a>
      <nav className="hall-nav" aria-label="四厅切换">{hallIndex.map(hall =>
        <a key={hall.key} href={hallUrl(hall.key)} aria-current={hall.key === issue.key ? 'page' : undefined}>{hall.char}</a>
      )}</nav>
      <div className="hall-actions"><button onClick={openContents} aria-label="搜索四厅" title="搜索四厅（Ctrl / ⌘ K）"><Search size={17} /><span>搜索</span></button><a href="https://sencium.org/"><ArrowLeft size={15} />返回主站</a></div>
    </div></header>
    <dialog className="index-dialog" ref={dialog} aria-labelledby="search-label" onClick={e => { if (e.target === dialog.current) dialog.current?.close(); }}>
      <div className="index-inside"><div className="index-head"><h2 id="search-label">四厅目录</h2><button onClick={() => dialog.current?.close()} aria-label="关闭目录"><X /></button></div>
      <label className="index-input"><Search size={18} /><input type="search" aria-label="搜索四厅选题" placeholder="搜作品、作者或选题" value={query} onChange={e => setQuery(e.target.value)} /></label>
      <ul>{results.map(row => <li key={row.key + row.path}><a href={hallUrl(row.key,row.path)} onClick={() => dialog.current?.close()}><span>{row.char}</span><strong>{row.title}</strong><ArrowRight size={15}/></a></li>)}</ul>
      {!results.length && <p role="status">四厅里还没有这个选题。</p>}</div>
    </dialog>
  </>;
}

function Home() {
  const zoom = useRef<HTMLDialogElement>(null);
  const readingImage = 'readImage' in issue ? String(issue.readImage) : '';
  const readingAlt = 'readAlt' in issue ? String(issue.readAlt) : '';
  const extras = topics.filter(topic => topic.key === issue.key);
  const position = hallIndex.findIndex(hall => hall.key === issue.key);
  const next = hallIndex[(position + 1) % hallIndex.length];
  return <main id="main" className="hall-sheet">
    <article>
      <div className="folio-line"><span>生老病死 <i>/</i> {issue.folio}</span><time dateTime="2026-12">十二月选读 <i>/</i> 2026</time></div>
      <header className="mag-cover">
        <div className="cover-copy"><span className="cover-kind">{issue.type}</span>
          <h1>{issue.lines.map(line => <span key={line}>{line}</span>)}</h1>
          <p className="cover-deck">{issue.deck}</p>
          <a className="read-feature" href="#feature">读本篇 <ArrowDown size={15}/></a>
        </div>
        <figure className="cover-figure">
          <button className="art-stage" type="button" onClick={() => zoom.current?.showModal()} aria-label={'放大' + issue.work}>
            <img src={'/images/' + issue.image + '.webp'} alt={issue.alt} fetchPriority="high"/>
            <span className="zoom-sign" aria-hidden="true"><Maximize2 size={16}/></span>
          </button>
          <figcaption><span>{issue.author} <i>/</i> {issue.work}</span><span>{issue.date}</span></figcaption>
        </figure>
      </header>
      <section id="feature" className="feature-spread" aria-labelledby="feature-title">
        <div className="feature-margin"><span className="section-label">图版旁注</span><p>{issue.look}</p><a href={issue.url}>图版出处 <ArrowUpRight size={14}/></a></div>
        <div className="feature-text"><h2 id="feature-title">{issue.heading}</h2>{issue.body.map(p => <p key={p}>{p}</p>)}</div>
      </section>
    </article>
    <section id="reading" className="companion" aria-labelledby="reading-title">
      <div className="reading-art"><span className="section-label">{issue.readingType}</span>
      {readingImage ? <figure><img src={'/images/' + readingImage + '.webp'} alt={readingAlt} loading="lazy"/><figcaption>{issue.by} · 大都会艺术博物馆</figcaption></figure>
        : issue.quote ? <div><blockquote>{issue.quote}</blockquote><cite>{issue.by}</cite></div>
        : <div><span className="original-title" lang="en">Notes on<br/><em>Nursing</em></span><cite>{issue.by}</cite></div>}
      </div>
      <div className="reading-copy"><h2 id="reading-title">{issue.readingTitle}</h2>{issue.reading.map(p => <p key={p}>{p}</p>)}<a className="source-link" href={issue.readUrl}>{issue.readLabel}<ArrowUpRight size={15}/></a></div>
    </section>
    {extras.length > 0 && <nav className="hall-extra" aria-label="常设专题"><span className="section-label">常设专题</span>{extras.map(t => <a key={t.path} href={'/' + t.path}>{t.title}<ArrowRight size={15}/></a>)}</nav>}
    <footer className="next-hall"><span>申椿 · 生老病死</span><a href={hallUrl(next.key)}>翻到{next.char}厅 <ArrowRight size={16}/></a></footer>
    <dialog ref={zoom} className="image-dialog" aria-label={issue.work + '全图'} onClick={e => { if(e.target === zoom.current) zoom.current?.close(); }}>
      <button className="close-image" aria-label="关闭全图" onClick={() => zoom.current?.close()}><X size={21}/></button>
      <img src={'/images/' + issue.image + '.webp'} alt={issue.alt}/><p>{issue.work} · {issue.medium} · {issue.collection}</p>
    </dialog>
  </main>;
}

function LegacyArticle() {
  const {slug = ''} = useParams();
  const link = useRef<HTMLAnchorElement>(null);
  const published = legacySlugs.includes(slug);
  useEffect(() => {
    if (!published) return;
    const frame = requestAnimationFrame(() => { if (link.current) window.location.replace(link.current.href); });
    return () => cancelAnimationFrame(frame);
  }, [published, slug]);
  return <main id="main" className="hall-sheet legacy">{published
    ? <a ref={link} href={'https://sencium.org/notes/' + encodeURIComponent(slug) + location.search + location.hash}>在主站随笔中阅读原文 →</a>
    : <a href="/">返回{issue.char}厅 →</a>}</main>;
}

function Pages() {
  const {pathname, hash} = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [pathname, hash]);
  return <div className={'magazine mag-' + issue.key}><Header/><Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/topics" element={<main id="main" className="hall-sheet hall-topics"><a href="/">← 返回死厅</a><MagazineSection/></main>}/>
    <Route path="/article/:slug" element={<LegacyArticle/>}/>
    <Route path="*" element={<main id="main" className="hall-sheet legacy"><p>此页未收录。</p><a href="/">返回{issue.char}厅 →</a></main>}/>
  </Routes></div>;
}

export default function MagazineApp() { return <BrowserRouter><Pages/></BrowserRouter>; }
