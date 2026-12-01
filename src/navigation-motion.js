// Progressive menu motion. The shared CSS remains the fallback if this bundle is unavailable.
import { animate } from 'motion/mini';

const nav = document.querySelector('#nav[data-fcg-navigation]');
const drawer = document.querySelector('#drawer[data-fcg-drawer]');

if (nav && drawer) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const running = new Map();
  const scheduled = new Set();
  document.documentElement.classList.add('fcg-nav-motion');

  function cancel(element) {
    const control = running.get(element);
    if (!control) return;
    running.delete(element);
    control.cancel();
  }

  function play(element, keyframes, options) {
    if (reduced.matches) return;
    cancel(element);
    const control = animate(element, keyframes, {
      ease: [.22, 1, .36, 1],
      ...options
    });
    running.set(element, control);
    control.finished.then(() => {
      if (running.get(element) === control) cancel(element);
    }).catch(() => {});
  }

  function cancelWithin(container) {
    for (const element of [...running.keys()]) {
      if (element === container || container.contains(element)) cancel(element);
    }
  }

  function reveal(container, items) {
    if (reduced.matches) return;
    play(container, {
      opacity: [0, 1],
      transform: ['translateY(-7px) scale(.99)', 'translateY(0) scale(1)']
    }, { duration: .24 });
    items.forEach((item, index) => play(item, {
      opacity: [0, 1],
      transform: ['translateY(6px)', 'translateY(0)']
    }, { duration: .32, delay: Math.min(index, 5) * .026 }));
  }

  function schedule(element, action) {
    if (scheduled.has(element)) return;
    scheduled.add(element);
    requestAnimationFrame(() => {
      scheduled.delete(element);
      action();
    });
  }

  for (const panel of nav.querySelectorAll('.fcg-nav-panel')) {
    new MutationObserver(() => schedule(panel, () => {
      if (panel.hidden || panel.dataset.state === 'closing') {
        cancelWithin(panel);
        return;
      }
      reveal(panel, [
        ...panel.querySelectorAll('.fcg-nav-panel-links > li'),
        ...panel.querySelectorAll('.fcg-nav-feature, .fcg-nav-panel-foot')
      ]);
    })).observe(panel, { attributes: true, attributeFilter: ['hidden', 'data-state'] });
  }

  new MutationObserver(() => schedule(drawer, () => {
    if (drawer.hidden || !drawer.classList.contains('open')) {
      cancelWithin(drawer);
      return;
    }
    play(drawer, { opacity: [0, 1], transform: ['translateY(-8px)', 'translateY(0)'] }, { duration: .28 });
  })).observe(drawer, { attributes: true, attributeFilter: ['hidden', 'class'] });

  for (const list of drawer.querySelectorAll('.fcg-drawer-links')) {
    new MutationObserver(() => schedule(list, () => {
      if (list.hidden) {
        cancelWithin(list);
        return;
      }
      [...list.children].forEach((item, index) => play(item, {
        opacity: [0, 1], transform: ['translateY(6px)', 'translateY(0)']
      }, { duration: .27, delay: Math.min(index, 6) * .018 }));
    })).observe(list, { attributes: true, attributeFilter: ['hidden'] });
  }

  reduced.addEventListener('change', () => {
    if (reduced.matches) for (const element of [...running.keys()]) cancel(element);
  });
}
