/* Both language pages and their publication lists work without this script. */
(() => {
  const root = document.documentElement;
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('nav');
  const lang = document.querySelector('.language');
  const items = [...nav.querySelectorAll('a')];
  const cn = root.lang === 'zh-CN';
  const say = (en, zh) => cn ? zh : en;
  const setOpen = open => {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  };
  menu.hidden = false;
  root.classList.add('enhanced');
  menu.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setOpen(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('.header')) setOpen(false);
  });
  window.matchMedia('(max-width: 880px)').addEventListener('change', () => setOpen(false));

  // Keep a deep link to a paper usable when switching languages.
  const archive = document.querySelector('.more');
  function followHash() {
    const target = document.getElementById(location.hash.slice(1));
    if (target && archive.contains(target) && target !== archive) {
      archive.open = true;
      target.scrollIntoView({behavior:'instant'});
    }
  }
  followHash();
  window.addEventListener('hashchange', followHash);
  const destination = lang.getAttribute('href');
  let pending = false;
  let langTimer;
  const sections = [...document.querySelectorAll('main section[id]')];
  const header = document.querySelector('.header');
  function highlight() {
    const line = header.offsetHeight + Math.min(150, window.innerHeight * .25);
    let here = 'about';
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= line) here = section.id;
    }
    const extra = location.hash.slice(1);
    if (here === 'grants' && extra === 'experience' &&
        Math.abs(document.querySelector('#grants').offsetTop - document.querySelector('#experience').offsetTop) < 10) here = 'experience';
    if (window.scrollY + window.innerHeight >= root.scrollHeight - 3 && extra !== 'experience') here = 'grants';
    for (const a of items) {
      if (a.hash === '#' + here) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    }
    // Wait until scrolling settles before updating the target of a sticky link.
    clearTimeout(langTimer);
    langTimer = setTimeout(() => {
      let anchor = window.scrollY < 80 ? '' : '#' + here;
      if (here === 'publications') {
        const visible = [...document.querySelectorAll('article.paper')].filter(p =>
          p.getClientRects().length && p.getBoundingClientRect().top < line &&
          p.getBoundingClientRect().bottom > header.offsetHeight);
        if (visible.length && document.querySelector('#publications h2').getBoundingClientRect().bottom < header.offsetHeight)
          anchor = '#' + visible[visible.length - 1].id;
      }
      lang.setAttribute('href', destination + anchor);
    }, 180);
    pending = false;
  }
  const schedule = () => {
    if (!pending) {pending = true; requestAnimationFrame(highlight);}
  };
  ['scroll','resize','hashchange','load','pageshow'].forEach(event => window.addEventListener(event,schedule,{passive:true}));
  archive.addEventListener('toggle',schedule);
  highlight();

  const status = document.querySelector('.toast');
  let hide;
  function notify(message) {
    clearTimeout(hide);
    status.textContent = message;
    hide = setTimeout(() => {status.textContent = '';}, 2200);
  }
  document.querySelectorAll('.copy').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', async () => {
      const isEmail = button.dataset.copy === 'email';
      const source = button.parentElement.querySelector(isEmail ? 'a' : 'code');
      try {
        await navigator.clipboard.writeText(source.textContent.trim());
      } catch {
        const range = document.createRange();
        range.selectNodeContents(source);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        if (!document.execCommand('copy')) {
          notify(say('Text selected. Use Ctrl+C or ⌘C to copy.','已选中文本，请按 Ctrl+C 或 ⌘C 复制'));
          return;
        }
        selection.removeAllRanges();
      }
      button.classList.add('done');
      setTimeout(() => button.classList.remove('done'), 1900);
      notify(isEmail ? say('Email address copied','邮箱已复制') : say('BibTeX copied','BibTeX 已复制'));
    });
  });
})();
