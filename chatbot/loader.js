(() => {
  if (window.__fcgAssistant || /^\/(?:portal|fcgportal|auth)(?:\/|$)/i.test(location.pathname)) return;
  window.__fcgAssistant = true;
  const host = document.createElement('div'); host.id = 'fcg-assistant';
  const shadow = host.attachShadow({mode:'open'});
  const css = document.createElement('link'); css.rel='stylesheet'; css.href='/chatbot/launcher.css?v=20261019-reviews1';
  const launcher = document.createElement('button'); launcher.className='launcher'; launcher.type='button';
  launcher.setAttribute('aria-label','Open FCG Virtual Assistant'); launcher.setAttribute('aria-expanded','false');
  launcher.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-8 8H5l-4 3 1.8-6A8 8 0 1 1 20 11.5Z"/><path d="M6 10h9M6 14h6"/></svg><span class="launcher-tip">Your FCG advisor</span>';
  shadow.append(css,launcher); document.body.append(host);
  let widget, panelStyles, pending = false;
  const loadPanelStyles=()=>panelStyles||(panelStyles=new Promise((resolve,reject)=>{
    const link=document.createElement('link');link.rel='stylesheet';link.href='/chatbot/widget.css?v=20261019-reviews1';
    link.onload=resolve;link.onerror=()=>{panelStyles=null;link.remove();reject(Error('Assistant styles unavailable'));};shadow.append(link);
  }));
  launcher.addEventListener('click',async()=>{
    if(pending) return;
    if(widget) {widget.toggle();return;}
    pending=true; launcher.setAttribute('aria-busy','true');
    try { const [module]=await Promise.all([import('/chatbot/widget.mjs?v=20261020-managed1'),loadPanelStyles()]); widget=await module.mount(shadow,launcher); widget.toggle(); }
    catch { launcher.setAttribute('aria-label','Assistant unavailable. Try again'); const note=document.createElement('a'); note.className='load-error'; note.href='/contact/'; note.textContent='Unable to load. Contact our team →'; shadow.querySelector('.load-error')?.remove(); shadow.append(note); }
    finally {pending=false;launcher.removeAttribute('aria-busy');}
  });
})();
