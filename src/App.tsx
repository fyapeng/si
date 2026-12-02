import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, BookOpen, X } from 'lucide-react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { SenciumMark } from './components/SenciumMark';
import { ARTICLES, type ArticleMeta } from './articles';

export default function App() {
  const [active, setActive] = useState<ArticleMeta | null>(null);

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#0B0F14', color: '#EDECE7' }}>
      <header className="sticky top-0 z-30 backdrop-blur-md border-b bg-[#0B0F14]/88 border-white/10">
        <div className="max-w-[1200px] mx-auto px-6 h-[70px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <SenciumMark className="h-7 w-7" />
            <div className="flex items-baseline gap-2">
              <span className="font-editorial text-[19px] font-bold">申椿 · 死亡</span>
              <span className="font-mono-tab text-[12px] opacity-55 hidden sm:inline">si.sencium.org</span>
            </div>
          </div>
          <a
            href="https://sencium.org/"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[13px] font-medium transition-opacity hover:opacity-80 bg-white/10 text-[#EDECE7]"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> 返回申椿主站
          </a>
        </div>
      </header>

      <main className="flex-1">
        {/* Tailored Theme Hero */}
        <section className="max-w-[1200px] mx-auto px-6 pt-14 pb-14 border-b border-white/10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="font-mono-tab text-[12px] tracking-[0.18em] uppercase" style={{ color: '#C96442' }}>
                MORTALITY & FINITUDE · 纵浪大化
              </div>
              <h1 className="font-editorial text-[36px] sm:text-[50px] font-bold leading-[1.18] tracking-[-0.02em]">
                纵浪大化，无复独多虑
              </h1>
              <p className="text-[16px] leading-[1.82]" style={{ color: '#9AA1AC' }}>
                直面死亡率、健康不平等与现代医疗边界，在有限之中学会以更轻盈的姿态安顿当下。
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden aspect-[16/10] border border-white/10">
                <img src="/images/hero.jpg" alt="死亡" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>
        </section>

        {/* Full-Text Article Archive */}
        <section className="max-w-[1200px] mx-auto px-6 py-16">
          <div className="flex items-baseline justify-between mb-8">
            <h2 className="font-editorial text-[26px] font-bold">收录文稿（{ARTICLES.length} 篇）</h2>
            <span className="font-mono-tab text-[12px] opacity-60">点击任意条目阅读完整图文与公式</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {ARTICLES.map((art) => (
              <button
                key={art.slug}
                type="button"
                onClick={() => setActive(art)}
                className="text-left rounded-2xl p-6 sm:p-7 transition-all cursor-pointer border border-white/10 hover:border-white/30"
                style={{ backgroundColor: '#131A22' }}
              >
                <div className="flex items-center justify-between text-[12px] mb-3">
                  <span className="font-mono-tab" style={{ color: '#C96442' }}>死亡</span>
                  <span className="font-mono-tab opacity-60">{art.date}</span>
                </div>
                <h3 className="font-editorial text-[20px] font-bold leading-snug mb-2.5">{art.title}</h3>
                <p className="text-[13.5px] leading-[1.75]" style={{ color: '#9AA1AC' }}>
                  {art.excerpt}
                </p>
                <div className="mt-4 inline-flex items-center gap-1 text-[13px] font-medium" style={{ color: '#C96442' }}>
                  <BookOpen className="w-3.5 h-3.5" /> 阅读全文 <ArrowUpRight className="w-3.5 h-3.5" />
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>

      {/* Full Markdown + KaTeX Reader Modal */}
      {active && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex justify-center overflow-y-auto p-4 sm:p-8"
          onClick={() => setActive(null)}
        >
          <article
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[820px] rounded-2xl p-6 sm:p-12 my-auto shadow-2xl border border-white/12"
            style={{ backgroundColor: '#0B0F14', color: '#EDECE7' }}
          >
            <div className="flex items-start justify-between gap-4 pb-6 mb-6 border-b border-white/10">
              <div className="space-y-2">
                <div className="font-mono-tab text-[12px]" style={{ color: '#C96442' }}>
                  申椿 · 死亡 · {active.date}
                </div>
                <h2 className="font-editorial text-[26px] sm:text-[32px] font-bold leading-snug">
                  {active.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActive(null)}
                aria-label="关闭阅读"
                className="p-2 rounded-full hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="prose-sencium">
              <Markdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
                {active.body}
              </Markdown>
            </div>
          </article>
        </div>
      )}

      <footer className="border-t border-white/10 py-8">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col sm:flex-row justify-between gap-3 text-[13px] opacity-70">
          <span>申椿 · 死亡 · si.sencium.org</span>
          <a href="https://sencium.org/" className="hover:underline">申椿主站 (sencium.org)</a>
        </div>
      </footer>
    </div>
  );
}
