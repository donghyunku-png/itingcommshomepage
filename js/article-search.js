(() => {
  const form = document.querySelector('[data-article-search]');
  if (!form) return;
  const [input, clear, status] = ['input', 'button', '[role="status"]'].map((selector) => form.querySelector(selector));
  const normalize = (text) => text.normalize('NFKC').toLowerCase();
  const compact = (text) => normalize(text).replace(/[^\p{L}\p{N}\p{M}]/gu, '');
  const entries = Array.from(document.querySelectorAll('.blog-list .blog-row'), (row) => ({
    row,
    fields: Array.from(row.querySelectorAll('h2, .blog-row-copy > p, .blog-meta > span'), ({ textContent }) => compact(textContent)),
  }));

  function render() {
    const query = normalize(input.value.trim());
    const terms = query.split(/\s+/u).map(compact).filter(Boolean);
    let matched = 0;
    for (const { row, fields } of entries) {
      const matches = terms.every((term) => fields.some((field) => field.includes(term)));
      row.hidden = !matches;
      if (matches) matched += 1;
    }
    clear.hidden = !input.value;
    status.textContent = terms.length
      ? (matched ? form.dataset.count.replace('{count}', String(matched)) : form.dataset.empty)
      : '';
  }

  input.addEventListener('input', (event) => { if (!event.isComposing) render(); });
  input.addEventListener('compositionend', render);
  form.addEventListener('submit', (event) => { event.preventDefault(); render(); });
  form.addEventListener('reset', (event) => {
    event.preventDefault();
    input.value = '';
    render();
    input.focus();
  });
  render();
  form.hidden = false;
})();
