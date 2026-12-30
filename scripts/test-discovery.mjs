import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const arg = process.argv.indexOf('--root');
const root = arg >= 0 ? path.resolve(process.argv[arg + 1]) : process.cwd();
const site = 'https://www.itingcomms.com';
const sitemap = await readFile(path.join(root, 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
assert.equal(new Set(urls).size, urls.length, 'sitemap URLs must be unique');
const cache = new Map();
const fileFor = pathname => path.join(root, pathname.endsWith('/') ? `${pathname}index.html` : pathname);
const htmlFor = async pathname => {
  if (!cache.has(pathname)) cache.set(pathname, await readFile(fileFor(pathname),'utf8'));
  return cache.get(pathname);
};
const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(m=>[m[1],m[2]]));
const decode = s => s.replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');
const text = s => decode(s.replace(/<[^>]+>/g,' ')).replace(/\s+/g,' ').trim();
for (const url of urls) {
  const pathname = new URL(url).pathname;
  const html = await htmlFor(pathname);
  assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1,`${pathname}: exactly one H1`);
  assert.equal((html.match(/<title(?:\s|>)/g)||[]).length,1,`${pathname}: exactly one title`);
  assert.equal((html.match(/name="description"/g)||[]).length,1,`${pathname}: exactly one description`);
  assert(!/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i.test(html),`${pathname}: must be indexable`);
  const links = [...html.matchAll(/<link\s[^>]+>/g)].map(m=>attrs(m[0]));
  assert.deepEqual(links.filter(l=>l.rel==='canonical').map(l=>l.href),[url],`${pathname}: self canonical`);
  const en = pathname.startsWith('/en/');
  const koPath = en ? pathname.slice(3) : pathname;
  const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1] || '';
  const confirmationLink = [...footer.matchAll(/<a\b([^>]*)>([^<]+)<\/a>/g)]
    .find(([, anchor]) => attrs(anchor).href === `${en ? '/en' : ''}/about/#venture-enterprise`);
  assert.equal(confirmationLink?.[2], en ? 'Venture Enterprise Certificate No. 20261209030071 (Valid Dec 9, 2026–Dec 8, 2029)' : '벤처기업 발급번호 제 20261209030071 호 (유효기간 2026.12.09~2029.12.08)', `${pathname}: footer confirmation link`);
  assert(!/혁신성장유형|Innovation Growth/.test(footer), `${pathname}: keep the subtype out of the footer`);
  if (koPath === '/about/') {
    const venture = html.match(/<section [^>]*id="venture-enterprise">([\s\S]*?)<\/section>/);
    assert(venture && venture.index < html.indexOf('id="research-institute"'), `${pathname}: confirmation before research institute`);
    assert(venture[1].includes(en ? 'Innovation Growth' : '혁신성장유형'), `${pathname}: show the subtype in the body`);
    assert(venture[1].includes(en ? 'No. 20261209030071' : '제 20261209030071 호'), `${pathname}: show the certificate number in the body`);
    for (const date of ['2026-12-09', '2029-12-08']) assert(venture[1].includes(`datetime="${date}"`), `${pathname}: validity date ${date}`);
  }
  const expected = {ko:`${site}${koPath}`,en:`${site}/en${koPath}`,'x-default':`${site}${koPath}`};
  for (const [lang,href] of Object.entries(expected)) assert(links.some(l=>l.rel==='alternate'&&l.hreflang===lang&&l.href===href),`${pathname}: ${lang} alternate`);
  assert(html.includes(`<html lang="${en?'en':'ko'}"`),`${pathname}: document language`);
  for (const match of html.matchAll(/href="([^"\s]+)"/g)) {
    const href = decode(match[1]);
    if (!(href.startsWith('/')||href.startsWith('#'))) continue;
    const target = new URL(href, url);
    if (target.origin!==site || !target.hash) continue;
    const targetHtml = await htmlFor(target.pathname);
    assert(targetHtml.includes(`id="${decodeURIComponent(target.hash.slice(1))}"`),`${pathname}: missing fragment ${href}`);
  }
  const body = text(html.slice(html.indexOf('<body')).replace(/<script[^>]*>[\s\S]*?<\/script>/g,''));
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    const schema = JSON.parse(match[1]);
    for (const node of schema['@graph'] || [schema]) {
      if (node['@type'] === 'FAQPage') for (const question of node.mainEntity) {
        assert(body.includes(question.name),`${pathname}: FAQ question not visible`);
        assert(body.includes(question.acceptedAnswer.text),`${pathname}: FAQ answer not visible`);
      }
      if (node['@type'] === 'Service' && pathname.includes('/services/')) {
        assert.equal(node.url,url,`${pathname}: service URL`);
        assert.equal(node.provider['@id'],`${site}/#organization`,`${pathname}: service provider`);
      }
    }
  }
}
for (const prefix of ['', '/en']) {
  const homepage = await htmlFor(`${prefix}/`);
  for (const slug of ['geo-marketing','performance-marketing','event-marketing']) assert(homepage.includes(`href="${prefix}/services/${slug}/"`),`homepage links to ${prefix}/${slug}`);
}
assert((await htmlFor('/en/')).includes('property="og:locale:alternate" content="ko_KR"'),'English alternate locale');
console.log(`Discovery tests passed for ${urls.length} sitemap pages: metadata, canonical, hreflang, fragments, visible FAQ, and service links.`);

for (const prefix of ['', '/en']) {
  for (const category of ['ax', 'geo']) {
    const html = await htmlFor(prefix+'/blog/category/'+category+'/');
    assert(html.includes('id="category-guide-heading"'), 'visible category guide');
    assert(html.includes('href="'+prefix+'/blog/ai-visibility-repeat-measurement/"'), 'real related link');
    assert(text(html).length > 650, 'meaningful category context');
  }
}
console.log('Category guide tests passed.');

const schemas = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .flatMap(([, source]) => {
    const parsed = JSON.parse(source);
    return parsed['@graph'] ?? [parsed];
  });
for (const url of urls) {
  const pathname = new URL(url).pathname;
  const html = await htmlFor(pathname);
  const metas = [...html.matchAll(/<meta\s[^>]+>/g)].map(match=>attrs(match[0]));
  assert(!metas.some(meta => /^(?:robots|googlebot|bingbot)$/i.test(meta.name ?? '') &&
    /(?:^|[\s,])(?:noindex|nosnippet|none)(?:$|[\s,])/i.test(meta.content ?? '')), `${pathname}: no blanket index or snippet block`);
  const nodes = schemas(html);
  if (pathname === '/' || pathname === '/en/') {
    const brand = metas.find(meta => meta.property === 'og:site_name').content;
    const organization = nodes.find(node => node['@type'] === 'Organization');
    assert.equal(organization.name, brand, `${pathname}: structured organization and public brand must match`);
    assert.equal(organization.legalName, '주식회사 아이팅커뮤니케이션즈');
    assert.equal(nodes.find(node => node['@type'] === 'WebSite').name, brand);
  }
  if (/^\/(?:en\/)?blog\/(?:category\/[^/]+\/)?$/.test(pathname)) {
    const collection = nodes.find(node => node['@type'] === 'CollectionPage');
    assert.equal(collection.url, url);
    const cards = [...html.matchAll(/<h2><a href="([^"]+)">([\s\S]*?)<\/a><\/h2>/g)]
      .map(([, href, title], index) => [index+1, new URL(href, url).href, text(title)]);
    assert.deepEqual((collection.mainEntity?.itemListElement ?? []).map(item => [item.position,item.url,item.name]), cards);
    if (cards.length) assert.equal(collection.mainEntity.numberOfItems, cards.length);
    if (/\/category\/(?:ai-trends|company-news)\/$/.test(pathname)) {
      const [, guide] = html.match(/<section class="category-guide[^>]*>([\s\S]*?)<\/section>/);
      assert(text(guide).length >= 500, `${pathname}: meaningful guide in the server response`);
    }
  }
}
console.log('Audit regression tests passed: public brand, collection markup and pre-rendered category text.');

for (const prefix of ['', '/en']) {
  const home = await htmlFor(prefix + '/');
  const social = await htmlFor(prefix + '/social/');
  const about = await htmlFor(prefix + '/about/');
  const pausedCompanyProfiles = /(?:instagram\.com\/itingcomms\b|threads\.(?:com|net)\/@itingcomms\b)/i;
  for (const [page, html] of [['homepage', home], ['Social', social], ['About', about]]) {
    assert(!pausedCompanyProfiles.test(html), `${prefix || 'KO'} ${page}: paused channels are not promoted`);
  }
  const officialChannels = [...social.matchAll(/class="channel-card" href="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(officialChannels, [
    'https://www.youtube.com/@ItingCommunications',
    'https://www.tiktok.com/@itingcomms',
    'https://x.com/Itingcomms',
    'https://www.facebook.com/profile.php?id=61589024904957',
    'https://www.linkedin.com/company/144297049/',
  ]);
  const post = social.match(/<article class="social-card">[\s\S]*?<\/article>/g) ?? [];
  assert(home.includes(`href="${prefix}/social/"`) && !/id="media"|youtube-nocookie\.com\/embed\/VZtG0tHTukE/.test(home), 'home links to Social instead of embedding the old channel section');
  assert(post.length >= 3 && !/<iframe/i.test(social), 'local Social cards without third-party video players');
  assert.equal(post.length, 3, 'three current Social features');
  const featureIds = [
    ['7540597060283084800', 'UgkxGwOBHzGSe5BV6-jqek9zodFUJkOiUXQL', '2134833124542722458'],
    ['tsUtTq9MSOQ', '7721156788246072597', '1172504298523971', '2134426315747160296'],
    ['7720124155970047253'],
  ];
  for (const [index, ids] of featureIds.entries()) {
    for (const id of ids) {
      assert(post[index].includes(id), 'verified versions appear in one card');
      assert(post.every((card, i) => i === index || !card.includes(id)), 'cross-channel content is not duplicated');
    }
  }
  assert(post[0].includes('/assets/blog/geo-ai-search-measurement-conditions/hero.jpg'), 'GEO feature uses the published article cover');
  const [collection] = schemas(social);
  const socialUrl = `${site}${prefix}/social/`;
  assert.equal(schemas(social).length, 1, `${socialUrl}: one Social schema`);
  assert.equal(collection['@type'], 'CollectionPage', `${socialUrl}: social page type`);
  assert.equal(collection['@id'], `${socialUrl}#webpage`);
  assert.equal(collection.url, socialUrl);
  assert.equal(collection.inLanguage, prefix ? 'en' : 'ko-KR');
  assert.equal(collection.name, text(social.match(/<h1>([^<]+)<\/h1>/)[1]));
  assert.equal(collection.description, text(social.match(/<p class="lead">([^<]+)<\/p>/)[1]));
  assert.equal(collection.isPartOf['@id'], `${site}/#website`);
  assert.equal(collection.publisher['@id'], `${site}/#organization`);
  assert.equal(collection.mainEntity['@type'], 'ItemList');
  assert.equal(collection.mainEntity.numberOfItems, post.length);
  const visible = post.map((card, index) => {
    const [, name, summary] = card.match(/<h3>([\s\S]*?)<\/h3><p>([\s\S]*?)<\/p>/);
    const href = decode(card.match(/<a class="social-thumb[^"]+" href="([^"]+)"/)[1]);
    return ['ListItem', index+1, text(name), text(summary), href];
  });
  assert.deepEqual(collection.mainEntity.itemListElement.map(item =>
    [item['@type'], item.position, item.name, item.description, item.url]), visible);
}
assert(!/^(?:- Instagram:|- Threads:)/m.test(await htmlFor('/llms.txt')), 'public reference omits paused channels');
console.log('Social tests passed for both languages.');

const pageDates = JSON.parse(await readFile(path.join(root, 'content/page-dates.json'), 'utf8'));
for (const prefix of ['', '/en']) {
  for (const [section, schemaType] of [['services', 'WebPage'], ['social', 'CollectionPage']]) {
    const pathname = `${prefix}/${section}/`;
    const html = await htmlFor(pathname);
    const node = schemas(html).find(item => item['@type'] === schemaType && item.url === site + pathname);
    const dates = pageDates[section];
    assert.equal(node?.datePublished, dates.datePublished, `${pathname}: published schema date`);
    assert.equal(node?.dateModified, dates.dateModified, `${pathname}: modified schema date`);
    const visible = html.match(/<p class="page-dates">([\s\S]*?)<\/p>/)?.[1] ?? '';
    assert(visible.includes(prefix ? 'Published:' : '공개일:'), `${pathname}: localized published label`);
    const expectedDates = dates.dateModified === dates.datePublished ? [dates.datePublished] : [dates.datePublished, dates.dateModified];
    assert.deepEqual([...visible.matchAll(/<time datetime="([^"]+)">[^<]+<\/time>/g)].map(m => m[1]), expectedDates, `${pathname}: visible dates match schema`);
  }
}
console.log('Bilingual landing page dates match their structured metadata.');

for (const prefix of ['', '/en']) {
  const canonicalPath = `${prefix}/services/geo-marketing/`;
  const canonicalURL = site + canonicalPath;
  for (const slug of ['geo-wikidocs-practical-guide', 'ai-visibility-repeat-measurement']) {
    const article = await htmlFor(`${prefix}/blog/${slug}/`);
    assert(article.includes(`href="${canonicalPath}"`), 'GEO service CTA links directly to the locale-specific destination');
    assert(!/href="(?:https:\/\/www\.itingcomms\.com)?\/(?:en\/)?(?:services\/)?geo\//.test(article), 'old GEO service CTA removed');
  }
  for (const old of ['/geo/', '/services/geo/']) {
    assert(!urls.includes(site + prefix + old), 'redirects are excluded from the sitemap');
    const page = await htmlFor(prefix + old);
    assert(page.includes(`http-equiv="refresh" content="0; url=${canonicalURL}"`), 'static redirect points to the localized canonical');
    assert(page.includes(`href="${canonicalURL}"`), 'redirect includes a direct fallback link');
  }
  const social = await htmlFor(prefix + '/social/');
  assert(social.includes('href="https://www.linkedin.com/company/144297049/"'), 'official LinkedIn link');
  assert(social.includes(`property="og:image" content="${site}/assets/logo.png"`), 'Social preview image');
  const service = await htmlFor(canonicalPath);
  const visible = service.match(/class="service-updated">[^<]*<time datetime="([^"]+)"/)?.[1];
  assert(visible, 'GEO page has a visible review date');
  assert.equal(schemas(service).find(node => node['@type'] === 'WebPage')?.dateModified, visible, 'GEO visible and structured dates agree');
  assert(sitemap.includes(`<loc>${site}${canonicalPath}</loc><lastmod>${visible}</lastmod>`), 'GEO sitemap lastmod matches visible and structured date');

}
console.log('GEO link, fallback redirect, Social sharing and review date regressions passed.');

// GEO service evidence is directly visible, linked to published bilingual cases, and date matched.
for (const prefix of ['', '/en']) {
  const page = await htmlFor(prefix + '/services/geo-marketing/');
  const evidence = page.match(/<section [^>]*id="evidence">([\s\S]*?)<\/section>/)?.[1];
  assert(evidence, prefix + ': visible GEO evidence section');
  for (const slug of ['china-geo-repeat-visibility-case', 'geo-weekly-observation-incheon-05', 'geo-weekly-observation-incheon-06']) {
    const route = prefix + '/blog/' + slug + '/';
    assert(evidence.includes('href="' + route + '"'), prefix + ': case evidence link');
    assert(urls.includes(site + route), prefix + ': case page present in sitemap');
  }
  const feed = await readFile(path.join(root, prefix, 'feed.xml'), 'utf8');
  const items = [...feed.matchAll(/<item>([\s\S]*?)<\/item>/g)];
  const articleRoutes = urls.filter(url => url.startsWith(site + prefix + '/blog/') && !url.includes('/category/') && url !== site + prefix + '/blog/');
  assert.equal(items.length, articleRoutes.length, prefix + ': RSS includes all and only published articles');
  for (const [,item] of items) {
    const description = item.match(/<description>([\s\S]*?)<\/description>/)?.[1] ?? '';
    assert(description.includes('&lt;p&gt;') && description.length > 250, prefix + ': full content in RSS');
    assert(articleRoutes.includes(item.match(/<link>([^<]+)<\/link>/)?.[1]), prefix + ': canonical published RSS URL');
  }
  assert(Buffer.byteLength(feed) < 10_000_000, prefix + ': RSS size under Naver limit');
}
const ico = await readFile(path.join(root, 'favicon.ico'));
assert.equal(ico.readUInt16LE(0), 0, 'ICO reserved bytes');
assert.equal(ico.readUInt16LE(2), 1, 'ICO type');
assert(ico.readUInt16LE(4) >= 3, 'ICO multiple standard sizes');
console.log('GEO case evidence, full published RSS, and ICO compatibility tests passed.');
