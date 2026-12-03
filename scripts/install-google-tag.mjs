import path from 'node:path';
import { readFile, writeFile } from 'node:fs/promises';

const googleTag = `<!-- ITING_GOOGLE_TAG_START -->
<script defer src="/js/website-measurement.js?v=20261203"></script>
<!-- ITING_GOOGLE_TAG_END -->`;
const priorInstall = /<!-- ITING_GOOGLE_TAG_START -->[\s\S]*?<!-- ITING_GOOGLE_TAG_END -->/g;

export async function installGoogleTag(outputRoot, siteUrl, isReview) {
  const sitemap = await readFile(path.join(outputRoot, 'sitemap.xml'), 'utf8');
  for (const [, loc] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const url = new URL(loc);
    if (url.origin !== new URL(siteUrl).origin) throw new Error('Unexpected sitemap origin');
    const pathname = url.pathname.slice(1);
    const file = path.join(outputRoot, pathname.endsWith('/') || !pathname ? `${pathname}index.html` : pathname);
    const html = await readFile(file, 'utf8');
    const clean = html.replace(priorInstall, '');
    if (!/<head>/i.test(clean)) throw new Error(`Missing document head: ${pathname}`);
    if (/googletagmanager\.com\/(?:gtag\/js|gtm\.js|ns\.html)|google-analytics\.com\/(?:analytics|ga)\.js/i.test(clean)) {
      throw new Error(`Unexpected existing measurement script: ${pathname}`);
    }
    // Review output and drafts never load the production container.
    const next = isReview ? clean : clean.replace(/<head>/i, (head) => head + googleTag);
    if (next !== html) await writeFile(file, next);
  }
}
