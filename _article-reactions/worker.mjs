import articles from './articles.mjs';
const allowed = new Set(articles);
const sitemap = 'https://www.itingcomms.com/sitemap.xml';
let catalog = new Set(), catalogUntil = 0;
async function published(article) {
  if (allowed.has(article)) return true;
  if (Date.now() >= catalogUntil || !catalog.size) {
    const response = await fetch(sitemap, { redirect:'follow', cf:{cacheEverything:true,cacheTtl:120} });
    if (!response.ok) throw new Error('Sitemap unavailable');
    const xml = await response.text();
    if (xml.length > 500000) throw new Error('Sitemap exceeds limit');
    catalog = new Set([...xml.matchAll(/<loc>https:\/\/www\.itingcomms\.com\/(?:en\/)?blog\/([a-z0-9-]{1,120})\/<\/loc>/g)].map(m => m[1]));
    catalogUntil=Date.now()+120000;
  }
  return catalog.has(article);
}
const origins = new Set(['https://www.itingcomms.com', 'https://itingcomms.com']);
const tokenPattern = /^[a-f0-9]{64}$/;
export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const method = request.method;
    const headers = new Headers({
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex',
      'Cache-Control': 'no-store',
      Vary: 'Origin'
    });
    if (origins.has(origin)) headers.set('Access-Control-Allow-Origin', origin);
    const send = (data, status = 200) => Response.json(data, { status, headers });
    if (origin && !origins.has(origin)) return send({ error:'origin' }, 403);
    const match = /^\/v1\/likes\/([a-z0-9-]{1,120})$/.exec(new URL(request.url).pathname);
    if (!match) return send({ error:'not_found' }, 404);
    if (method === 'OPTIONS') {
      if (!origin) return send({ error:'origin' }, 403);
      headers.set('Access-Control-Allow-Methods', 'GET, PUT, DELETE, OPTIONS');
      headers.set('Access-Control-Allow-Headers', 'X-Article-Vote');
      headers.set('Access-Control-Max-Age', '600');
      return new Response(null, { status:204, headers });
    }
    if (!['GET','PUT','DELETE'].includes(method)) return send({ error:'method' }, 405);
    const article = match[1];
    try {
      const token = request.headers.get('X-Article-Vote');
      if (method !== 'GET') {
      if (!origin || !tokenPattern.test(token ?? '') || Number(request.headers.get('Content-Length') || '0') > 0) return send({ error:'invalid_vote' },400);
      // The provider rate-limits mutations, but no IP address is written to the vote tables.
      const ip = request.headers.get('CF-Connecting-IP');
      if (!ip || !env.VOTE_LIMIT) return send({ error:'unavailable' },503);
      if (!(await env.VOTE_LIMIT.limit({key:ip})).success) return send({error:'rate_limit'},429);
      }
      if (!await published(article)) return send({ error:'not_found' },404);
      const count = env.DB.prepare('SELECT count FROM article_like_total WHERE article=?').bind(article);
      if (method === 'GET') return send({ count:(await count.first())?.count ?? 0 });
      const data = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
      const hash = [...new Uint8Array(data)].map(x=>x.toString(16).padStart(2,'0')).join('');
      const sql = method === 'PUT'
        ? 'INSERT INTO article_likes(article,token_hash) VALUES(?,?) ON CONFLICT DO NOTHING'
        : 'DELETE FROM article_likes WHERE article=? AND token_hash=?';
      const [, result] = await env.DB.batch([env.DB.prepare(sql).bind(article, hash), count]);
      return send({ count:result.results[0]?.count ?? 0 });
    } catch { return send({ error:'unavailable' },503); }
  }
};
