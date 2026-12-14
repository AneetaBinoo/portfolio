(() => {
  const preferenceKey = 'aneeta-portfolio-theme';
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  let preference;
  try {
    const saved = localStorage.getItem(preferenceKey);
    if (saved === 'dark' || saved === 'light') preference = saved;
  } catch {
    // The toggle still works when browser storage is disabled.
  }

  let toggle;
  function applyTheme() {
    const dark = preference ? preference === 'dark' : systemTheme.matches;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    toggle?.setAttribute('aria-pressed', String(dark));
  }

  applyTheme();
  systemTheme.addEventListener('change', applyTheme);

  document.addEventListener('DOMContentLoaded', () => {
    toggle = document.querySelector('.theme-toggle');
    applyTheme();
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      preference = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(preferenceKey, preference);
      } catch {
        // An unavailable storage backend does not affect this visit.
      }
      applyTheme();
    });

    const filters = document.querySelector('.project-filters');
    const buttons = [...filters.querySelectorAll('button')];
    const cards = document.querySelectorAll('.cards article');
    const status = document.querySelector('#project-status');
    filters.hidden = false;
    filters.addEventListener('click', event => {
      const selected = event.target.closest('button[data-filter]');
      if (!selected) return;
      const category = selected.dataset.filter;
      for (const button of buttons) button.setAttribute('aria-pressed', String(button === selected));
      let visible = 0;
      for (const card of cards) {
        card.hidden = category !== 'all' && card.dataset.category !== category;
        if (!card.hidden) visible++;
      }
      status.textContent = 'Showing ' + visible + ' of ' + cards.length + ' projects.';
    });
  });
})();
