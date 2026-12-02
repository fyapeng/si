export interface TocItem {
  id: string;
  level: 2 | 3;
  text: string;
}

export interface ArticleMeta {
  slug: string;
  title: string;
  date: string;
  summary: string;
  body: string;
  toc: TocItem[];
  wordCount: number;
  readingMinutes: number;
}

const rawModules = import.meta.glob('./content/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

function stripFrontmatter(raw: string) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  return m ? m[2].trim() : raw;
}

export function slugifyHeading(text: string): string {
  return text.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-');
}

function extractToc(md: string): TocItem[] {
  const items: TocItem[] = [];
  for (const line of md.split(/\r?\n/)) {
    const m = line.match(/^(#{2,3})\s+(.+)$/);
    if (!m) continue;
    const level = m[1].length as 2 | 3;
    const text = m[2].replace(/[*_`]/g, '').trim();
    items.push({ id: slugifyHeading(text), level, text });
  }
  return items;
}

function countWords(md: string): number {
  const clean = md.replace(/[#>*`$\[\]()!|_-]/g, ' ').replace(/\s+/g, '');
  return clean.length;
}

const META: Array<{ slug: string; title: string; date: string; summary: string }> = [
  {
    "slug": "2026-11-29-health-economics-thirty-years",
    "title": "如此健康三十年：健康经济学的发展",
    "date": "2026-11-29",
    "summary": "如此健康三十年：健康经济学的发展"
  },
  {
    "slug": "2026-02-08-how-to-read-a-book-list",
    "title": "如何阅读一本书：值得投入时间精读的经典书单",
    "date": "2026-02-08",
    "summary": "如何阅读一本书：值得投入时间精读的经典书单"
  },
  {
    "slug": "2025-03-15-determinants-of-mortality",
    "title": "死亡率的决定因素（JEP 综述）",
    "date": "2025-03-15",
    "summary": "死亡率的决定因素（JEP 综述）"
  }
];

export const ARTICLES: ArticleMeta[] = META.map((item) => {
  const key = `./content/${item.slug}.md`;
  const body = stripFrontmatter(rawModules[key] || '');
  const wordCount = countWords(body);
  const readingMinutes = Math.max(2, Math.round(wordCount / 420));
  return { ...item, body, toc: extractToc(body), wordCount, readingMinutes };
});
