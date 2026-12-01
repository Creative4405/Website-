// No Three.js download, GPU context or frame loop until Explore 3D is activated.
(() => {
  const hero = document.getElementById('hero');
  const root = hero?.querySelector('[data-fcg-machine]');
  const tools = hero?.querySelector('[data-machine-tools]');
  if (!root || !tools || tools.dataset.enhanced) return;
  tools.dataset.enhanced = 'true';
  tools.hidden = false;
  const toggle = tools.querySelector('[data-machine-open]');
  const actions = tools.querySelector('[data-machine-actions]');
  const status = tools.querySelector('[data-machine-status]');
  const play = tools.querySelector('[data-machine-play]');
  const tour = tools.querySelector('[data-machine-tour]');
  const caption = root.querySelector('[data-stage-caption]');
  const serviceLink = tools.querySelector('[data-machine-service]');
  const voipLink = tools.querySelector('[data-machine-voip]');
  const services = {engine:['it-support','IT Support & Maintenance'], admin:['networking','Wi-Fi & Network Infrastructure'], storefront:['website-development','Website Design & Development'], cabinet:['security','CCTV & Security Solutions'], cashdesk:['cloud-hosting','Cloud, Hosting & Business Email']};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let loading, ready = false, wanted = false, mounted = false, opened = false, dispose;

  function sync() {
    const active = ready && wanted;
    if(hero.dataset.experience==='nexus')hero.dataset.visual=(wanted||!opened)?'3d':'photo';
    if (active) hero.dataset.machine = 'ready';
    else delete hero.dataset.machine;
    actions.hidden = !active;
    toggle.setAttribute('aria-expanded', String(active));
    toggle.textContent = wanted ? 'View photography' : 'Explore live 3D ↗';
    const state = window.FCGHeroMachineDebug?.getState();
    const playing = !!state?.playing;
    if (state) for (const [name, value] of [['mode', state.mode], ['camera', state.camera], ['station', state.selected]]) {
      tools.querySelector(`[data-machine-${name}]`).value = value;
    }
    const service = services[state?.selected] || services.engine;
    voipLink.hidden = state?.selected !== 'cashdesk';
    serviceLink.href = `/services/${service[0]}/`;
    serviceLink.textContent = `Explore ${service[1]} ?`;
    play.textContent = playing ? 'Pause 3D' : 'Animate 3D';
    play.setAttribute('aria-pressed', String(playing));
    play.disabled = reduced.matches;
    play.title = reduced.matches ? 'Animation is off for your reduced-motion preference' : '';
    tour.disabled = reduced.matches;
    tour.setAttribute('aria-pressed', String(!!state?.touring));
    tour.textContent = state?.touring ? 'Stop scroll tour' : 'Scroll tour';
    window.FCGStageCaption?.update(caption, { ...state, active });
    if (ready) {
      root.inert = !active;
      root.hidden = !active;
      if (!active) window.FCGHeroMachine?.pause();
    }
  }
  function loadCaption() {
    if (window.FCGStageCaption) { window.FCGStageCaption.mount(caption); sync(); return; }
    if (caption.dataset.requested) return;
    caption.dataset.requested = 'true';
    const script = document.createElement('script');
    script.src = '/assets/flagship-stage.js?v=20261102-flagship1';
    script.async = true;
    script.onload = () => { window.FCGStageCaption?.mount(caption); sync(); };
    script.onerror = () => { script.remove(); delete caption.dataset.requested; };
    document.body.append(script);
  }
  async function load() {
    if (loading) return loading;
    loading = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '/assets/hero-machine.js?v=20261102-flagship1';
      script.async = true;
      script.onload = resolve;
      script.onerror = () => { script.remove(); reject(new Error('The 3D bundle could not load.')); };
      document.body.append(script);
    }).catch(error => { loading = undefined; throw error; });
    return loading;
  }
  toggle.addEventListener('click', async () => {
    wanted = !wanted;
    opened = true;
    if (!wanted) { status.textContent = ''; sync(); hero.dispatchEvent(new Event('fcg:hero-photo')); return; }
    if (ready) { status.textContent = ''; sync(); return; }
    sync();
    status.textContent = 'Preparing 3D; the page remains available.';
    toggle.setAttribute('aria-busy', 'true');
    try {
      await load();
      await document.fonts.ready;
      if (!wanted || mounted) return;
      mounted = true;
      root.hidden = false;
      root.inert = true;
      dispose = window.FCGHeroMachineMount(root, {
        onReady() {
          ready = true;
          status.textContent = reduced.matches ? 'Static 3D view; animation is off.' : '3D ready. Use the controls to explore.';
          sync();
          loadCaption();
        },
        onError() {
          wanted = false;
          status.textContent = '3D was interrupted. Photography and all services remain available.';
          toggle.disabled = true;
          sync();
          hero.dispatchEvent(new Event('fcg:hero-photo'));
        },
        onRestore() {
          toggle.disabled = false;
          status.textContent = '3D is available again. Choose Explore 3D to return.';
        },
        onStation() { sync(); }
      });
    } catch {
      dispose?.();
      root.hidden = true;
      mounted = false;
      wanted = false;
      loading = undefined;
      toggle.disabled = false;
      status.textContent = '3D is unavailable here. Photography and all services remain available.';
      sync();
      hero.dispatchEvent(new Event('fcg:hero-photo'));
    } finally {
      toggle.removeAttribute('aria-busy');
    }
  });
  play.addEventListener('click', () => {
    const api = window.FCGHeroMachine;
    if (window.FCGHeroMachineDebug?.getState().playing) api?.pause();
    else api?.play();
    sync();
  });
  tour.addEventListener('click', () => {
    const state = window.FCGHeroMachineDebug?.getState();
    window.FCGHeroMachine?.setScrollTour(!state?.touring);
    status.textContent = state?.touring ? 'Scroll tour stopped.' : 'Scroll to explore the connected system.';
    sync();
  });
  for (const [selector, method] of [['mode', 'setMode'], ['camera', 'setCamera'], ['station', 'focusStation']]) {
    tools.querySelector(`[data-machine-${selector}]`).addEventListener('change', event => {
      window.FCGHeroMachine?.[method](event.target.value);
      sync();
    });
  }
  // The existing hero Pause control stops both experiences, while Play keeps
  // 3D animation opt-in. Changing slides never starts an independent loop.
  hero.querySelector('[data-hero-play]').addEventListener('click', () => { window.FCGHeroMachine?.pause(); sync(); });
  hero.addEventListener('fcg:hero-slide', event => {
    if(!ready||!wanted)return;
    const module=[null,'storefront','cabinet','engine','cashdesk'][event.detail.index];
    if(module)window.FCGHeroMachine?.focusStation(module);else window.FCGHeroMachine?.setCamera('overview');
    sync();
  });
  reduced.addEventListener('change', () => { if (reduced.matches) window.FCGHeroMachine?.pause(); sync(); });
  window.addEventListener('pagehide', event => { if (!event.persisted) dispose?.(); });
})();
