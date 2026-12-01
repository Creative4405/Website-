// Section artwork is progressive: the vector diagram and all copy stay visible
// until a nearby 3D illustration has decoded. No initial offscreen image burst.
(() => {
  const images = document.querySelectorAll('.hp-nexus [data-nexus-src]');
  if (!images.length || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const image = entry.target;
      observer.unobserve(image);
      image.src = image.dataset.nexusSrc;
      image.decode().then(() => { image.parentElement.dataset.artReady = 'true'; }).catch(() => {});
    }
  }, { rootMargin: '160px' });
  images.forEach(image => observer.observe(image));
})();
