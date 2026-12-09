import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const read = (p) => readFile(new URL('../' + p, import.meta.url), 'utf8');
const { slugs, englishSlugs } = JSON.parse(await read('.generated-blog.json'));
for (const [prefix, pages] of [['', slugs], ['en/', englishSlugs]]) {
  for (const slug of pages) {
    const path = prefix + 'blog/' + slug + '/';
    const html = await read(path + 'index.html');
    assert.equal((html.match(/data-article-actions hidden/g) || []).length, 1, path);
    assert.match(html, /data-article-vote="up" aria-pressed="false"/);
    assert.match(html, /data-article-vote="down" aria-pressed="false"/);
    assert.ok(html.includes('readonly value="https://www.itingcomms.com/' + path + '"'));
    assert.ok(html.includes('<script src="/js/article-actions.js" defer></script>'));
  }
  assert.doesNotMatch(await read(prefix + 'blog/index.html'), /data-article-actions/);
}

const code = await read('js/article-actions.js');
const storage = new Map();
function page({ lang = 'ko', slug = 'one', deny = false, shareError } = {}) {
  const element = (extra = {}) => ({
    hidden: true, textContent: '', attributes: {}, ...extra,
    setAttribute(k, v) { this.attributes[k] = v; },
    addEventListener(k, f) { this[k] = f; }
  });
  const path = (lang === 'en' ? '/en' : '') + '/blog/' + slug + '/';
  const input = { value: 'https://www.itingcomms.com' + path, focus() { this.focused = true; }, select() { this.selected = true; } };
  const fallback = element({ querySelector: () => input });
  const up = element({ dataset: { articleVote: 'up' } });
  const down = element({ dataset: { articleVote: 'down' } });
  const share = element(), copy = element(), status = element();
  const panel = element({ querySelectorAll: () => [up, down], querySelector: (key) => ({
    '[data-article-share]': share, '[data-article-copy]': copy,
    '[data-article-link-fallback]': fallback, '[role="status"]': status
  })[key] });
  const context = { URL,
    document: { documentElement: { lang }, querySelector: (s) => s === 'h1' ? { textContent: 'Story' } : panel },
    localStorage: { getItem: (k) => storage.get(k), setItem: (k, v) => storage.set(k, v), removeItem: (k) => storage.delete(k) },
    navigator: {
      clipboard: { async writeText(value) { if (deny) throw new Error('denied'); context.copied = value; } },
      async share(value) { if (shareError) throw Object.assign(new Error(), { name: shareError }); context.shared = value; }
    }
  };
  vm.runInNewContext(code, context);
  return { up, down, share, copy, input, fallback, panel, context };
}

let p = page();
assert.equal(p.panel.hidden, false);
p.up.click();
assert.equal(p.up.attributes['aria-pressed'], 'true');
p = page();
assert.equal(p.up.attributes['aria-pressed'], 'true');
p.down.click();
assert.equal(p.up.attributes['aria-pressed'], 'false');
assert.equal(p.down.attributes['aria-pressed'], 'true');
assert.equal(page({ slug: 'two' }).down.attributes['aria-pressed'], 'false');
p.down.click();
assert.equal(p.down.attributes['aria-pressed'], 'false');
assert.equal(storage.size, 0);
p = page({ lang: 'en' });
await p.copy.click();
assert.equal(p.context.copied, p.input.value);
await p.share.click();
assert.equal(p.context.shared.url, p.input.value);
p = page({ deny: true });
await p.copy.click();
assert.equal(p.fallback.hidden, false);
assert.ok(p.input.focused && p.input.selected);
p = page({ shareError: 'AbortError' });
await p.share.click();
assert.equal(p.context.copied, undefined);
console.log('Article actions passed: all localized public pages, reactions, canonical copy/share, manual fallback, and cancellation.');
