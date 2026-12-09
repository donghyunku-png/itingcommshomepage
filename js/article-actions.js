(() => {
  const panel = document.querySelector('[data-article-actions]');
  if (!panel) return;
  const english = document.documentElement.lang === 'en';
  const buttons = [...panel.querySelectorAll('[data-article-vote]')];
  const share = panel.querySelector('[data-article-share]');
  const copy = panel.querySelector('[data-article-copy]');
  const fallback = panel.querySelector('[data-article-link-fallback]');
  const input = fallback.querySelector('input');
  const status = panel.querySelector('[role="status"]');
  const url = input.value;
  const key = 'iting_article_vote_v1:' + new URL(url).pathname;
  let vote = '';
  try { vote = localStorage.getItem(key) === 'up' ? 'up' : ''; } catch {}

  function renderVote() {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.articleVote === vote));
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const requested = button.dataset.articleVote;
      vote = vote === requested ? '' : requested;
      let saved = true;
      try {
        if (vote) localStorage.setItem(key, vote);
        else localStorage.removeItem(key);
      } catch { saved = false; }
      renderVote();
      if (!saved) status.textContent = english ? 'Your choice applies to this visit only.' : '선택은 이 방문에만 적용됩니다.';
      else if (!vote) status.textContent = english ? 'Feedback cleared.' : '선택을 취소했어요.';
      else status.textContent = english ? 'Choice saved in this browser.' : '이 브라우저에 선택을 저장했어요.';
    });
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      fallback.hidden = true;
      status.textContent = english ? 'Link copied.' : '링크를 복사했어요.';
    } catch {
      fallback.hidden = false;
      input.focus();
      input.select();
      status.textContent = english ? 'Copy the selected link to share it.' : '선택된 링크를 복사해 공유하세요.';
    }
  }
  copy.addEventListener('click', copyLink);
  if (typeof navigator.share === 'function') {
    share.hidden = false;
    share.addEventListener('click', async () => {
      try {
        await navigator.share({ title: document.querySelector('h1').textContent, url });
      } catch (error) {
        if (error?.name !== 'AbortError') await copyLink();
      }
    });
  }
  renderVote();
  panel.hidden = false;
})();
