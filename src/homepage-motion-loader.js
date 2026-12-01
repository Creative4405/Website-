// Let the complete first frame paint before fetching decorative enhancements.
// The slider and all links work immediately through their existing fallback.
(() => {
  if (!document.querySelector('.hp-home .hp2')) return;
  let started = false;
  const inputs = ['pointerdown', 'keydown', 'scroll'];
  function start() {
    if (started) return;
    started = true;
    inputs.forEach(event => window.removeEventListener(event, start));
    const script = document.createElement('script');
    script.src = '/assets/homepage-motion.js?v=20261102-flagship1';
    script.async = true;
    document.body.appendChild(script);
  }
  function afterPaint() {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 1000 });
      else setTimeout(start, 0);
    }));
  }
  inputs.forEach(event => window.addEventListener(event, start, { once: true, passive: true }));
  if (document.readyState === 'complete') afterPaint();
  else window.addEventListener('load', afterPaint, { once: true });
})();
