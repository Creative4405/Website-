import { createWorkspaceState } from './smart-workspace-state.js';
import { requestWorkspaceQuotation } from './smart-workspace-quotation.js';

// Render the same controls used by the future WebGL scene as an accessible
// 2D representation. The host provides verified service records and callbacks.
export function mountWorkspaceFloorplan(host, config, services, options = {}) {
  const state = createWorkspaceState(config);
  const serviceById = new Map(services.map(service => [service.slug, service]));
  const el = (tag, text, cls) => { const node = document.createElement(tag); if (text) node.textContent = text; if (cls) node.className = cls; return node; };
  const root = el('section', '', 'workspace-plan');
  root.setAttribute('aria-label', 'Explore the connected workplace');
  const heading = el('h2', 'Explore the connected workplace');
  const intro = el('p', 'Choose a room to explore related technology and services. This floor plan is illustrative.');
  const label = el('label', 'Technology layer', 'workspace-layer');
  const select = el('select');
  const names = {all:'All systems',network:'Network',security:'Security',cloud:'Cloud and digital',communications:'Communications',continuity:'Continuity'};
  for (const id of config.layers) { const option = el('option', names[id] || id); option.value = id; select.append(option); }
  label.append(select);
  const grid = el('div', '', 'workspace-plan-grid');
  grid.setAttribute('role', 'group'); grid.setAttribute('aria-label', 'Workspace zones');
  const panel = el('section', '', 'workspace-plan-detail');
  panel.setAttribute('aria-live', 'polite');
  const status = el('p', '', 'workspace-plan-status'); status.setAttribute('role', 'status');
  const quote = el('button', 'Request a quotation'); quote.type = 'button';
  const selected = el('p', 'No services selected.');
  const reset = el('button', 'Reset view'); reset.type = 'button';
  const buttons = new Map();
  let selectedTopic = null;
  for (const [index, zone] of config.zones.entries()) {
    const button = el('button', '', 'workspace-zone'); button.type = 'button';
    const number = el('span', String(index + 1).padStart(2, '0'), 'workspace-zone-number'); number.setAttribute('aria-hidden', 'true');
    button.append(number, el('span', zone.title)); button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => { state.selectZone(zone.id); selectedTopic = null; options.onSelectZone?.(zone.id); render(); });
    buttons.set(zone.id, button); grid.append(button);
  }
  function render() {
    const snapshot = state.getSnapshot(), zone = config.zones.find(item => item.id === snapshot.zone);
    const visible = new Set(state.visibleZones().map(item => item.id));
    for (const [id, button] of buttons) { button.hidden = !visible.has(id); button.setAttribute('aria-pressed', String(id === snapshot.zone)); }
    select.value = snapshot.layer;
    panel.replaceChildren();
    if (!zone) panel.append(el('h3', 'Select a workspace area'), el('p', 'Explore how existing FCG services can support different parts of a business.'));
    else {
      panel.append(el('h3', zone.title), el('p', 'Select a technology to explore related services:'));
      const topics=el('div','','workspace-topics');
      zone.topics.forEach((topic,index)=>{const button=el('button',topic,'workspace-topic');button.type='button';button.setAttribute('aria-pressed',String(index===selectedTopic));button.addEventListener('click',()=>{selectedTopic=index;options.onSelectTopic?.(zone.id,index);render();panel.querySelectorAll('.workspace-topic')[index]?.focus()});topics.append(button)});
      panel.append(topics);
      if(selectedTopic!==null && zone.topics[selectedTopic]){
        const topic=zone.topics[selectedTopic],keyword=topic.toLowerCase();
        const preferred=/email|hosting/.test(keyword)?'cloud-hosting':/calling/.test(keyword)?'voip':/cctv|access|intercom|alarm/.test(keyword)?'security':/wifi|wi-fi|cabling|network|router|rack/.test(keyword)?'networking':/website/.test(keyword)?'website-development':/marketing/.test(keyword)?'branding-digital':'it-support';
        const slug=zone.serviceSlugs.includes(preferred)?preferred:zone.serviceSlugs[0],service=serviceById.get(slug);
        const detail=el('div','','workspace-topic-detail');detail.append(el('h4',topic));
        if(service){detail.append(el('p',`Related service: ${service.title}`),el('p',service.description));
          const link=el('a','Explore related service');link.href=`/services/${slug}/`;detail.append(link);
          const add=el('button',snapshot.services.includes(slug)?'Added to quotation':'Add to quotation','workspace-topic');add.type='button';add.disabled=snapshot.services.includes(slug);add.addEventListener('click',()=>{state.toggleService(slug);render();quote.focus()});detail.append(document.createTextNode(' '),add)}
        detail.append(el('p','Our team can confirm equipment, scope and availability for your workplace.'));panel.append(detail);
      }
      const group = el('fieldset'); group.append(el('legend', 'Add a service to your quotation'));
      for (const slug of zone.serviceSlugs) {
        const service = serviceById.get(slug); if (!service) continue;
        const item = el('label', '', 'workspace-service-option'); const input = el('input'); input.type = 'checkbox'; input.dataset.service = slug; input.checked = snapshot.services.includes(slug);
        input.addEventListener('change', () => { state.toggleService(slug); render(); panel.querySelector(`input[data-service="${CSS.escape(slug)}"]`)?.focus(); });
        item.append(input, document.createTextNode(service.title)); group.append(item);
      }
      panel.append(group);
    }
    selected.textContent = snapshot.services.length ? `Selected: ${snapshot.services.map(id => serviceById.get(id)?.title || id).join(', ')}` : 'No services selected.';
    quote.disabled = !snapshot.services.length;
  }
  select.addEventListener('change', () => { state.setLayer(select.value); const current = state.getSnapshot().zone; if (current && !state.visibleZones().some(zone => zone.id === current)) state.resetView(), state.setLayer(select.value); options.onLayerChange?.(select.value); render(); });
  reset.addEventListener('click', () => { state.resetView(); options.onReset?.(); render(); });
  quote.addEventListener('click', async () => { quote.disabled = true; status.textContent = 'Preparing your quotation…'; try { await (options.requestQuotation || requestWorkspaceQuotation)(state.getSnapshot().services); } catch { status.textContent = 'The quotation form could not open. Please use the quotation link on the homepage.'; quote.disabled = false; } });
  root.append(heading, intro, label, grid, panel, selected, quote, reset, status); host.replaceChildren(root); render();
  return { state, selectZone(id,topic = null) { state.selectZone(id); selectedTopic = topic; render(); }, destroy() { root.remove(); } };
}
