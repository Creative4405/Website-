// Progressive enhancement for the homepage. Content remains visible if this
// bundle fails to load; the existing CSS supplies the interaction fallback.
import { animate } from 'motion/mini';

const main = document.querySelector('.hp-home .hp2');
if (main && !main.dataset.motionReady) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const desktopDepth = matchMedia('(min-width: 1100px) and (hover: hover) and (pointer: fine)');
  const rhythm = Object.freeze({ quick: .2, reveal: .44, hero: .52, stagger: .07, ease: [.22, 1, .36, 1] });
  const running = new Map();
  const originalStyles = new Map();

  function cancel(element) {
    const control = running.get(element);
    if (control) {
      running.delete(element);
      control.cancel();
    }
  }
  function play(element, keyframes, options) {
    if (!element || reduced.matches) return;
    cancel(element);
    if (!originalStyles.has(element)) originalStyles.set(element, new Map());
    const styles = originalStyles.get(element);
    for (const property of Object.keys(keyframes)) {
      if (!styles.has(property)) styles.set(property, [element.style.getPropertyValue(property), element.style.getPropertyPriority(property)]);
    }
    const control = animate(element, keyframes, { ease: rhythm.ease, ...options });
    running.set(element, control);
    // Keep the last control so changing the OS motion preference can also
    // cancel completed animations that are holding their final value.
    control.finished.catch(() => {});
  }

  // The slider owns selection, timing and accessibility. Motion only presents
  // the committed slide, so image-loading races and user pause remain intact.
  window.FCGHomeMotion = {
    slide({ heading, slide, picture, previousPicture }) {
      if (reduced.matches) return;
      for (const element of [heading, slide, picture, previousPicture]) cancel(element);
      if (previousPicture && previousPicture !== picture) {
        play(previousPicture, { opacity: [1, 0] }, { duration: rhythm.hero });
      }
      if (!picture.hasAttribute('data-image-error')) {
        play(picture, { opacity: [0, 1], transform: ['scale(1.025)', 'scale(1)'] }, { duration: rhythm.hero });
      }
      heading.getAnimations().forEach(animation => animation.cancel());
      play(heading, { opacity: [.84, 1], transform: ['translateY(12px)', 'translateY(0px)'] }, { duration: rhythm.reveal, delay: .03 });
      play(slide, { opacity: [.88, 1], transform: ['translateY(8px)', 'translateY(0px)'] }, { duration: rhythm.reveal, delay: .08 });
      const network = main.querySelector('[data-hero-network]');
      play(network, { transform: ['scale(.985)', 'scale(1)'], opacity: [.08, .15] }, { duration: rhythm.hero });
      const poster = main.querySelector('[data-hero-poster]');
      if (poster && main.querySelector('#hero').dataset.visual !== 'photo') {
        poster.getAnimations().forEach(animation => animation.cancel());
        play(poster, { transform: ['translateY(14px) scale(.985)', 'translateY(0px) scale(1)'] }, { duration: rhythm.hero, delay: .04 });
      }
    }
  };

  // Motion targets the card itself; existing border, color and arrow feedback
  // stays in CSS. Touch devices do not receive synthetic hover movement.
  for (const card of main.querySelectorAll('#services .hp-bento-link')) {
    let hovered = false;
    let tiltFrame = 0;
    let pointerX = 0, pointerY = 0;
    const update = () => {
      const active = hovered || card.matches(':focus-within');
      play(card, { transform: [getComputedStyle(card).transform, active ? 'translateY(-2px)' : 'translateY(0px)'] }, { duration: rhythm.quick });
      const number = card.querySelector('.hp-bento-index');
      if (number) play(number, { transform: [getComputedStyle(number).transform, active ? 'translateX(4px)' : 'translateX(0px)'] }, { duration: .26 });
    };
    card.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && finePointer.matches) {
        hovered = true;
        update();
      }
    });
    // Depth is limited to fine-pointer desktops and only while the pointer is
    // over the card. Keyboard and touch continue to use the regular feedback.
    card.addEventListener('pointermove', event => {
      if (reduced.matches || !desktopDepth.matches || event.pointerType !== 'mouse') return;
      pointerX = event.clientX; pointerY = event.clientY;
      if (tiltFrame) return;
      tiltFrame = requestAnimationFrame(() => {
        tiltFrame = 0;
        if (reduced.matches || !desktopDepth.matches || !hovered) return;
        const rect = card.getBoundingClientRect();
        const x = Math.max(-.5, Math.min(.5, (pointerX - rect.left) / rect.width - .5));
        const y = Math.max(-.5, Math.min(.5, (pointerY - rect.top) / rect.height - .5));
        card.style.setProperty('--service-pointer-x', `${(x + .5) * 100}%`);
        card.style.setProperty('--service-pointer-y', `${(y + .5) * 100}%`);
        if (Math.abs(x) + Math.abs(y) < .06) return;
        cancel(card);
        card.style.transform = `perspective(1000px) translateY(-2px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg)`;
      });
    }, { passive: true });
    card.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse' && finePointer.matches) {
        hovered = false;
        if (tiltFrame) { cancelAnimationFrame(tiltFrame); tiltFrame = 0; }
        card.style.removeProperty('--service-pointer-x');
        card.style.removeProperty('--service-pointer-y');
        update();
      }
    });
    card.addEventListener('focusin', update);
    card.addEventListener('focusout', event => {
      if (!card.contains(event.relatedTarget)) update();
    });
    desktopDepth.addEventListener('change', event => {
      if (event.matches) return;
      if (tiltFrame) { cancelAnimationFrame(tiltFrame); tiltFrame = 0; }
      hovered = false;
      card.style.removeProperty('--service-pointer-x');
      card.style.removeProperty('--service-pointer-y');
      update();
    });
  }

  for (const preview of main.querySelectorAll('#projects .pf-preview')) {
    const image = preview.querySelector('.pf-screen img');
    const update = active => play(image, {
      transform: [getComputedStyle(image).transform, active ? 'scale(1.02)' : 'scale(1)']
    }, { duration: .28 });
    preview.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && finePointer.matches) update(true);
    });
    preview.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse' && finePointer.matches && !preview.matches(':focus-visible')) update(false);
    });
    preview.addEventListener('focusin', () => update(true));
    preview.addEventListener('focusout', () => {
      if (!finePointer.matches || !preview.matches(':hover')) update(false);
    });
  }

  // Native activation is untouched. Scale is independent of transform so a
  // button never competes with its parent slide/reveal choreography.
  const pressed = new Set();
  const magnetic = new Set();
  let magneticFrame = 0, magneticTarget = null, magneticX = 0, magneticY = 0;
  const buttonFor = event => event.target.closest?.('.hp-button, .pf-button, .hp-hero-control');
  function press(button) {
    if (!button || pressed.has(button) || button.matches(':disabled, [aria-disabled="true"]')) return;
    pressed.add(button);
    play(button, { scale: [getComputedStyle(button).scale, '.98'] }, { duration: .1 });
  }
  function release(button) {
    if (!pressed.delete(button)) return;
    play(button, { scale: [getComputedStyle(button).scale, '1'] }, { duration: rhythm.quick });
  }
  // Delegate to the existing main element; offscreen buttons need no startup
  // queries or individual listeners, and dynamically rendered actions work too.
  main.addEventListener('pointerdown', event => { if (event.button === 0) press(buttonFor(event)); });
  main.addEventListener('pointermove', event => {
    const button = event.target.closest?.('.hp-button, .pf-button');
    if (!button || reduced.matches || !desktopDepth.matches || event.pointerType !== 'mouse') return;
    magneticTarget = button; magneticX = event.clientX; magneticY = event.clientY;
    if (magneticFrame) return;
    magneticFrame = requestAnimationFrame(() => {
      magneticFrame = 0;
      if (!magneticTarget || reduced.matches || !desktopDepth.matches) return;
      const rect = magneticTarget.getBoundingClientRect();
      const x = Math.max(-2, Math.min(2, (magneticX - rect.left - rect.width / 2) / rect.width * 4));
      const y = Math.max(-2, Math.min(2, (magneticY - rect.top - rect.height / 2) / rect.height * 4));
      magneticTarget.style.translate = `${x}px ${y}px`; magnetic.add(magneticTarget);
    });
  }, { passive: true });
  main.addEventListener('pointerout', event => {
    const button = buttonFor(event);
    if (button && !button.contains(event.relatedTarget)) {
      release(button); button.style.removeProperty('translate'); magnetic.delete(button);
      if (magneticTarget === button) magneticTarget = null;
    }
  });
  main.addEventListener('keydown', event => {
    const button = buttonFor(event);
    if (button && !event.repeat && (event.key === 'Enter' || (event.key === ' ' && button.tagName === 'BUTTON'))) press(button);
  });
  main.addEventListener('focusout', event => { const button = buttonFor(event); if (button && !button.contains(event.relatedTarget)) release(button); });
  for (const event of ['pointerup', 'pointercancel', 'keyup', 'blur']) {
    window.addEventListener(event, () => { for (const button of [...pressed]) release(button); });
  }

  // Only animate already-visible headings as they enter. No content starts
  // hidden, and observation waits for scroll to avoid offscreen layout work.
  let watching = false;
  function watchSections() {
    if (watching || reduced.matches || !('IntersectionObserver' in window)) return;
    watching = true;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        entry.target.dataset.revealed = 'true';
        if (!entry.target.contains(document.activeElement)) {
          if (entry.target.classList.contains('hp-service')) {
            const card = entry.target;
            const index = [...card.parentElement.children].indexOf(card);
            const delay = (index % 2) * .07;
            play(card.querySelector('.hp-bento-head'), { opacity: [.86, 1], transform: ['translateX(-8px)', 'translateX(0px)'] }, { duration: .42, delay });
            play(card.querySelector('.hp-bento-copy'), { opacity: [.94, 1], transform: ['translateY(10px)', 'translateY(0px)'] }, { duration: .48, delay: delay + .03 });
            play(card.querySelector('.hp-service-labels'), { opacity: [.9, 1], transform: ['translateY(7px)', 'translateY(0px)'] }, { duration: .42, delay: delay + .08 });
            play(card.querySelector('.hp-bento-action'), { opacity: [.9, 1], transform: ['translateY(5px)', 'translateY(0px)'] }, { duration: .4, delay: delay + .12 });
            continue;
          }
          const step = entry.target.classList.contains('hp-timeline-step');
          const index = step ? [...entry.target.parentElement.children].indexOf(entry.target) : 0;
          play(entry.target, { opacity: [.92, 1], transform: ['translateY(10px)', 'translateY(0px)'] }, { duration: rhythm.reveal, delay: step ? index * rhythm.stagger : 0 });
        }
      }
    }, { threshold: .1 });
    main.querySelectorAll('.hp-section-head, #services .hp-service, #projects .pf-home-heading, #process .hp-timeline-step, .hp-workspace-preview-inner').forEach(element => observer.observe(element));
  }
  window.addEventListener('scroll', watchSections, { once: true, passive: true });
  if (window.scrollY > 0 || ['#services', '#projects', '#process'].includes(location.hash)) watchSections();

  // The first entrance is CSS-owned so it never waits for this optional bundle.
  // Motion owns subsequent slide changes and interactive enhancements.
  const hero = main.querySelector('#hero');

  // Subtle pointer depth is limited to fine-pointer desktops. It never follows
  // scroll, does not replace the cursor and is removed for reduced motion.
  let depthFrame = 0;
  const resetDepth = () => {
    hero.querySelectorAll('.hp-hero-picture img').forEach(image => image.style.removeProperty('transform'));
    hero.style.removeProperty('--stage-depth-x');
    hero.style.removeProperty('--stage-depth-y');
  };
  hero.addEventListener('pointermove', event => {
    if (reduced.matches || !desktopDepth.matches || event.pointerType !== 'mouse' || depthFrame) return;
    const { clientX, clientY } = event;
    depthFrame = requestAnimationFrame(() => {
      depthFrame = 0;
      if (reduced.matches || !desktopDepth.matches) return;
      const rect = hero.getBoundingClientRect(), image = hero.querySelector('.hp-hero-picture.is-active img');
      if (image) image.style.transform = `translate3d(${((clientX - rect.left) / rect.width - .5) * 10}px, ${((clientY - rect.top) / rect.height - .5) * 8}px, 0) scale(1.025)`;
      if (hero.dataset.visual === '3d' && hero.dataset.machine !== 'ready') {
        hero.style.setProperty('--stage-depth-x', `${((clientX - rect.left) / rect.width - .5) * 12}px`);
        hero.style.setProperty('--stage-depth-y', `${((clientY - rect.top) / rect.height - .5) * 8}px`);
      }
    });
  }, { passive: true });
  hero.addEventListener('pointerleave', resetDepth);
  desktopDepth.addEventListener('change', () => {
    if (desktopDepth.matches) return;
    resetDepth();
    for (const button of magnetic) button.style.removeProperty('translate');
    magnetic.clear(); magneticTarget = null;
  });

  reduced.addEventListener('change', event => {
    if (event.matches) {
      for (const element of [...running.keys()]) cancel(element);
      for (const [element, styles] of originalStyles) {
        for (const [property, [value, priority]] of styles) {
          if (value) element.style.setProperty(property, value, priority);
          else element.style.removeProperty(property);
        }
      }
      originalStyles.clear();
      resetDepth();
      for (const button of magnetic) button.style.removeProperty('translate');
      magnetic.clear(); magneticTarget = null;
    } else if (window.scrollY > 0) watchSections();
  });
  main.dataset.motionReady = 'true';
}
