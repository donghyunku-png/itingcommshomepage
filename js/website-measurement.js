(() => {
  const id = 'GTM-PRW6DWT9';
  const scope = ['www.itingcomms.com', 'itingcomms.com'];
  if (!scope.includes(location.hostname)) return;
  const key = 'iting_analytics_choice_v1';
  const english = document.documentElement.lang === 'en';
  const denied = {analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
  let choice = '';
  let gtmLoaded = false;
  try { choice = localStorage.getItem(key) || ''; } catch {}
  window.dataLayer = window.dataLayer || [];
  const gtag = function(){window.dataLayer.push(arguments);};
  gtag('consent','default',denied);
  function allowAnalytics() {
    if (gtmLoaded) return;
    gtmLoaded = true;
    gtag('consent','update',{...denied,analytics_storage:'granted'});
    window.dataLayer.push({'gtm.start': Date.now(), event:'gtm.js'});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtm.js?id=' + id;
    document.head.append(script);
  }
  if (choice === 'granted') allowAnalytics();
  const events = new Set(['geo_intro_click','contact_click','generate_lead']);
  window.itingMeasure = (event) => {
    if (choice === 'granted' && events.has(event)) window.dataLayer.push({event});
  };

  document.addEventListener('click', (e) => {
    const link = e.target instanceof Element && e.target.closest('a[href]');
    if (!link || e.defaultPrevented) return;
    const url = new URL(link.href,location.href);
    if (url.origin === 'https://geoinside.ai' && url.pathname.replace(/\/$/,'') === '/landing') {
      window.itingMeasure('geo_intro_click');
    } else if ((url.origin === location.origin && /^\/(?:en\/)?(?:index\.html)?$/.test(url.pathname) && url.hash === '#contact') ||
        (url.protocol === 'mailto:' && url.pathname.toLowerCase() === 'sales@itingcomms.com')) {
      window.itingMeasure('contact_click');
    }
  });
  const render = () => {
    const footer = document.querySelector('footer');
    const make = (tag,text) => Object.assign(document.createElement(tag), {textContent:text});
    const button = (label) => Object.assign(make('button',label), {type:'button'});
    const settings = button(english ? 'Analytics settings' : '방문 분석 설정');
    settings.className = 'measurement-settings';
    const panel = make('section','');
    panel.className = 'measurement-panel';
    panel.setAttribute('aria-label',english ? 'Optional visit analytics' : '선택 방문 분석');
    panel.hidden = choice !== '';
    const note = make('p',english ? 'Allow Google Analytics to measure visits and button use? The website and inquiry form work without it.' : 'Google Analytics로 방문과 버튼 이용을 분석할까요? 거부해도 사이트와 문의 양식을 이용할 수 있습니다.');
    const accept = button(english ? 'Allow analytics' : '분석 허용');
    const reject = button(english ? 'Decline' : '거부');
    const policy = make('a',english ? 'Privacy policy' : '개인정보처리방침');
    policy.href = english ? '/en/privacy.html' : '/privacy.html';
    panel.append(note, reject, accept, policy);
    (footer || document.body).append(settings);
    document.body.append(panel);
    settings.addEventListener('click', () => { panel.hidden = !panel.hidden; if (!panel.hidden) reject.focus(); });
    const select = (next) => {
      const withdrawn = choice === 'granted' && next === 'denied';
      choice = next;
      try { localStorage.setItem(key,next); } catch {}
      panel.hidden = true;
      if (next === 'granted') allowAnalytics();
      else if (withdrawn) { gtag('consent','update',denied); location.reload(); }
      settings.focus();
    };
    reject.addEventListener('click', () => select('denied'));
    accept.addEventListener('click', () => select('granted'));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',render,{once:true});
  else render();
})();
