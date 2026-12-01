(() => {
  'use strict';
  const filterGroup = document.querySelector('.pf-filters');
  if (filterGroup) {
    const cards = [...document.querySelectorAll('[data-project-category]')];
    const count = document.querySelector('.pf-count');
    filterGroup.hidden = false;
    filterGroup.addEventListener('click', event => {
      const button = event.target.closest('button[data-filter]');
      if (!button) return;
      const category = button.dataset.filter;
      filterGroup.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      let visible = 0;
      cards.forEach(card => {
        card.hidden = category !== 'All Projects' && !card.dataset.projectCategory.split('|').includes(category);
        if (!card.hidden) visible++;
      });
      count.textContent = `${visible} ${visible === 1 ? 'project' : 'projects'}${category === 'All Projects' ? '' : ` · ${category}`}`;
    });
  }

  const dialog = document.querySelector('.pf-lightbox');
  if (dialog && typeof dialog.showModal === 'function') {
    const items = [...document.querySelectorAll('.pf-gallery [data-gallery]')];
    const image = dialog.querySelector('.pf-lightbox-stage img');
    const title = dialog.querySelector('#gallery-title');
    const position = dialog.querySelector('[data-position]');
    const previous = dialog.querySelector('[data-previous]');
    const next = dialog.querySelector('[data-next]');
    let current = 0;
    let opener;
    const show = index => {
      current = (index + items.length) % items.length;
      const item = items[current];
      image.src = item.href;
      image.alt = item.querySelector('img').alt;
      title.textContent = item.parentElement.querySelector('figcaption').textContent;
      position.textContent = `${current + 1} / ${items.length}`;
      previous.hidden = next.hidden = items.length < 2;
    };
    document.querySelectorAll('[data-gallery]').forEach(link => link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      show(Number(link.dataset.gallery));
      dialog.showModal();
      document.documentElement.classList.add('pf-modal-open');
      dialog.querySelector('[data-close]').focus();
    }));
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    previous.addEventListener('click', () => show(current - 1));
    next.addEventListener('click', () => show(current + 1));
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('keydown', event => {
      if (event.key === 'Tab') {
        const controls = [...dialog.querySelectorAll('button:not([hidden]):not([disabled])')];
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        show(current + (event.key === 'ArrowLeft' ? -1 : 1));
      }
    });
    dialog.addEventListener('close', () => {
      document.documentElement.classList.remove('pf-modal-open');
      opener?.focus({ preventScroll: true });
    });
  }

  // Visible by default: an interrupted script never leaves the portfolio hidden.
  if (!document.querySelector('.hp-home #projects') && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('pf-entered');
      observer.unobserve(entry.target);
    }), { threshold: 0.06 });
    const observeItems = () => document.querySelectorAll('.pf-section-head, .pf-card').forEach(item => observer.observe(item));
    observeItems();
  }
  const drawer = document.getElementById('drawer');
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !document.querySelector('#nav[data-fcg-navigation]') && drawer?.classList.contains('open')) {
      drawer.classList.remove('open');
      const toggle = document.getElementById('hbg');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.focus();
    }
  });
})();
