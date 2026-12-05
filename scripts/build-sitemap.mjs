import { readFile, writeFile } from 'node:fs/promises';

const read = (path) => readFile(path, 'utf8');
const origin = 'https://' + (await read('CNAME')).trim();
const issue = JSON.parse(await read('src/issue.json'));
const retired = JSON.parse(await read('src/legacySlugs.json'));
const routes = ['/', ...process.argv.slice(2)];
const topicLabels = { lao: '阿尔茨海默与照护', bing: '人体系统疾病图谱', si: '死亡教育四堂课' };
if (topicLabels[issue.key]) routes.push('/topics');

const home = await read('dist/index.html');
for (const route of routes.slice(1)) {
  const label = route === '/manual' ? '医学资料查询' : topicLabels[issue.key];
  const title = label + ' · 申椿' + issue.name;
  const page = home.replace(/<title>[^<]*<\/title>/, '<title>' + title + '</title>')
    .replace(/(<meta property="og:title" content=")[^"]*/, '$1' + title)
    .replace(/(<meta (?:property="og:description"|name="description") content=")[^"]*/g, '$1' + label)
    .replaceAll(origin + '/"', origin + route + '"');
  await writeFile('dist' + route + '.html', page);
}
const entries = routes.map(path => '  <url><loc>' + origin + path + '</loc></url>');
await writeFile('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + entries.join('\n') + '\n</urlset>\n');
await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n');
await writeFile('dist/_redirects', retired.map(slug => '/article/' + encodeURIComponent(slug) + ' https://sencium.org/notes/' + encodeURIComponent(slug) + ' 301').join('\n') + '\n');
