// 断言每个构建产物的 `</html>` 是文档的最后一个非空白内容。
//
// 为什么需要这个：Astro 组件里写在 `</Layout>` 之后的节点会被渲染到 `</html>` 之外，
// 属于无效 HTML，会触发浏览器解析器的重新定位。这类问题在源码里看不出来 ——
// `/search/` 页曾因此有 858 字符的内容落在 `</html>` 之后。
//
// 根因通常是 Layout 缺少 head/scripts 注入点，页面只能往组件外面写。
//
// 用法：node scripts/checks/check-html.mjs

import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const DIST = join(ROOT, 'dist');

// history/ 是只读的旧站归档快照，不参与当前站点构建，也不该被修改
const SKIP_DIRS = new Set(['history', 'pagefind', '_astro']);

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(full, out);
    } else if (entry.name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

const files = walk(DIST);
const violations = [];
const siteUrl = 'https://frees-ling.dev';
const htmlByPath = new Map();
const articleDates = new Map();

for (const file of files) {
  const html = readFileSync(file, 'utf8');
  const index = html.lastIndexOf('</html>');
  const rel = relative(DIST, file);

  // Google ownership proofs are plain-text resources with an .html suffix.
  // Only this exact official file/content pair uses that protocol; all pages
  // still require the complete HTML and metadata checks below.
  if (rel === 'google560aa8c3dc5028e1.html') {
    if (html !== `google-site-verification: ${rel}\n`) {
      violations.push(`${rel}  Google 所有权验证内容不匹配`);
    }
    continue;
  }

  if (index === -1) {
    violations.push(`${rel}  缺少 </html>`);
    continue;
  }

  // Real generated HTML is the boundary: metadata must survive the build.
  const canonical = /<link[^>]*rel="canonical"[^>]*href="([^"]+)"/.exec(
    html,
  )?.[1];
  if (!canonical?.startsWith(`${siteUrl}/`) || /[?#]/.test(canonical)) {
    violations.push(`${rel}  canonical 缺失、跨站或含查询串`);
  }
  if (!/<meta[^>]*name="description"[^>]*content="[^"\s][^"]*"/.test(html)) {
    violations.push(`${rel}  description 为空`);
  }
  if (
    /pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/.test(html)
  ) {
    violations.push(`${rel}  站点/CMP未验收前不得加载广告SDK`);
  }
  const jsonLd =
    /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/.exec(
      html,
    )?.[1];
  try {
    const data = JSON.parse(jsonLd || 'null');
    if (
      !data ||
      data.url !== canonical ||
      !['WebPage', 'BlogPosting'].includes(data['@type'])
    ) {
      violations.push(`${rel}  结构化数据与canonical不一致`);
    }
    if (data?.['@type'] === 'BlogPosting' && canonical) {
      articleDates.set(canonical, Date.parse(data.datePublished));
    }
    if (
      rel.startsWith('blog/') &&
      rel !== 'blog/index.html' &&
      (data?.['@type'] !== 'BlogPosting' ||
        !data.datePublished ||
        !data.author?.name)
    ) {
      violations.push(`${rel}  文章缺少真实作者/发布时间`);
    }
  } catch {
    violations.push(`${rel}  JSON-LD 无法解析`);
  }
  const noindex = /<meta[^>]*name="robots"[^>]*content="noindex, follow"/.test(
    html,
  );
  htmlByPath.set(rel, { html, canonical, noindex });
  if (
    ['search/index.html', '404.html', '404/index.html'].includes(rel) &&
    !noindex
  ) {
    violations.push(`${rel}  搜索或错误页面必须noindex`);
  }

  const trailing = html.slice(index + '</html>'.length).trim();
  if (trailing) {
    violations.push(
      `${rel}  </html> 之后还有 ${trailing.length} 字符：${JSON.stringify(trailing.slice(0, 80))}`,
    );
  }
}

const pageSize = 8;
const feedPages = Math.max(1, Math.ceil(articleDates.size / pageSize));

// 首次访问的入口不能只存在于页脚，且两个推荐链接必须能打开。
const homepage = htmlByPath.get('index.html')?.html ?? '';
const mastheadNav =
  /<nav\b[^>]*\bid="site-nav"[^>]*>([\s\S]*?)<\/nav>/.exec(homepage)?.[1] ?? '';
if (!/<a\b[^>]*\bhref="\/projects\/"[^>]*>\s*作品\s*<\/a>/.test(mastheadNav)) {
  violations.push('index.html  主导航缺少作品入口');
}
const firstVisit =
  /<section\b[^>]*\bdata-first-visit(?=[\s=>])[^>]*>([\s\S]*?)<\/section>/.exec(
    homepage,
  )?.[1] ?? '';
if (
  !firstVisit.includes('href="/projects/"') ||
  !htmlByPath.has(join('projects', 'index.html')) ||
  !firstVisit.includes('href="/blog/new-way-to-ubuntu/"') ||
  !articleDates.has(`${siteUrl}/blog/new-way-to-ubuntu/`)
) {
  violations.push('index.html  首次来访的推荐链接或目标缺失');
}
for (const slug of ['about', 'friends']) {
  const path = join(slug, 'index.html');
  const html = htmlByPath.get(path)?.html ?? '';
  const headings = [...html.matchAll(/<h1\b([^>]*)>\s*([^<]+?)\s*<\/h1>/g)];
  if (
    headings.length !== 1 ||
    /(?:hidden|sr-only|visually-hidden)/.test(headings[0][1])
  ) {
    violations.push(`${path}  应有一个可见的页面标题`);
  }
}
// 从 V2 恢复的真实友链及开往入口必须保留，不应重新引入外部图片请求。
const friendsPage = htmlByPath.get(join('friends', 'index.html'))?.html ?? '';
const friendsMain =
  /<main\b[^>]*>([\s\S]*?)<\/main>/.exec(friendsPage)?.[1] ?? '';
if (
  !/<h1\b[^>]*\bid="friends"[^>]*>/.test(friendsMain) ||
  !friendsMain.includes('href="https://wrye.dev/"') ||
  !friendsMain.includes('Alan Ye') ||
  !friendsMain.includes('href="https://www.travellings.cn/go.html"') ||
  !homepage.includes('href="https://www.travellings.cn/go.html"') ||
  /<img\b[^>]*(?:src|srcset)="https?:/i.test(friendsPage)
) {
  violations.push(
    'friends/index.html  缺少 V2 友链入口、旧锚点或误用了外链图片',
  );
}
for (let page = 2; page <= feedPages; page++) {
  if (
    /\bdata-first-visit(?:[\s=>])/.test(
      htmlByPath.get(join(String(page), 'index.html'))?.html ?? '',
    )
  ) {
    violations.push(`${page}/index.html  首次来访卡仅应在首页出现`);
  }
}

// 从真实的 v2 归档读取旧书签；不预设文章数量。每个旧路径必须指向
// 一个实际构建的公开文章，且不能重复入索引或在关闭 JS 时断链。
const archivedPosts = join(ROOT, 'public', 'history', 'v2', 'posts');
for (const entry of readdirSync(archivedPosts, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const slug = entry.name;
  const path = join('posts', slug, 'index.html');
  const page = htmlByPath.get(path);
  const destination = `/blog/${slug}/`;
  const fallback = /<a\b[^>]*\bid="legacy-article-target"[^>]*>/.exec(
    page?.html ?? '',
  )?.[0];
  if (
    !page?.noindex ||
    page.canonical !== `${siteUrl}${destination}` ||
    !articleDates.has(page.canonical) ||
    !fallback?.includes(`href="${destination}"`)
  ) {
    violations.push(`${path}  旧文章入口缺失或未正确指向公开文章`);
  }
}

if (!htmlByPath.get(join('Drive', 'index.html'))?.noindex) {
  violations.push('Drive/index.html  旧文件管理地址必须保留说明页且 noindex');
}
for (const name of readdirSync(DIST).filter((file) =>
  /^sitemap-\d+\.xml$/.test(file),
)) {
  const sitemap = readFileSync(join(DIST, name), 'utf8');
  if (/<loc>https:\/\/frees-ling\.dev\/(?:posts|Drive)(?:\/|<)/.test(sitemap)) {
    violations.push(`${name}  不应收录旧文章入口或文件管理说明`);
  }
}

// v2 首页就是第一张列表，不另生成 /1/。每页八篇，末页例外。
const feedHref = (number) => (number === 1 ? '/' : `/${number}/`);
const feedArticles = new Set();
let previousDate = Number.POSITIVE_INFINITY;
if (htmlByPath.has(join('1', 'index.html'))) {
  violations.push('1/index.html  第一页只允许保留首页地址');
}
for (let number = 1; number <= feedPages; number++) {
  const href = feedHref(number);
  const path = number === 1 ? 'index.html' : join(String(number), 'index.html');
  const page = htmlByPath.get(path);
  if (page?.canonical !== `${siteUrl}${href}`) {
    violations.push(`${path}  文章列表缺失或 canonical 不正确`);
    continue;
  }
  const cards = [
    ...page.html.matchAll(
      /<article\b[^>]*>\s*<h2\b[^>]*>\s*<a\b[^>]*\bhref="([^"]+)"/g,
    ),
  ];
  if (
    cards.length !==
    Math.min(pageSize, articleDates.size - (number - 1) * pageSize)
  ) {
    violations.push(`${path}  文章分页条目数量错误`);
  }
  for (const [, target] of cards) {
    const date = articleDates.get(`${siteUrl}${target}`);
    if (
      !Number.isFinite(date) ||
      date > previousDate ||
      feedArticles.has(target)
    ) {
      violations.push(
        `${path}  重复文章、非公开文章或发布时间顺序错误：${target}`,
      );
    }
    previousDate = date;
    feedArticles.add(target);
  }
  const nav =
    /<nav\b[^>]*\bclass="pagination"[^>]*>([\s\S]*?)<\/nav>/.exec(
      page.html,
    )?.[1] ?? '';
  const links = nav.match(/<a\b[^>]*>/g) ?? [];
  for (const [rel, expected] of [
    ['prev', number > 1 ? feedHref(number - 1) : undefined],
    ['next', number < feedPages ? feedHref(number + 1) : undefined],
  ]) {
    const link = links.find((anchor) => anchor.includes(`rel="${rel}"`));
    const actual = /\bhref="([^"]+)"/.exec(link ?? '')?.[1];
    if (actual !== expected)
      violations.push(`${path}  文章分页 ${rel} 链接错误`);
  }
}
if (feedArticles.size !== articleDates.size) {
  violations.push('分页列表没有覆盖全部公开文章');
}

if (violations.length) {
  console.error(`\n✗ HTML 结构检查失败（${violations.length} 个文件）：\n`);
  for (const v of violations) console.error(`  ${v}`);
  console.error(
    '\n提示：页面里可能有节点写在了 </Layout> 之后。' +
      '应改用 <Fragment slot="head"> 或 <Fragment slot="scripts">。\n',
  );
  process.exit(1);
}

console.log(`\n✓ HTML 结构检查通过（${files.length} 个文件）\n`);
