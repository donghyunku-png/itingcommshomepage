import { loadPageDates, renderPageDates } from './page-dates.mjs';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const site = 'https://www.itingcomms.com';
const channels = {
  YouTube: ['https://www.youtube.com/@ItingCommunications', '영상과 채널 소식', 'Videos and channel updates'],
  TikTok: ['https://www.tiktok.com/@itingcomms', '숏폼 콘텐츠', 'Short-form videos'],
  Instagram: ['https://www.instagram.com/itingcomms/', '비주얼·숏폼 콘텐츠', 'Visual and short-form content'],
  Threads: ['https://www.threads.com/@itingcomms', '업무 노트와 대화', 'Working notes and conversations'],
  X: ['https://x.com/Itingcomms', '짧은 업데이트와 링크', 'Brief updates and links'],
  Facebook: ['https://www.facebook.com/profile.php?id=61589024904957', '회사 소식', 'Company updates'],
  LinkedIn: ['https://www.linkedin.com/company/144297049/', '회사 인사이트와 소식', 'Company insights and updates'],
};
// Profile-less permalink forms are accepted only for verified company posts.
const verifiedAccountlessPosts = {
  LinkedIn: new Set(['https://www.linkedin.com/feed/update/urn:li:share:7540597060283084800/']),
  YouTube: new Set(['https://www.youtube.com/post/UgkxGwOBHzGSe5BV6-jqek9zodFUJkOiUXQL']),
};
const allowedPosts = {
  YouTube: /^https:\/\/www\.youtube\.com\/shorts\/[\w-]{11}$/,
  TikTok: /^https:\/\/www\.tiktok\.com\/@itingcomms\/video\/\d+$/,
  Threads: /^https:\/\/www\.threads\.com\/@itingcomms\/post\/[\w-]+$/,
  X: /^https:\/\/x\.com\/Itingcomms\/status\/\d+$/,
  Facebook: /^https:\/\/www\.facebook\.com\/reel\/\d+\/$/,
  Instagram: /^https:\/\/www\.instagram\.com\/(?:p|reel)\/[\w-]+\/$/,
};
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const external = 'target="_blank" rel="noopener noreferrer"';
const icons = {
  'quick-share-galaxy-iphone': '<rect x="3" y="5" width="11" height="26" rx="2"/><rect x="22" y="5" width="11" height="26" rx="2"/><path d="M11 15h13m-4-4 4 4-4 4M8 27h1m18 0h1"/>',
  'youtube-views-unique-viewers': '<path d="M2 17s6-7 16-7 16 7 16 7-6 7-16 7S2 17 2 17z"/><circle cx="18" cy="17" r="3.5"/><path d="M9 30h18"/>',
};
const absolute = '/social/';
const shareImagePath = '/assets/logo.png';
function card(post, locale) {
  const en = locale === 'en';
  const topLink = Object.values(post.posts)[0];
  const thumb = post.image
    ? `<img src="${esc(post.image)}" alt="" loading="lazy" decoding="async" width="${post.imageSize[0]}" height="${post.imageSize[1]}">`
    : `<svg viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${icons[post.id] || '<circle cx="18" cy="18" r="11"/>'}</svg><span>${esc(post.label)}</span>`;
  return `<article class="social-card"><a class="social-thumb social-thumb--${esc(post.id)}" href="${esc(topLink)}" aria-label="${esc(post.title[locale])} (${Object.keys(post.posts)[0]})" ${external}>${thumb}</a><div class="social-card-body"><p class="kicker">${esc(post.label)}</p><h3>${esc(post.title[locale])}</h3><p>${esc(post.description[locale])}</p><ul class="social-post-links" aria-label="${en ? 'Original posts' : '게시물 원본'}">${Object.entries(post.posts).map(([name,url]) => `<li><a href="${esc(url)}" ${external}>${esc(name)} <span aria-hidden="true">↗</span></a></li>`).join('')}</ul></div></article>`;
}
function render(posts, locale, dates) {
  const en = locale === 'en';
  const base = en ? '/en' : '';
  const title = en ? 'Official social channels' : '아이팅 공식 소셜 채널';
  const desc = en ? 'Explore selected videos, short-form posts and updates from ITING Communications, with links to the original posts.' : '아이팅커뮤니케이션즈의 공식 영상·숏폼과 소식을 모았습니다. 하나의 콘텐츠가 여러 채널에 올라간 경우 같은 카드에서 원본을 볼 수 있습니다.';
  const current = base + absolute;
  const url = site + current;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${url}#webpage`,
    url,
    name: title,
    description: desc,
    ...dates,
    inLanguage: en ? 'en' : 'ko-KR',
    isPartOf: { '@id': `${site}/#website` },
    publisher: { '@id': `${site}/#organization` },
    ...(posts.length ? {
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: posts.length,
        itemListElement: posts.map((post, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: post.title[locale],
          description: post.description[locale],
          url: Object.values(post.posts)[0],
        })),
      },
    } : {}),
  };
  const structuredData = `<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>`;
  return `<!doctype html>
<html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#02103a"><title>${title} | ITING Communications</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${site}${current}"><link rel="alternate" hreflang="ko" href="${site}/social/"><link rel="alternate" hreflang="en" href="${site}/en/social/"><link rel="alternate" hreflang="x-default" href="${site}/social/"><meta property="og:type" content="website"><meta property="og:title" content="${title}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${site}${current}"><meta property="og:image" content="${site}${shareImagePath}"><meta property="og:image:width" content="512"><meta property="og:image:height" content="512"><meta property="og:image:alt" content="ITING Communications"><meta name="twitter:card" content="summary"><meta name="twitter:image" content="${site}${shareImagePath}"><link rel="icon" href="/favicon.png"><link rel="stylesheet" href="/css/styles.css"><link rel="stylesheet" href="/css/social.css">${structuredData}</head>
<body class="service-page social-page"><a class="skip-link" href="#main">${en ? 'Skip to content' : '본문 바로가기'}</a>
<header class="site-header"><div class="container header-inner"><a class="brand" href="${base}/"><img src="/assets/logo.png" alt="" width="38" height="38"><span class="brand-name">ITING Communications</span></a><nav class="service-nav" aria-label="${en ? 'Main navigation' : '주 메뉴'}"><a href="${base}/services/">${en ? 'Services' : '사업 영역'}</a><a href="${base}/blog/">${en ? 'Insights' : '인사이트'}</a><a href="${current}" aria-current="page">Social</a></nav><a class="lang-toggle" href="${en ? '/social/' : '/en/social/'}" hreflang="${en ? 'ko' : 'en'}" lang="${en ? 'ko' : 'en'}">${en ? 'KO' : 'EN'}</a></div></header>
<main id="main"><section class="section container social-intro"><p class="kicker">ITING SOCIAL</p><h1>${title}</h1><p class="lead">${esc(desc)}</p>${renderPageDates(dates, locale)}</section>
<section class="section container social-content" aria-labelledby="social-picks"><h2 id="social-picks">${en ? 'Featured posts' : '추천 콘텐츠'}</h2><div class="social-grid">${posts.map(post => card(post, locale)).join('')}</div></section>
<section class="section container social-content" aria-labelledby="social-channels"><h2 id="social-channels">${en ? 'Find us on these channels' : '공식 채널 바로가기'}</h2><div class="channel-grid">${Object.entries(channels).map(([name,[url,ko,english]]) => `<a class="channel-card" href="${esc(url)}" ${external}><strong>${esc(name)} ↗</strong><span>${en ? english : ko}</span></a>`).join('')}</div></section></main>
<footer class="site-footer"><div class="container service-footer"><p><strong>ITING Communications Inc.</strong><br><a href="mailto:sales@itingcomms.com">sales@itingcomms.com</a></p><nav aria-label="${en ? 'Footer' : '하단 메뉴'}"><a href="${base}/">${en ? 'Home' : '홈'}</a> <a href="${base}/about/">${en ? 'About' : '회사 소개'}</a> <a href="${base}/privacy.html">${en ? 'Privacy policy' : '개인정보처리방침'}</a> <a class="venture-certificate-link" href="${base}/about/#venture-enterprise">${en ? 'Venture Enterprise Certificate No. 20261209030071 (Valid Dec 9, 2026–Dec 8, 2029)' : '벤처기업 발급번호 제 20261209030071 호 (유효기간 2026.12.09~2029.12.08)'}</a></nav></div><div class="footer-bottom container">© 2026 ITING Communications Inc.</div></footer></body></html>\n`;
}
export async function buildSocialPages(root, outputRoot) {
  const dates = await loadPageDates(root, 'social');
  await access(path.join(root, shareImagePath.slice(1)));
  const posts = JSON.parse(await readFile(path.join(root, 'content/social-posts.json'), 'utf8'));
  const ids = new Set(), urls = new Set();
  for (const post of posts) {
    if (!/^[a-z0-9-]+$/.test(post.id) || ids.has(post.id) || !post.posts || !Object.keys(post.posts).length ||
      !['ko','en'].every(locale => post.title?.[locale] && post.description?.[locale])) throw new Error('Invalid Social post');
    ids.add(post.id);
    if (post.image) {
      if (!Array.isArray(post.imageSize) || post.imageSize.length !== 2 || !post.imageSize.every(n => Number.isInteger(n) && n > 0)) throw new Error('Invalid Social image size');
      if (!/^\/assets\/[a-z0-9/-]+\.(jpg|jpeg|png|webp)$/i.test(post.image)) throw new Error('Invalid Social thumbnail');
      await access(path.join(root, post.image.slice(1)));
    }
    for (const [platform, url] of Object.entries(post.posts)) {
      const valid = (Object.hasOwn(allowedPosts, platform) && allowedPosts[platform].test(url))
        || (Object.hasOwn(verifiedAccountlessPosts, platform) && verifiedAccountlessPosts[platform].has(url));
      if (!valid || urls.has(url)) throw new Error('Unrecognized or duplicate Social permalink');
      urls.add(url);
    }
  }
  for (const [locale, dir] of [['ko','social'],['en','en/social']]) {
    await mkdir(path.join(outputRoot, dir), { recursive: true });
    await writeFile(path.join(outputRoot, dir, 'index.html'), render(posts, locale, dates));
  }
  return ['/social/', '/en/social/'];
}
