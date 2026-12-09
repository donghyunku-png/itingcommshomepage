import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../js/article-search.js', import.meta.url), 'utf8');
for (const [prefix, title] of [['', '아티클 검색'], ['en/', 'Search articles']]) {
  for (const subpath of ['', 'category/geo/', 'category/company-news/', 'category/ai-trends/']) {
    const html = readFileSync(new URL(`../${prefix}blog/${subpath}index.html`, import.meta.url), 'utf8');
    assert.ok(html.includes(title));
    assert.match(html, /data-article-search[^>]* hidden>/);
    assert.match(html, /article-search\.js" defer/);
    assert.match(html, /class="blog-row">/);
    assert.doesNotMatch(html, /href="[^"]*\/review\//);
  }
}

const listeners = {};
const input = { value: '', focus() { this.focused = true; }, addEventListener(type, callback) { listeners[type] = callback; } };
const clear = {};
const status = {};
const form = {
  dataset: { count: '검색 결과 {count}건', empty: '검색 결과가 없습니다.' },
  querySelector: (name) => ({ input, button: clear, '[role="status"]': status })[name],
  addEventListener: input.addEventListener,
  hidden: true,
};
const rows = [
  ['인천 GEO 관찰 3주차', '중국 AI 검색 사례', 'GEO'],
  ['Search Console AI clicks', 'Clicks and CTR', 'AI Trends'],
  ['회사 소개', '광고·행사', '회사 소식'],
].map((fields) => ({ querySelectorAll: () => fields.map((textContent) => ({ textContent })) }));
runInNewContext(source, { document: { querySelector: () => form, querySelectorAll: () => rows } });
const hidden = () => rows.map((row) => row.hidden);
const search = (query) => { input.value = query; listeners.input({ isComposing: false }); };

assert.equal(form.hidden, false);
assert.deepEqual(hidden(), [false, false, false]);
input.value = '인천';
listeners.input({ isComposing: true });
assert.deepEqual(hidden(), [false, false, false]);
listeners.compositionend();
assert.deepEqual(hidden(), [false, true, true]);
search('  ＧＥＯ   중국  ');
assert.deepEqual(hidden(), [false, true, true]);
assert.equal(status.textContent, '검색 결과 1건');
search('SEARCH-console ctr');
assert.deepEqual(hidden(), [true, false, true]);
search('회사소식');
assert.deepEqual(hidden(), [true, true, false]);
search('<script>외부전송</script>');
assert.deepEqual(hidden(), [true, true, true]);
assert.equal(status.textContent, '검색 결과가 없습니다.');
listeners.reset({ preventDefault() {} });
assert.deepEqual(hidden(), [false, false, false]);
assert.equal(input.focused, true);
assert.equal(clear.hidden, true);
assert.equal(status.textContent, '');
console.log('Article search tests passed for both locales, keyword combinations, Korean input, and reset.');
