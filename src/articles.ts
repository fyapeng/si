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

const META: Array<{ slug: string; title: string; date: string; summary: string }> = [
  {
    "slug": "2026-11-29-health-economics-thirty-years",
    "title": "如此健康三十年：健康经济学的发展",
    "date": "2026-11-29",
    "summary": "以三十余年学科史为纵轴，串联 Arrow、Grossman、可信度革命、市场设计、中国医改以及医疗 AI 与 GLP-1 等前沿议题。"
  },
  {
    "slug": "2026-02-08-how-to-read-a-book-list",
    "title": "如何阅读一本书：值得投入时间精读的经典书单",
    "date": "2026-02-08",
    "summary": "结合《如何阅读一本书》的四重阅读层次，整理一份跨越社科与人文、值得整块时间精读的经典书单。"
  },
  {
    "slug": "2025-03-15-determinants-of-mortality",
    "title": "死亡率的决定因素（JEP 综述）",
    "date": "2025-03-15",
    "summary": "精读 JEP 死亡率决定因素综述：跨百年与跨国视角下，收入、公共卫生、医疗技术与行为习惯如何共同改写寿命。"
  }
];

export const ARTICLES: ArticleMeta[] = META.map((item) => {
  const key = `./content/${item.slug}.md`;
  const body = stripFrontmatter(rawModules[key] || '');
  return { ...item, body, toc: extractToc(body) };
});
