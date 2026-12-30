import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { installGoogleTag } from './install-google-tag.mjs';
import { renderInline } from './markdown-inline.mjs';
import { buildServicePages } from './build-service-pages.mjs';
import { buildSocialPages } from './build-social-pages.mjs';
import { articleImage, imageMetadata, checkArticleImageFile, validateArticleImage } from './article-images.mjs';

const root = process.cwd();
const siteUrl = 'https://www.itingcomms.com';
const likesOrigin = 'https://iting-article-likes.donghyun-ku.workers.dev';
if (likesOrigin && !/^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev$/.test(likesOrigin)) throw new Error('Invalid article likes Worker origin');
const contentDir = path.join(root, 'content', 'blog');
const englishContentDir = path.join(contentDir, 'en');
const draftDir = path.join(contentDir, 'drafts');
const reviewFlag = process.argv.includes('--include-drafts');
const outputArg = process.argv.indexOf('--output-root');
const outputRoot = outputArg >= 0 ? path.resolve(process.argv[outputArg + 1] || '') : root;
if (outputArg >= 0 && !process.argv[outputArg + 1]) throw new Error('--output-root requires a directory');
const manifestPath = path.join(outputRoot, '.generated-blog.json');

const categories = [
  { name: '회사 소식', enName: 'Company News', slug: 'company-news', description: '아이팅커뮤니케이션즈의 공지와 업데이트', enDescription: 'News and updates from ITING Communications' },
  { name: 'GEO', enName: 'GEO', slug: 'geo', description: '생성형 엔진 최적화와 AI 답변 관측 방법', enDescription: 'Methods for generative engine optimization and observing AI answers' },
  { name: 'AX', enName: 'AX', slug: 'ax', description: '업무와 고객 경험을 바꾸는 AI 전환 사례와 방법', enDescription: 'Approaches to AI transformation in work and customer experience' },
  { name: 'AI 동향', enName: 'AI Trends', slug: 'ai-trends', description: '확인 가능한 출처를 바탕으로 정리한 AI 동향', enDescription: 'AI trends explained with verifiable sources' },
];
const allowedCategories = new Set(categories.map(({ name }) => name));
const allowedEnglishCategories = new Set(categories.map(({ enName }) => enName));

const escapeHtml = (value = '') => String(value)
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;');

const inline = renderInline;

function parseFrontMatter(source, filename) {
  const lines = source.replaceAll('\r\n', '\n').split('\n');
  if (lines[0] !== '---') throw new Error(`${filename}: front matter must start with ---`);
  const end = lines.indexOf('---', 1);
  if (end < 0) throw new Error(`${filename}: front matter is not closed`);
  const meta = { sources: [] };
  let activeList = null;
  for (const line of lines.slice(1, end)) {
    const listMatch = line.match(/^\s*-\s+(.+)$/);
    if (listMatch && activeList) {
      meta[activeList].push(listMatch[1].trim());
      continue;
    }
    const pair = line.match(/^([a-z_]+):\s*(.*)$/i);
    if (!pair) continue;
    const [, key, raw] = pair;
    const value = raw.trim().replace(/^(?:["'])(.*)(?:["'])$/, '$1');
    if (key === 'sources') {
      activeList = 'sources';
      continue;
    }
    activeList = null;
    meta[key] = value;
  }
  return { meta, body: lines.slice(end + 1).join('\n').trim(), filename };
}

function validateArticle(article, { draft = false, categoryNames = allowedCategories } = {}) {
  const { meta, body, filename } = article;
  const required = draft
    ? ['title', 'slug', 'category', 'description', 'author']
    : ['title', 'slug', 'category', 'description', 'author', 'published'];
  for (const key of required) if (!meta[key]) throw new Error(`${filename}: ${key} is required`);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(meta.slug)) throw new Error(`${filename}: slug must be lowercase kebab-case`);
  if (!categoryNames.has(meta.category)) throw new Error(`${filename}: unsupported category ${meta.category}`);
  for (const key of ['published', 'updated']) {
    if (meta[key] && !/^\d{4}-\d{2}-\d{2}$/.test(meta[key])) throw new Error(`${filename}: ${key} must use YYYY-MM-DD`);
  }
  if (meta.updated && meta.published && meta.updated < meta.published) throw new Error(`${filename}: updated cannot precede published`);
  if (!draft && meta.published > new Date().toISOString().slice(0, 10)) throw new Error(`${filename}: future publication dates are not supported`);
  if (!body) throw new Error(`${filename}: body is empty`);
  validateArticleImage(meta, filename);
  for (const source of meta.sources) {
    if (!/^.+\s\|\shttps?:\/\/.+/.test(source)) throw new Error(`${filename}: sources must use "title | https://..."`);
  }
}

function renderMarkdown(markdown, { tables = false, citations = [], citationPrefix } = {}) {
  const formatInline = (value) => inline(value, { citations, citationPrefix });
  const lines = markdown.split('\n');
  const output = [];
  let paragraph = [];
  let list = [];
  let listType = null;
  const flushParagraph = () => {
    if (!paragraph.length) return;
    output.push(`<p>${formatInline(paragraph.join(' '))}</p>`);
    paragraph = [];
  };
  const flushList = () => {
    if (!list.length) return;
    const tag = listType === 'ol' ? 'ol' : 'ul';
    output.push(`<${tag}>${list.map((item) => `<li>${formatInline(item)}</li>`).join('')}</${tag}>`);
    list = [];
    listType = null;
  };
  const tableCells = (line) => {
    const trimmed = line?.trim() ?? '';
    return trimmed.startsWith('|') && trimmed.endsWith('|')
      ? trimmed.slice(1, -1).split('|').map((cell) => cell.trim())
      : null;
  };
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const headers = tables && tableCells(line);
    const separator = headers && tableCells(lines[i + 1]);
    if (headers?.length > 1 && separator?.length === headers.length && separator.every((cell) => /^:?-{3,}:?$/.test(cell))) {
      const row = (cells, heading = false) => '<tr>' + cells.map((cell, j) => {
        const tag = heading || j === 0 ? 'th' : 'td';
        const scope = heading ? ' scope="col"' : (j === 0 ? ' scope="row"' : '');
        return `<${tag}${scope}>${formatInline(cell)}</${tag}>`;
      }).join('') + '</tr>';
      const rows = [];
      let j = i + 2;
      for (; j < lines.length; j += 1) {
        const cells = tableCells(lines[j]);
        if (cells?.length !== headers.length) break;
        rows.push(row(cells));
      }
      if (rows.length) {
        flushParagraph(); flushList();
        output.push(`<div class="article-table" tabindex="0"><table><thead>${row(headers, true)}</thead><tbody>${rows.join('')}</tbody></table></div>`);
        i = j - 1;
        continue;
      }
    }
    if (!line.trim()) { flushParagraph(); flushList(); continue; }
    const heading = line.match(/^(#{2,3})\s+(.+)$/);
    if (heading) { flushParagraph(); flushList(); const level = heading[1].length; output.push(`<h${level}>${formatInline(heading[2])}</h${level}>`); continue; }
    const bullet = line.match(/^[-*]\s+(.+)$/);
    const ordered = line.match(/^\d+\.\s+(.+)$/);
    if (bullet || ordered) {
      flushParagraph();
      const nextType = ordered ? 'ol' : 'ul';
      if (list.length && listType !== nextType) flushList();
      listType = nextType;
      list.push((ordered || bullet)[1]);
      continue;
    }
    const quote = line.match(/^>\s?(.+)$/);
    if (quote) { flushParagraph(); flushList(); output.push(`<blockquote>${formatInline(quote[1])}</blockquote>`); continue; }
    if (/^#\s+/.test(line)) continue;
    paragraph.push(line.trim());
  }
  flushParagraph(); flushList();
  return output.join('\n');
}

function siteHeader(locale = 'ko', alternatePath = '') {
  const english = locale === 'en';
  const prefix = english ? '/en' : '';
  const languageHref = alternatePath || (english ? '/' : '/en/');
  return `<header class="site-header"><div class="container header-inner"><a class="brand" href="${prefix}/"><img src="/assets/logo.png" alt="${english ? 'ITING Communications logo' : '아이팅커뮤니케이션즈 로고'}" width="40" height="40"><span class="brand-name">ITING Communications</span></a><nav class="primary-nav" aria-label="Primary"><a href="${prefix}/services/">${english ? 'Services' : '서비스'}</a><a href="${prefix}/about/">${english ? 'About' : '회사 소개'}</a><a href="${prefix}/#packages">${english ? 'Packages' : '패키지'}</a><a href="${prefix}/blog/">${english ? 'Insights' : '인사이트'}</a><a href="${prefix}/#contact">${english ? 'Contact' : '문의'}</a></nav><div class="header-actions"><a class="lang-toggle" href="${languageHref}" hreflang="${english ? 'ko' : 'en'}" lang="${english ? 'ko' : 'en'}" aria-label="${english ? '이 페이지를 한국어로 보기' : 'View this page in English'}">${english ? 'KO' : 'EN'}</a></div></div></header>`;
}

function siteFooter(locale = 'ko') {
  const english = locale === 'en';
  return `<footer class="site-footer"><div class="footer-bottom container"><p>© 2026 ITING Communications Inc.</p><p><a href="${english ? '/en/privacy.html' : '/privacy.html'}">${english ? 'Privacy Policy' : '개인정보처리방침'}</a> · <a href="${english ? '/en/terms.html' : '/terms.html'}">${english ? 'Terms of Use' : '이용약관'}</a> · <a class="venture-certificate-link" href="${english ? '/en' : ''}/about/#venture-enterprise">${english ? 'Venture Enterprise Certificate No. 20261209030071 (Valid Dec 9, 2026–Dec 8, 2029)' : '벤처기업 발급번호 제 20261209030071 호 (유효기간 2026.12.09~2029.12.08)'}</a></p></div></footer>`;
}

const articlePath = (article, locale = 'ko') => {
  const prefix = locale === 'en' ? '/en' : '';
  return article.isDraft ? `${prefix}/blog/review/${article.meta.slug}/` : `${prefix}/blog/${article.meta.slug}/`;
};

function articleActions(locale, canonical, slug) {
  const english = locale === 'en';
  return `<section class="article-actions" aria-label="${english ? 'Article feedback and sharing' : '글 평가 및 공유'}" data-article-actions hidden${likesOrigin ? ` data-likes-url="${likesOrigin}/v1/likes/${slug}"` : ''}>
    <div class="article-actions-row">
      <div class="article-actions-group" role="group" aria-labelledby="article-vote-label">
        <span id="article-vote-label">${english ? 'Was this article helpful?' : '이 글이 도움이 되었나요?'}</span>
        <button type="button" data-article-vote="up" aria-pressed="false"><span aria-hidden="true">👍</span> ${english ? 'Helpful' : '도움 됐어요'} <span data-article-count hidden></span></button>
      </div>
      <div class="article-actions-group" role="group" aria-label="${english ? 'Share this article' : '이 글 공유하기'}">
        <button type="button" data-article-share hidden>${english ? 'Share' : '공유하기'}</button>
        <button type="button" data-article-copy>${english ? 'Copy link' : '링크 복사'}</button>
      </div>
    </div>
    <label class="article-link-fallback" data-article-link-fallback hidden>
      ${english ? 'Article link' : '원문 링크'}
      <input type="url" readonly value="${escapeHtml(canonical)}">
    </label>
    <p class="article-actions-status" role="status"></p>
  </section><script src="/js/article-actions.js?v=3" defer></script>`;
}

function articlePage(article, locale = 'ko') {
  const { meta, body, isDraft } = article;
  const english = locale === 'en';
  const canonical = `${siteUrl}${english ? '/en' : ''}/blog/${meta.slug}/`;
  const koreanUrl = `${siteUrl}/blog/${meta.slug}/`;
  const englishUrl = `${siteUrl}/en/blog/${meta.slug}/`;
  const modified = meta.updated || meta.published;
  const sources = meta.sources.map((entry) => {
    const [label, url] = entry.split(/\s\|\s/, 2);
    return `<li><a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a></li>`;
  }).join('');
  const schema = isDraft ? '' : `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: meta.title,
    description: meta.description, datePublished: meta.published, dateModified: modified,
    inLanguage: english ? 'en' : 'ko-KR', mainEntityOfPage: canonical,
    ...(meta.image ? { image: { '@type': 'ImageObject', url: `${siteUrl}${meta.image}`, width: Number(meta.image_width), height: Number(meta.image_height), caption: meta.image_caption } } : {}),
    author: { '@type': 'Organization', '@id': `${siteUrl}/#organization`, name: meta.author, url: `${siteUrl}/about/` },
    publisher: { '@type': 'Organization', '@id': `${siteUrl}/#organization`, name: 'ITING Communications', logo: { '@type': 'ImageObject', url: `${siteUrl}/assets/logo.png` } },
  }).replaceAll('<', '\\u003c')}</script>`;
  const robots = isDraft ? 'noindex,nofollow,noarchive' : 'index,follow,max-snippet:-1,max-image-preview:large';
  const canonicalLink = isDraft ? '' : `<link rel="canonical" href="${canonical}">`;
  const articleMeta = isDraft
    ? `<span class="review-badge">${english ? 'Review draft · Do not publish' : '검토용 초안 · 공개 금지'}</span>`
    : `<time datetime="${meta.published}">${meta.published}</time>${meta.updated ? `<span>${english ? 'Updated' : '업데이트'} <time datetime="${meta.updated}">${meta.updated}</time></span>` : ''}`;
  const alternates = isDraft ? '' : `<link rel="alternate" hreflang="ko" href="${koreanUrl}"><link rel="alternate" hreflang="en" href="${englishUrl}"><link rel="alternate" hreflang="x-default" href="${koreanUrl}">`;
  return `<!doctype html><html lang="${english ? 'en' : 'ko'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#02103a"><title>${escapeHtml(meta.title)} | ITING Insights</title><meta name="description" content="${escapeHtml(meta.description)}"><meta name="author" content="${escapeHtml(meta.author)}"><meta name="robots" content="${robots}">${canonicalLink}${alternates}<link rel="alternate" type="application/rss+xml" title="ITING Insights" href="${english ? '/en/feed.xml' : '/feed.xml'}"><meta property="og:type" content="article"><meta property="og:site_name" content="ITING Communications"><meta property="og:locale" content="${english ? 'en_US' : 'ko_KR'}"><meta property="og:title" content="${escapeHtml(meta.title)}"><meta property="og:description" content="${escapeHtml(meta.description)}">${imageMetadata(meta, siteUrl)}${isDraft ? '' : `<meta property="og:url" content="${canonical}"><meta property="article:published_time" content="${meta.published}"><meta property="article:modified_time" content="${modified}">`}<meta property="article:section" content="${escapeHtml(meta.category)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:site" content="@Itingcomms"><link rel="icon" href="/favicon.png"><link rel="stylesheet" href="/css/styles.css">${schema}</head><body>${siteHeader(locale, english ? `/blog/${meta.slug}/` : `/en/blog/${meta.slug}/`)}<main class="article container"><a class="svc-link" href="${english ? '/en/blog/' : '/blog/'}">← ${english ? 'Insights' : '인사이트'}</a><p class="kicker">${escapeHtml(meta.category)}</p><h1>${escapeHtml(meta.title)}</h1><p class="article-dek">${escapeHtml(meta.description)}</p><div class="blog-meta"><span>${escapeHtml(meta.author)}</span>${articleMeta}</div>${articleImage(meta, { hero: true })}<article class="article-body">${renderMarkdown(body, { tables: meta.tables === "true", citations: meta.link_citations === "true" ? meta.sources.map((entry) => entry.split(/\s\|\s/, 2)) : [], citationPrefix: english ? "Source" : "출처" })}</article>${sources ? `<section class="article-sources"><h2>${english ? 'Sources' : '출처'}</h2><ol>${sources}</ol></section>` : ''}${isDraft ? '' : articleActions(locale, canonical, meta.slug)}</main>${siteFooter(locale)}</body></html>`;
}

function filterNav(active = 'all', locale = 'ko') {
  const english = locale === 'en';
  const items = [{ name: english ? 'All' : '전체', slug: 'all' }, ...categories.map((category) => ({ ...category, name: english ? category.enName : category.name }))];
  return `<nav class="blog-filters" aria-label="${english ? 'Insight categories' : '인사이트 카테고리'}">${items.map((item) => {
    const prefix = english ? '/en' : '';
    const href = item.slug === 'all' ? `${prefix}/blog/` : `${prefix}/blog/category/${item.slug}/`;
    return `<a class="blog-filter${active === item.slug ? ' is-active' : ''}" href="${href}"${active === item.slug ? ' aria-current="page"' : ''}>${escapeHtml(item.name)}</a>`;
  }).join('')}</nav>`;
}

function articleSearch(locale) {
  const [title, hint, clear, count, empty] = locale === 'en'
    ? ['Search articles', 'e.g. GEO, China, Search Console', 'Clear', '{count} articles found', 'No matching articles. Try a different keyword.']
    : ['아티클 검색', '예: GEO, 중국, 검색 콘솔', '지우기', '검색 결과 {count}건', '검색 결과가 없습니다. 다른 검색어로 찾아보세요.'];
  return `<form class="blog-search" role="search" aria-labelledby="blog-search-label" data-article-search data-count="${count}" data-empty="${empty}" hidden>
    <label id="blog-search-label" for="blog-search-input">${title}</label>
    <div class="blog-search-controls"><input type="search" id="blog-search-input" placeholder="${hint}" maxlength="100" autocomplete="off"><button type="reset" hidden>${clear}</button></div>
    <p class="blog-search-status" role="status" aria-atomic="true"></p>
  </form><script src="/js/article-search.js" defer></script>`;
}

function articleList(articles, locale = 'ko') {
  const english = locale === 'en';
  if (!articles.length) return `<div class="blog-empty"><strong>${english ? 'No published articles yet.' : '아직 공개된 글이 없습니다.'}</strong><p>${english ? 'Articles appear here after editorial and source review.' : '검토와 출처 확인을 마친 글부터 게시합니다.'}</p></div>`;
  return `<div class="blog-list">${articles.map((article) => {
    const { meta, isDraft } = article;
    return `<article class="blog-row"><div class="blog-row-copy"><div class="blog-meta"><span>${escapeHtml(meta.category)}</span>${isDraft ? `<span class="review-badge">${english ? 'Review draft' : '검토용 초안'}</span>` : `<time datetime="${meta.published}">${meta.published}</time>`}</div><h2><a href="${articlePath(article, locale)}">${escapeHtml(meta.title)}</a></h2><p>${escapeHtml(meta.description)}</p><a class="svc-link" href="${articlePath(article, locale)}">${english ? 'Read article' : '글 읽기'} →</a></div>${meta.image ? articleImage(meta) : '<div class="blog-row-mark" aria-hidden="true"><span>ITING</span><strong>INSIGHT</strong></div>'}</article>`;
  }).join('')}</div>`;
}

const categoryGuides = {
  "geo": {
    "ko": {
      "title": "GEO를 처음 검토할 때 읽는 순서",
      "intro": "생성형 엔진 최적화(GEO)는 브랜드 정보를 명확하게 정리하고 AI 답변이 이를 어떻게 사용하는지 확인하는 일에서 출발합니다. 브랜드 언급, 출처 인용, 홈페이지 유입, 구매는 서로 다른 결과입니다.",
      "steps": [
        "고객 질문, 언어, 관측할 엔진과 기간을 먼저 정합니다.",
        "공식 상품·서비스 설명, 크롤러 접근, 확인 가능한 출처를 살펴봅니다.",
        "같은 조건으로 반복 관측하고 변동성을 유입·매출과 구분해 보고합니다."
      ],
      "note": "아래 글은 진단과 개선을 위한 안내이며 AI 추천, 검색 순위나 매출을 보장하지 않습니다."
    },
    "en": {
      "title": "A practical starting point for GEO",
      "intro": "Generative engine optimization starts with clear brand information and observing how AI answers use it. A brand mention, a cited source, a website visit and a purchase are different outcomes.",
      "steps": [
        "Define customer questions, language, engines and the observation period.",
        "Check official product facts, crawl access and visible sources.",
        "Repeat observations under comparable conditions and distinguish uncertainty from traffic and sales."
      ],
      "note": "These articles support diagnosis and improvement; they do not guarantee AI recommendations, search rankings or revenue."
    }
  },
  "ax": {
    "ko": {
      "title": "AI로 업무를 자동화하기 전 확인할 것",
      "updated": "2026-12-09",
      "intro": "AX(AI 전환)는 챗봇을 추가하는 일을 넘어 업무 수행 방식을 바꾸는 과정입니다. 반복 업무 하나부터 시작하고 책임자를 정한 뒤 기존 방식과 결과를 비교하는 것이 좋습니다.",
      "steps": [
        "입력 자료, 필요한 결과물, 담당자와 예외를 적고 수동 처리 방법을 남깁니다.",
        "고객정보와 비공개 자료의 사용 가능 범위를 확인하고 승인된 도구에 필요한 최소 자료만 제공합니다.",
        "초안 생성과 외부 게시·결제·계정 변경을 구분하고 승인 및 중단 조건을 정합니다.",
        "같은 입력을 수동 방식과 AI 방식으로 처리해 초안 작성부터 검수 완료까지 걸린 시간과 오류를 비교합니다. 검수 시간을 포함해도 개선되는지 확인한 후 범위를 넓힙니다."
      ],
      "note": "이 체크리스트는 고객 수행 사례가 아닌 입문 안내입니다. 아래는 다른 카테고리에서 함께 읽을 글입니다."
    },
    "en": {
      "title": "Before automating a task with AI",
      "updated": "2026-12-09",
      "intro": "AI transformation (AX) changes how work is done, rather than simply adding a chatbot. Start with one repeated task, keep responsibility clear and compare the outcome with the existing process.",
      "steps": [
        "List the input, expected output, owner and exceptions. Keep a manual fallback available.",
        "Check permitted use of customer or confidential information. Use approved tools and minimum necessary data.",
        "Separate draft creation from publication, payment and account changes. Define approval and stop conditions.",
        "Run the same inputs through the manual and AI workflows. Compare elapsed time through final review and track errors. Expand only if the workflow still improves when review time is included."
      ],
      "note": "This checklist is an introductory guide, not a customer case study. The links below are related reading from other categories."
    }
  }
};
const overviewGuides = {
  'ai-trends': {
    ko: {
      title: 'AI 동향을 읽을 때 확인할 세 가지',
      paragraphs: [
        '새 AI 모델이나 검색 기능이 발표됐다고 해서 모든 이용자에게 바로 제공되는 것은 아닙니다. 이 카테고리에서는 모델과 서비스의 변화, 검색 화면에서 실제로 확인되는 기능, 기업이 고객에게 정보를 전하는 방식의 변화를 구분해 다룹니다. 발표 내용과 직접 관찰한 결과가 다르면 둘을 따로 설명합니다.',
        '첫째, 무엇이 바뀌었는지 확인합니다. 같은 이름을 쓰더라도 검색 서비스의 요약 화면과 별도 챗봇, 개발자용 API는 다른 결과를 보여줄 수 있습니다. 공식 발표와 제품 문서에서 적용 국가, 언어, 계정 조건을 봐야 내 환경에서도 쓸 수 있는지 판단할 수 있습니다.',
        '둘째, 비교 조건을 봅니다. 예를 들어 같은 상품을 AI에 보여 줘도 질문에 넣은 예산이나 사용 목적에 따라 추천이 달라질 수 있습니다. 어떤 상품이 한 번 나왔다는 사실을 시장의 선호로 해석하지 않고, 질문과 날짜, 엔진을 기록해 여러 번 비교합니다. 답변에 등장한 브랜드와 실제 링크로 연결된 출처도 구분합니다.',
        '셋째, 실무에서 바꿀 것과 지켜볼 것을 나눕니다. 고객이 찾는 제품 설명이나 공식 출처가 빠져 있다면 우선 보강할 수 있습니다. 반면 아직 지역이나 계정에 따라 다르게 제공되는 기능이라면 전면 개편보다 작은 변경부터 시험하고, 실제 문의나 방문에 어떤 변화가 있었는지 따로 확인하는 편이 좋습니다.'
      ]
    },
    en: {
      title: 'How to read changes in AI products and search',
      paragraphs: [
        'A new AI model or search feature is rarely available to every user on the day it is announced. This section distinguishes model and product updates, features visible on the search page, and changes to the way companies share information with customers. We separate announcements from observations.',
        'First, identify what changed and where it is available. A search summary, a standalone assistant and a developer API may share a name but return different results. Check the official documentation for the supported countries, languages and account requirements.',
        'Next, compare like with like. The same set of products may produce different recommendations when the question changes the budget or intended use. Record the exact question, date and engine before repeating a test. Distinguish a brand mention from a link to the underlying source.',
        'Finally, decide what to change now and what to observe. Fix missing official product information first. If a feature is still rolling out unevenly, test a small change instead of rebuilding the website, and measure changes in visits and enquiries separately.'
      ]
    }
  },
  'company-news': {
    ko: {
      title: '아이팅커뮤니케이션즈의 소식에서 찾을 수 있는 것',
      paragraphs: [
        '회사 소식에는 아이팅커뮤니케이션즈의 서비스 안내, GEO Inside 업데이트, 실무서와 공개 자료 소식을 모았습니다. 신규 기능 소개와 실제 운영 범위를 구분해 읽을 수 있도록 각 글에 날짜를 표시합니다. 책이나 도구를 소개할 때는 직접 확인할 수 있는 공식 페이지도 함께 안내합니다.',
        '처음 방문했다면 회사와 서비스 소개부터 보세요. AI 검색에서 브랜드가 어떻게 언급되는지 살펴보는 GEO 마케팅, 매체별 캠페인을 집행하고 결과를 확인하는 퍼포먼스 광고, 행사 기획과 운영은 서로 다른 업무입니다. 서비스별 안내에서 무엇을 맡길 수 있고 어떤 자료를 준비해야 하는지 먼저 확인하면 상담 범위를 좁히는 데 도움이 됩니다.',
        'GEO Inside 소식은 고객 질문을 정하고 AI 답변에서 브랜드 언급과 인용 출처를 살펴보는 도구와 업무 흐름을 소개합니다. 제품 소개 글에서 다룬 예시는 기능의 이해를 돕기 위한 것이며 특정 검색 순위나 노출, 사업 성과를 약속하는 자료는 아닙니다.',
        '직접 점검해 보고 싶다면 GEO 실무서 안내에서 공개 자료와 읽는 방법을 확인하세요. 기존 소개 글과 새 소식의 내용이 다를 때는 먼저 두 글의 날짜를 비교하고, 현재 서비스 범위는 공식 서비스 안내를 기준으로 확인하는 편이 좋습니다. 프로젝트마다 필요한 언어, 시장, 매체와 일정은 다를 수 있습니다.'
      ],
      links: [['/services/', '현재 서비스 범위 보기'], ['/about/', '회사와 사업장 정보 보기']]
    },
    en: {
      title: 'What you will find in Company News',
      paragraphs: [
        'This section collects ITING Communications announcements, GEO Inside updates, and information about our books and public resources. Each post shows when it was published, so readers can distinguish a product introduction from current service information.',
        'If you are new to ITING, start with the company and service pages. GEO marketing looks at how AI answers mention a brand and cite sources. Performance marketing focuses on running and measuring paid campaigns. Event planning and operations are a separate service with a different scope.',
        'GEO Inside updates describe the workflow for defining customer questions and reviewing brand mentions and citations. Product examples explain how the tools are used; they are not promises of rankings, visibility or commercial outcomes.',
        'For a hands-on overview, look for the GEO book announcement and its links to the published resources. When an announcement differs from an older introduction, compare the publication dates and use the current service page to check the scope before discussing a project.'
      ],
      links: [['/en/services/', 'Explore current services'], ['/en/about/', 'Company and office information']]
    }
  }
};

function categoryGuide(active, locale = 'ko') {
  const overview = overviewGuides[active]?.[locale];
  if (overview) {
    const links = overview.links ? '<ul>'+overview.links.map(([href, label]) => '<li><a href="'+escapeHtml(href)+'">'+escapeHtml(label)+'</a></li>').join('')+'</ul>' : '';
    return '<section class="category-guide article-body" aria-labelledby="category-guide-heading"><h2 id="category-guide-heading">'+escapeHtml(overview.title)+'</h2>'+overview.paragraphs.map(text=>'<p>'+escapeHtml(text)+'</p>').join('')+links+'</section>';
  }
  const guide = categoryGuides[active]?.[locale];
  if (!guide) return '';
  const prefix = locale === 'en' ? '/en' : '';
  const updated = guide.updated ? '<p class="blog-meta">'+(locale==='en'?'Guide updated: ':'가이드 업데이트: ')+'<time datetime="'+escapeHtml(guide.updated)+'">'+escapeHtml(guide.updated)+'</time></p>' : '';
  return '<section class="category-guide article-body" aria-labelledby="category-guide-heading"><h2 id="category-guide-heading">'+escapeHtml(guide.title)+'</h2>'+updated+'<p>'+escapeHtml(guide.intro)+'</p><ol>'+guide.steps.map(t=>'<li>'+escapeHtml(t)+'</li>').join('')+'</ol><p>'+escapeHtml(guide.note)+'</p><ul><li><a href="'+prefix+'/blog/ai-visibility-repeat-measurement/">'+(locale==='en'?'Why one AI search measurement is not enough':'AI 검색 순위, 한 번의 측정으로 성과를 판단하지 마세요')+'</a></li><li><a href="'+prefix+'/blog/ai-search-crawlers-training-controls/">'+(locale==='en'?'AI search access and model training are different controls':'AI 검색 노출과 AI 학습 허용, 같은 설정이 아닙니다')+'</a></li></ul></section>';
}

function blogShell({ articles, active = 'all', title, description, isReview = false, locale = 'ko' }) {
  const english = locale === 'en';
  const robots = isReview ? '<meta name="robots" content="noindex,nofollow,noarchive">' : '<meta name="robots" content="index,follow">';
  const localPath = active === 'all' ? '/blog/' : `/blog/category/${active}/`;
  const canonicalPath = `${english ? '/en' : ''}${localPath}`;
  const koreanUrl = `${siteUrl}${localPath}`;
  const englishUrl = `${siteUrl}/en${localPath}`;
  const alternates = isReview ? '' : `<link rel="alternate" hreflang="ko" href="${koreanUrl}"><link rel="alternate" hreflang="en" href="${englishUrl}"><link rel="alternate" hreflang="x-default" href="${koreanUrl}">`;
  const canonical = `${siteUrl}${canonicalPath}`;
  const collection = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${canonical}#webpage`,
    url: canonical,
    name: title,
    description,
    inLanguage: locale,
    isPartOf: { '@id': `${siteUrl}/#website` },
    publisher: { '@id': `${siteUrl}/#organization` },
  };
  const guideUpdated = categoryGuides[active]?.[locale]?.updated;
  if (guideUpdated) collection.dateModified = guideUpdated;
  if (articles.length) {
    collection.mainEntity = {
      '@type': 'ItemList',
      numberOfItems: articles.length,
      itemListElement: articles.map((article, index) => ({
        '@type': 'ListItem', position: index + 1, name: article.meta.title,
        url: `${siteUrl}${articlePath(article, locale)}`,
      })),
    };
  }
  const structuredData = isReview ? '' : `<script type="application/ld+json">${JSON.stringify(collection).replaceAll('<', '\\u003c')}</script>`;
  return `<!doctype html><html lang="${english ? 'en' : 'ko'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#02103a"><title>${escapeHtml(title)} | ITING Insights</title><meta name="description" content="${escapeHtml(description)}">${robots}${isReview ? '' : `<link rel="canonical" href="${siteUrl}${canonicalPath}">${alternates}`}<link rel="alternate" type="application/rss+xml" title="ITING Insights" href="${english ? '/en/feed.xml' : '/feed.xml'}"><meta property="og:type" content="website"><meta property="og:site_name" content="ITING Communications"><meta property="og:locale" content="${english ? 'en_US' : 'ko_KR'}"><meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(description)}">${isReview ? '' : `<meta property="og:url" content="${siteUrl}${canonicalPath}">`}<meta property="og:image" content="${siteUrl}/assets/logo.png"><link rel="icon" href="/favicon.png"><link rel="stylesheet" href="/css/styles.css${!isReview && articles.length ? '?v=20261210-search' : ''}">${structuredData}</head><body>${siteHeader(locale, english ? localPath : `/en${localPath}`)}${isReview ? '<div class="review-ribbon">PRIVATE REVIEW · 공개 전 초안 포함</div>' : ''}<section class="blog-profile"><div class="container blog-profile-inner"><div><p class="kicker">ITING INSIGHTS</p><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p></div><div class="blog-profile-seal" aria-hidden="true">ITING</div></div></section><main class="container blog-shell">${filterNav(active, locale)}${categoryGuide(active, locale)}${!isReview && articles.length ? articleSearch(locale) : ''}${articleList(articles, locale)}</main>${siteFooter(locale)}</body></html>`;
}

function latestSection(articles, locale = 'ko') {
  const english = locale === 'en';
  const latest = articles.slice(0, 3);
  const body = latest.length ? `<div class="home-insight-list">${latest.map((article) => `<article class="home-insight-card">${articleImage(article.meta)}<div class="blog-meta"><span>${escapeHtml(article.meta.category)}</span>${article.isDraft ? `<span class="review-badge">${english ? 'Review draft' : '검토용 초안'}</span>` : `<time datetime="${article.meta.published}">${article.meta.published}</time>`}</div><h3><a href="${articlePath(article, locale)}">${escapeHtml(article.meta.title)}</a></h3><p>${escapeHtml(article.meta.description)}</p><a class="svc-link" href="${articlePath(article, locale)}">${english ? 'Read article' : '글 읽기'} →</a></article>`).join('')}</div>` : `<div class="blog-empty"><strong>${english ? 'No published articles yet.' : '아직 공개된 글이 없습니다.'}</strong><p>${english ? 'Articles appear here after editorial and source review.' : '검토와 출처 확인을 마친 글부터 게시합니다.'}</p></div>`;
  return `<!-- BLOG_LATEST_START -->\n<section class="section home-insights" id="insights" aria-labelledby="insights-h2"><div class="container"><p class="kicker">ITING INSIGHTS</p><h2 id="insights-h2">${english ? 'Latest insights' : '최신 인사이트'}</h2>${body}<p class="home-insights-more"><a class="svc-link" href="${english ? '/en/blog/' : '/blog/'}">${english ? 'View all insights' : '모든 인사이트 보기'} →</a></p></div></section>\n<!-- BLOG_LATEST_END -->`;
}

function renderEnglish(source, file) {
  let html = source.replace(/<html lang="ko"[^>]*>/, '<html lang="en">');
  html = html.replace(/<([a-z][a-z0-9]*)([^>]*\sdata-en="([^"]*)"[^>]*)>[\s\S]*?<\/\1>/gi, (_, tag, attrs, english) => `<${tag}${attrs}>${english}</${tag}>`);
  html = html.replace(/<meta([^>]*?)data-en="([^"]*)"([^>]*?)>/gi, (_, before, english, after) => {
    const attrs = `${before}${after}`.replace(/\scontent="[^"]*"/i, '');
    return `<meta${attrs} content="${english}">`;
  });
  html = html.replace(/alt="[^"]*"\s+data-en-alt="([^"]*)"/g, 'alt="$1" data-en-alt="$1"');
  html = html.replace(/aria-label="[^"]*"\s+data-en-label="([^"]*)"/g, 'aria-label="$1" data-en-label="$1"');
  html = html.replace('property="og:locale" content="ko_KR"', 'property="og:locale" content="en_US"');
  html = html.replace('property="og:locale:alternate" content="en_US"', 'property="og:locale:alternate" content="ko_KR"');
  if (file === 'index.html') {
    html = html.replace('<link rel="canonical" href="https://www.itingcomms.com/">', '<link rel="canonical" href="https://www.itingcomms.com/en/">');
    html = html.replace('<meta property="og:url" content="https://www.itingcomms.com/">', '<meta property="og:url" content="https://www.itingcomms.com/en/">');
    html = html.replace('href="/en/" hreflang="en" lang="en" aria-label="View this page in English">EN</a>', 'href="/" hreflang="ko" lang="ko" aria-label="이 페이지를 한국어로 보기">KO</a>');
    html = html.replaceAll('href="/privacy.html"', 'href="/en/privacy.html"').replaceAll('href="/terms.html"', 'href="/en/terms.html"');
    html = html.replaceAll('href="/services/', 'href="/en/services/').replaceAll('href="/about/', 'href="/en/about/');
    html = html.replaceAll('href="/blog/', 'href="/en/blog/').replaceAll('href="/feed.xml"', 'href="/en/feed.xml"').replaceAll('href="/social/"', 'href="/en/social/"');
  } else {
    html = html.replace('href="/about/#venture-enterprise"', 'href="/en/about/#venture-enterprise"');
    html = html.replace(`<link rel="canonical" href="https://www.itingcomms.com/${file}">`, `<link rel="canonical" href="https://www.itingcomms.com/en/${file}">`);
    html = html.replace(`<meta property="og:url" content="https://www.itingcomms.com/${file}">`, `<meta property="og:url" content="https://www.itingcomms.com/en/${file}">`);
    html = html.replace(`"item":"https://www.itingcomms.com/${file}"`, `"item":"https://www.itingcomms.com/en/${file}"`);
    html = html.replace(`href="/en/${file}" hreflang="en" lang="en">EN</a>`, `href="/${file}" hreflang="ko" lang="ko">KO</a>`);
  }
  return html;
}

async function copyReviewBase() {
  if (outputRoot === root) return;
  await rm(outputRoot, { recursive: true, force: true });
  await mkdir(outputRoot, { recursive: true });
  for (const directory of ['assets', 'css', 'js']) await cp(path.join(root, directory), path.join(outputRoot, directory), { recursive: true });
  for (const file of ['favicon.png', 'favicon.ico', 'index.html', 'privacy.html', 'terms.html', 'robots.txt', 'llms.txt']) await cp(path.join(root, file), path.join(outputRoot, file));
  const reviewIndexPath = path.join(outputRoot, 'index.html');
  const reviewIndex = await readFile(reviewIndexPath, 'utf8');
  await writeFile(reviewIndexPath, reviewIndex
    .replace('id="contactForm"', 'id="contactFormReview"')
    .replace('<button type="submit" class="btn primary block" data-en="Open email application">이메일 앱 열기</button>', '<button type="button" class="btn primary block" data-en="Review only — sending disabled">검토용 · 전송 비활성화</button>'));
}

async function buildLocales() {
  await mkdir(path.join(outputRoot, 'en'), { recursive: true });
  for (const file of ['index.html', 'privacy.html', 'terms.html']) {
    const source = await readFile(path.join(outputRoot, file), 'utf8');
    await writeFile(path.join(outputRoot, 'en', file), renderEnglish(source, file));
  }
}

async function readArticles() {
  const published = [];
  const entries = (await readdir(contentDir)).filter((file) => file.endsWith('.md') && !file.startsWith('_') && file !== 'README.md');
  for (const filename of entries) {
    const article = parseFrontMatter(await readFile(path.join(contentDir, filename), 'utf8'), filename);
    if (String(article.meta.draft).toLowerCase() !== 'false') continue;
    validateArticle(article);
    await checkArticleImageFile(article.meta, root, filename);
    published.push({ ...article, isDraft: false });
  }
  published.sort((a, b) => b.meta.published.localeCompare(a.meta.published));

  const drafts = [];
  if (reviewFlag) {
    let draftEntries = [];
    try { draftEntries = (await readdir(draftDir)).filter((file) => file.endsWith('.md') && !file.startsWith('_')); } catch {}
    for (const filename of draftEntries) {
      const article = parseFrontMatter(await readFile(path.join(draftDir, filename), 'utf8'), `drafts/${filename}`);
      validateArticle(article, { draft: true });
      await checkArticleImageFile(article.meta, root, filename);
      drafts.push({ ...article, isDraft: true });
    }
  }
  const all = [...drafts, ...published];
  const slugs = all.map(({ meta }) => meta.slug);
  if (new Set(slugs).size !== slugs.length) throw new Error('Duplicate blog slugs are not allowed');

  const englishPublished = [];
  let englishEntries = [];
  try { englishEntries = (await readdir(englishContentDir)).filter((file) => file.endsWith('.md') && !file.startsWith('_') && file !== 'README.md'); } catch {}
  for (const filename of englishEntries) {
    const article = parseFrontMatter(await readFile(path.join(englishContentDir, filename), 'utf8'), `en/${filename}`);
    if (String(article.meta.draft).toLowerCase() !== 'false') continue;
    validateArticle(article, { categoryNames: allowedEnglishCategories });
    await checkArticleImageFile(article.meta, root, `en/${filename}`);
    englishPublished.push({ ...article, isDraft: false });
  }
  englishPublished.sort((a, b) => b.meta.published.localeCompare(a.meta.published));
  const englishBySlug = new Map(englishPublished.map((article) => [article.meta.slug, article]));
  for (const article of published) {
    const translation = englishBySlug.get(article.meta.slug);
    if (!translation) throw new Error(`${article.filename}: published article is missing an English translation`);
    if (translation.meta.published !== article.meta.published || translation.meta.updated !== article.meta.updated) throw new Error(`${article.filename}: Korean and English dates must match`);
    for (const key of ['image', 'image_width', 'image_height']) if (translation.meta[key] !== article.meta[key]) throw new Error(`${article.filename}: Korean and English ${key} must match`);
    const category = categories.find(({ name }) => name === article.meta.category);
    if (translation.meta.category !== category?.enName) throw new Error(`${article.filename}: Korean and English categories do not match`);
  }
  if (new Set(englishPublished.map(({ meta }) => meta.slug)).size !== englishPublished.length) throw new Error('Duplicate English blog slugs are not allowed');
  return { published, drafts, all, englishPublished };
}

async function buildBlog({ published, drafts, all, englishPublished }) {
  const blogDir = path.join(outputRoot, 'blog');
  const englishBlogDir = path.join(outputRoot, 'en', 'blog');
  let previous = [];
  let previousEnglish = [];
  try {
    const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
    previous = manifest.slugs || [];
    previousEnglish = manifest.englishSlugs || [];
  } catch {}
  const publishedSlugs = published.map(({ meta }) => meta.slug);
  const englishSlugs = englishPublished.map(({ meta }) => meta.slug);
  for (const slug of previous) if (!publishedSlugs.includes(slug)) await rm(path.join(blogDir, slug), { recursive: true, force: true });
  for (const slug of previousEnglish) if (!englishSlugs.includes(slug)) await rm(path.join(englishBlogDir, slug), { recursive: true, force: true });

  await mkdir(blogDir, { recursive: true });
  await writeFile(path.join(blogDir, 'index.html'), blogShell({
    articles: all,
    title: '회사 소식과 GEO·AX·AI 동향',
    description: reviewFlag ? '검토용 초안을 포함한 비공개 프리뷰입니다.' : '직접 확인한 자료와 실무 경험을 바탕으로, 출처와 업데이트 날짜가 분명한 글을 게시합니다.',
    isReview: reviewFlag,
  }));

  for (const article of published) {
    const directory = path.join(blogDir, article.meta.slug);
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, 'index.html'), articlePage(article));
  }
  if (reviewFlag) {
    for (const article of drafts) {
      const directory = path.join(blogDir, 'review', article.meta.slug);
      await mkdir(directory, { recursive: true });
      await writeFile(path.join(directory, 'index.html'), articlePage(article));
    }
  }

  for (const category of categories) {
    const directory = path.join(blogDir, 'category', category.slug);
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, 'index.html'), blogShell({
      articles: all.filter(({ meta }) => meta.category === category.name),
      active: category.slug,
      title: `${category.name} 인사이트`,
      description: category.description,
      isReview: reviewFlag,
    }));
  }

  await mkdir(englishBlogDir, { recursive: true });
  await writeFile(path.join(englishBlogDir, 'index.html'), blogShell({
    articles: englishPublished,
    title: 'Company News and GEO, AX & AI Trends',
    description: 'Source-checked articles with clear publication and update dates, grounded in primary materials and practical experience.',
    locale: 'en',
  }));
  for (const article of englishPublished) {
    const directory = path.join(englishBlogDir, article.meta.slug);
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, 'index.html'), articlePage(article, 'en'));
  }
  for (const category of categories) {
    const directory = path.join(englishBlogDir, 'category', category.slug);
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, 'index.html'), blogShell({
      articles: englishPublished.filter(({ meta }) => meta.category === category.enName),
      active: category.slug,
      title: `${category.enName} Insights`,
      description: category.enDescription,
      locale: 'en',
    }));
  }
  await writeFile(manifestPath, JSON.stringify({ slugs: publishedSlugs, englishSlugs }, null, 2) + '\n');
}

async function injectHomepage(articles, locale = 'ko') {
  const indexPath = path.join(outputRoot, locale === 'en' ? 'en' : '', 'index.html');
  const source = await readFile(indexPath, 'utf8');
  if (!source.includes('<!-- BLOG_LATEST_START -->')) throw new Error('Homepage blog markers are missing');
  await writeFile(indexPath, source.replace(/<!-- BLOG_LATEST_START -->[\s\S]*?<!-- BLOG_LATEST_END -->/, latestSection(articles, locale)));
}

async function buildDiscovery(published, englishPublished, servicePaths) {
  const staticUrls = [...servicePaths, '/', '/en/', '/blog/', '/en/blog/', ...categories.flatMap(({ slug }) => [`/blog/category/${slug}/`, `/en/blog/category/${slug}/`]), '/privacy.html', '/en/privacy.html', '/terms.html', '/en/terms.html'];
  // Only explicit per-service dates are reliable lastmod values; never stamp unrelated pages with the build date.
  const {services} = JSON.parse(await readFile(path.join(root, 'content/service-pages.json'), 'utf8'));
  const serviceLastmod = new Map(services.filter(s => s.updated).flatMap(s => [
    [`/services/${s.slug}/`, s.updated], [`/en/services/${s.slug}/`, s.updated]
  ]));
  const urls = staticUrls.map((url) => `  <url><loc>${siteUrl}${url}</loc>${serviceLastmod.has(url) ? `<lastmod>${serviceLastmod.get(url)}</lastmod>` : ''}</url>`);
  for (const { meta } of published) urls.push(`  <url><loc>${siteUrl}/blog/${meta.slug}/</loc><lastmod>${meta.updated || meta.published}</lastmod></url>`);
  for (const { meta } of englishPublished) urls.push(`  <url><loc>${siteUrl}/en/blog/${meta.slug}/</loc><lastmod>${meta.updated || meta.published}</lastmod></url>`);
  await writeFile(path.join(outputRoot, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);

  // Naver recommends the full published article in RSS items. Drafts never enter these arrays.
  const feedItems = (articles, locale) => articles.map(({ meta, body }) => {
    const english = locale === 'en';
    const canonical = `${siteUrl}${english ? '/en' : ''}/blog/${meta.slug}/`;
    const article = renderMarkdown(body, { tables: meta.tables === 'true', citations: meta.link_citations === 'true' ? meta.sources.map((entry) => entry.split(/\s\|\s/, 2)) : [], citationPrefix: english ? 'Source' : '출처' });
    const sources = meta.sources.map(entry => {
      const [label, url] = entry.split(/\s\|\s/, 2);
      return `<li><a href="${escapeHtml(url)}">${escapeHtml(label)}</a></li>`;
    }).join('');
    const full = (`<p>${escapeHtml(meta.description)}</p>` + article + (sources ? `<h2>${english ? 'Sources' : '출처'}</h2><ol>${sources}</ol>` : '')).replace(/(href|src)="(\/(?!\/)[^"]*|#[^"]*)"/g, (_, attr, link) => `${attr}="${link.startsWith('#') ? canonical : siteUrl}${link}"`);
    return `<item><title>${escapeHtml(meta.title)}</title><link>${canonical}</link><guid isPermaLink="true">${canonical}</guid><pubDate>${new Date(`${meta.published}T00:00:00+09:00`).toUTCString()}</pubDate><description>${escapeHtml(full)}</description><category>${escapeHtml(meta.category)}</category></item>`;
  }).join('\n');
  const items = feedItems(published, 'ko');
  await writeFile(path.join(outputRoot, 'feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>ITING Insights</title><link>${siteUrl}/blog/</link><atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml"/><description>ITING Communications company news, GEO, AX, and AI trends.</description><language>ko-KR</language>${items}</channel></rss>\n`);
  const englishItems = feedItems(englishPublished, 'en');
  await writeFile(path.join(outputRoot, 'en', 'feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>ITING Insights</title><link>${siteUrl}/en/blog/</link><atom:link href="${siteUrl}/en/feed.xml" rel="self" type="application/rss+xml"/><description>Source-checked company news, GEO, AX, and AI trends from ITING Communications.</description><language>en</language>${englishItems}</channel></rss>\n`);
}

await copyReviewBase();
const articles = await readArticles();
await buildBlog(articles);
await injectHomepage(reviewFlag ? articles.all : articles.published);
await buildLocales();
await injectHomepage(articles.englishPublished, 'en');
const servicePaths = await buildServicePages(root, outputRoot);
const socialPaths = await buildSocialPages(root, outputRoot);
await buildDiscovery(articles.published, articles.englishPublished, [...servicePaths, ...socialPaths]);
await installGoogleTag(outputRoot, siteUrl, reviewFlag);
console.log(`Built ${reviewFlag ? 'private review' : 'public'} site with ${articles.published.length} Korean, ${articles.englishPublished.length} English, and ${articles.drafts.length} draft post(s) at ${outputRoot}.`);
