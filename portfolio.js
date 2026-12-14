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

    const menu = document.querySelector('.section-menu');
    const menuToggle = menu.querySelector('.menu-toggle');
    const sectionLinks = menu.querySelector('.section-links');
    let pinned = false;

    function setMenuOpen(open) {
      menuToggle.setAttribute('aria-expanded', String(open));
      sectionLinks.hidden = !open;
    }

    setMenuOpen(false);
    menuToggle.hidden = false;
    menu.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') setMenuOpen(true);
    });
    menu.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse' && !pinned && !sectionLinks.contains(document.activeElement)) setMenuOpen(false);
    });
    menuToggle.addEventListener('click', () => {
      pinned = !pinned;
      setMenuOpen(pinned);
    });
    menu.addEventListener('focusout', event => {
      if (!menu.contains(event.relatedTarget)) {
        pinned = false;
        setMenuOpen(false);
      }
    });
    menu.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !sectionLinks.hidden) {
        pinned = false;
        menuToggle.focus();
        setMenuOpen(false);
      }
    });
    sectionLinks.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (!link) return;
      pinned = false;
      setMenuOpen(false);
      const section = document.getElementById(link.hash.slice(1));
      if (section) {
        section.setAttribute('tabindex', '-1');
        section.focus({ preventScroll: true });
      }
    });
    document.addEventListener('pointerdown', event => {
      if (!menu.contains(event.target)) {
        pinned = false;
        setMenuOpen(false);
      }
    });

    const accessibility = document.querySelector('.accessibility');
    for (const input of accessibility.querySelectorAll('[data-setting]')) {
      const setting = input.dataset.setting;
      const storageKey = 'aneeta-portfolio-' + setting;
      try {
        input.checked = localStorage.getItem(storageKey) === 'true';
      } catch {
        // Browser storage is optional.
      }
      const applySetting = () => {
        document.documentElement.dataset[setting] = String(input.checked);
      };
      applySetting();
      input.addEventListener('change', () => {
        applySetting();
        try {
          localStorage.setItem(storageKey, String(input.checked));
        } catch {
          // The current page still honors the choice.
        }
      });
    }
    accessibility.hidden = false;
    accessibility.addEventListener('keydown', event => {
      if (event.key === 'Escape' && accessibility.open) {
        accessibility.open = false;
        accessibility.querySelector('summary').focus();
      }
    });
    accessibility.querySelector('a').addEventListener('click', () => {
      accessibility.open = false;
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
