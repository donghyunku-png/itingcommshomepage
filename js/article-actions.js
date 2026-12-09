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
  const likesUrl = panel.dataset?.likesUrl;
  if (likesUrl && ['www.itingcomms.com', 'itingcomms.com'].includes(location.hostname)) {
    const button = buttons[0];
    const count = button.querySelector('[data-article-count]');
    // Share the browser vote between language editions, not across articles.
    const stateKey = 'iting_article_like_v2:' + new URL(likesUrl).pathname;
    const formatter = new Intl.NumberFormat(english ? 'en' : 'ko-KR');
    let token = '';
    let liked = false;
    try {
      token = localStorage.getItem(stateKey + ':token') || '';
      liked = /^[a-f0-9]{64}$/.test(token) && localStorage.getItem(stateKey) === '1';
    } catch {}
    const draw = (number) => {
      button.setAttribute('aria-pressed', String(liked));
      count.textContent = formatter.format(number);
      count.hidden = false;
    };
    const request = async (method = 'GET') => {
      const response = await fetch(likesUrl, { method, credentials:'omit', referrerPolicy:'no-referrer',
        headers: method === 'GET' ? {} : { 'X-Article-Vote':token }, signal:AbortSignal.timeout(6000) });
      if (!response.ok) throw new Error('Like service unavailable');
      const result = await response.json();
      if (!Number.isSafeInteger(result.count) || result.count < 0) throw new Error('Invalid total');
      return result.count;
    };
    button.disabled = true;
    request().then((n)=>{ draw(n); button.disabled = false; }).catch(()=>{
      status.textContent = english ? 'Like total is temporarily unavailable.' : '지금은 공감 합계를 확인할 수 없어요.';
    });
    button.addEventListener('click', async () => {
      if (button.disabled) return;
      button.disabled = true;
      const next = !liked;
      try {
        if (!/^[a-f0-9]{64}$/.test(token)) {
          token = [...crypto.getRandomValues(new Uint8Array(32))].map(x=>x.toString(16).padStart(2,'0')).join('');
        }
        localStorage.setItem(stateKey + ':token',token);
        const n = await request(next ? 'PUT' : 'DELETE');
        liked = next;
        draw(n);
        try { localStorage.setItem(stateKey, liked ? '1' : '0'); } catch {}
        status.textContent = liked ? (english ? 'Like added.' : '공감을 남겼어요.') : (english ? 'Like removed.' : '공감을 취소했어요.');
      } catch { status.textContent = english ? 'Could not update the like. Please try again.' : '공감을 반영하지 못했어요. 다시 시도해 주세요.'; }
      finally { button.disabled = false; }
    });
  } else {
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
    renderVote();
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
  panel.hidden = false;
})();
