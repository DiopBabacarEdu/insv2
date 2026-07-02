(() => {
  const header = document.querySelector('[data-sticky-header]');
  const updateHeader = () => header?.classList.toggle('is-scrolled', window.scrollY > 6);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.category-nav-wrap');
  if (menu && nav) {
    menu.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      menu.setAttribute('aria-expanded', String(open));
    });
  }

  const globalSearch = document.querySelector('.global-search');
  const globalInput = document.querySelector('#global-search-input');
  const globalToggle = document.querySelector('[data-global-search-toggle]');
  const openSearch = () => {
    if (!globalSearch) return;
    globalSearch.classList.add('is-open');
    globalSearch.setAttribute('aria-hidden', 'false');
    globalToggle?.setAttribute('aria-expanded', 'true');
    window.setTimeout(() => globalInput?.focus(), 50);
  };
  const closeSearch = () => {
    if (!globalSearch) return;
    globalSearch.classList.remove('is-open');
    globalSearch.setAttribute('aria-hidden', 'true');
    globalToggle?.setAttribute('aria-expanded', 'false');
  };
  const submitSearch = () => {
    const q = globalInput?.value.trim();
    if (!q) { globalInput?.focus(); return; }
    const local = document.querySelector('#article-search');
    if (local) {
      local.value = q;
      local.dispatchEvent(new Event('input', { bubbles: true }));
      closeSearch();
      document.querySelector('#articles')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.location.href = `/?q=${encodeURIComponent(q)}#articles`;
    }
  };
  globalToggle?.addEventListener('click', openSearch);
  document.querySelector('[data-global-search-close]')?.addEventListener('click', closeSearch);
  document.querySelector('[data-global-search-submit]')?.addEventListener('click', submitSearch);
  globalInput?.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeSearch();
    if (event.key === 'Enter') submitSearch();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && globalSearch?.classList.contains('is-open')) closeSearch();
  });

  const social = window.INSIGHT221_CONFIG?.social || {};
  document.querySelectorAll('[data-social]').forEach(link => {
    const url = social[link.dataset.social];
    if (url && /^https?:\/\//.test(url)) {
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    } else {
      link.removeAttribute('href');
      link.setAttribute('aria-disabled', 'true');
      link.tabIndex = -1;
      link.classList.add('is-disabled');
      link.title = 'Lien à ajouter dans assets/site-config.js';
    }
  });

  const archiveRoot = document.querySelector('#articles-grid');
  const cards = archiveRoot ? [...archiveRoot.querySelectorAll('[data-article-card]')] : [];
  const chips = [...document.querySelectorAll('[data-filter]')];
  const search = document.querySelector('#article-search');
  const status = document.querySelector('.results-status');
  const empty = document.querySelector('.empty-state');
  let currentFilter = 'Tous';
  const hashMap = {
    '#agriculture': 'Agriculture & territoires',
    '#education': 'Éducation & société',
    '#democratie': 'Démocratie & médias',
    '#culture': 'Cultures & diasporas',
    '#technologies': 'Énergie & technologies'
  };

  function applyFilters() {
    if (!cards.length) return;
    const query = (search?.value || '').trim().toLocaleLowerCase('fr');
    let count = 0;
    cards.forEach(card => {
      const categoryOK = currentFilter === 'Tous' || card.dataset.category === currentFilter;
      const searchOK = !query || (card.dataset.search || '').toLocaleLowerCase('fr').includes(query);
      const show = categoryOK && searchOK;
      card.hidden = !show;
      if (show) count += 1;
    });
    if (status) status.innerHTML = `<strong>${count}</strong> analyse${count > 1 ? 's' : ''} disponible${count > 1 ? 's' : ''}`;
    if (empty) empty.hidden = count !== 0;
  }

  function chooseFilter(name, shouldScroll = false) {
    if (!cards.length) return;
    currentFilter = name || 'Tous';
    chips.forEach(chip => chip.classList.toggle('is-active', chip.dataset.filter === currentFilter));
    applyFilters();
    if (shouldScroll) document.querySelector('#articles')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  chips.forEach(chip => chip.addEventListener('click', () => chooseFilter(chip.dataset.filter, true)));
  search?.addEventListener('input', applyFilters);
  document.querySelector('[data-reset-filter]')?.addEventListener('click', () => {
    currentFilter = 'Tous';
    if (search) search.value = '';
    chooseFilter('Tous');
  });

  function applyHashFilter({ scroll = false } = {}) {
    const filter = hashMap[window.location.hash];
    if (filter) chooseFilter(filter, scroll);
  }
  applyHashFilter();
  window.addEventListener('hashchange', () => applyHashFilter());

  document.querySelectorAll('a[href^="/#"], a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', event => {
      const raw = anchor.getAttribute('href') || '';
      const hash = raw.includes('#') ? raw.slice(raw.indexOf('#')) : '';
      const targetFilter = hashMap[hash];
      if (!targetFilter || !cards.length) return;
      event.preventDefault();
      history.replaceState(null, '', hash);
      chooseFilter(targetFilter, true);
      nav?.classList.remove('is-open');
      menu?.setAttribute('aria-expanded', 'false');
    });
  });

  const query = new URLSearchParams(window.location.search).get('q');
  if (query && search) {
    search.value = query;
    applyFilters();
    window.setTimeout(() => document.querySelector('#articles')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
  } else {
    applyFilters();
  }

  document.querySelectorAll('[data-copy-link]').forEach(button => {
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        const original = button.innerHTML;
        button.textContent = 'Lien copié ✓';
        window.setTimeout(() => { button.innerHTML = original; }, 1600);
      } catch (_) {
        window.prompt('Copiez ce lien :', window.location.href);
      }
    });
  });

  const progress = document.querySelector('.reading-progress span');
  if (progress) {
    const updateProgress = () => {
      const root = document.documentElement;
      const max = root.scrollHeight - window.innerHeight;
      progress.style.width = `${max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0}%`;
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
  }
})();
