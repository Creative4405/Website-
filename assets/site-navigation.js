(() => {
 const nav=document.querySelector('#nav[data-fcg-navigation]'),drawer=document.querySelector('#drawer[data-fcg-drawer]'),hamburger=document.getElementById('hbg');
 if(!nav||!drawer||!hamburger||nav.dataset.navigationReady)return;nav.dataset.navigationReady='true';
 const desktop=matchMedia('(min-width:1280px)'),hover=matchMedia('(hover:hover) and (pointer:fine)'),groups=[...nav.querySelectorAll('[data-nav-group]')],accordions=[...drawer.querySelectorAll('.fcg-drawer-toggle')];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let openGroup=null,closeTimer,drawerTimer,hoverOpened=null;
 const panelTimers=new WeakMap();
 const button=g=>g.querySelector('.fcg-nav-toggle'),panel=g=>g.querySelector('.fcg-nav-panel'),links=g=>[...panel(g).querySelectorAll('.fcg-nav-panel-links a')];
 function hidePanel(group,animate=true){
  const list=panel(group);clearTimeout(panelTimers.get(group));
  if(!animate||reduced.matches||list.hidden){list.hidden=true;delete list.dataset.state;return;}
  list.dataset.state='closing';
  panelTimers.set(group,setTimeout(()=>{list.hidden=true;delete list.dataset.state;},160));
 }
 function closeGroup(restore=false,animate=true){clearTimeout(closeTimer);if(!openGroup)return;const previous=openGroup;openGroup=null;hoverOpened=null;button(previous).setAttribute('aria-expanded','false');hidePanel(previous,animate);if(restore)button(previous).focus({preventScroll:true});}
 function open(group,first=false,last=false){
  if(!desktop.matches)return;clearTimeout(closeTimer);if(openGroup!==group)closeGroup(false,false);for(const other of groups)if(other!==group&&panel(other).dataset.state==='closing')hidePanel(other,false);openGroup=group;button(group).setAttribute('aria-expanded','true');const list=panel(group);clearTimeout(panelTimers.get(group));delete list.dataset.state;list.hidden=false;
  const rect=group.getBoundingClientRect(),frame=nav.querySelector('.fcg-header-inner').getBoundingClientRect(),width=list.getBoundingClientRect().width;
  // Share the header container's edge and centre smaller panels on their trigger.
  const desired=group.dataset.navGroup==='services'?frame.left+(frame.width-width)/2:rect.left+rect.width/2-width/2;
  list.style.left=Math.max(frame.left,Math.min(desired,frame.right-width))-rect.left+'px';if(first)links(group)[last?links(group).length-1:0]?.focus();
 }
 function closeAccordion(t){t.setAttribute('aria-expanded','false');document.getElementById(t.getAttribute('aria-controls')).hidden=true;}
 function closeDrawer(restore=false,animate=true){const wasOpen=!drawer.hidden;clearTimeout(drawerTimer);drawer.inert=true;drawer.classList.remove('open');hamburger.classList.remove('open');hamburger.setAttribute('aria-expanded','false');hamburger.setAttribute('aria-label','Open navigation menu');document.documentElement.classList.remove('fcg-navigation-open');accordions.forEach(closeAccordion);if(animate&&wasOpen&&!reduced.matches){drawer.classList.add('is-closing');drawerTimer=setTimeout(()=>{drawer.hidden=true;drawer.classList.remove('is-closing');},180);}else{drawer.hidden=true;drawer.classList.remove('is-closing');}if(restore&&wasOpen)hamburger.focus({preventScroll:true});}
 nav.querySelectorAll('.fcg-nav-toggle').forEach(t=>t.disabled=false);hamburger.disabled=false;accordions.forEach(t=>t.disabled=false);
 for(const group of groups){
  button(group).addEventListener('click',()=>{if(openGroup===group&&hoverOpened===group){hoverOpened=null;return;}openGroup===group?closeGroup():open(group);});
  group.addEventListener('pointerenter',e=>{if(hover.matches&&e.pointerType==='mouse'){open(group);hoverOpened=group;}});
  group.addEventListener('pointerleave',()=>{hoverOpened=null;clearTimeout(closeTimer);closeTimer=setTimeout(()=>{if(openGroup===group&&!group.contains(document.activeElement))closeGroup();},220);});
  group.addEventListener('focusout',()=>setTimeout(()=>{if(openGroup===group&&!group.contains(document.activeElement))closeGroup();},0));
  group.querySelector('.fcg-nav-heading').addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open(group,true,e.key==='ArrowUp');}});
  panel(group).addEventListener('keydown',e=>{if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;const items=links(group),index=items.indexOf(document.activeElement);if(index<0)return;e.preventDefault();items[e.key==='Home'?0:e.key==='End'?items.length-1:(index+(e.key==='ArrowDown'?1:items.length-1))%items.length].focus();});
  panel(group).addEventListener('click',e=>{if(e.target.closest('a'))closeGroup();});
 }
 hamburger.addEventListener('click',()=>{if(!drawer.hidden&&!drawer.classList.contains('is-closing')){closeDrawer(true);return;}clearTimeout(drawerTimer);closeGroup(false,false);drawer.hidden=false;drawer.inert=false;drawer.classList.remove('is-closing');drawer.classList.add('open');hamburger.classList.add('open');hamburger.setAttribute('aria-expanded','true');hamburger.setAttribute('aria-label','Close navigation menu');document.documentElement.classList.add('fcg-navigation-open');if(!matchMedia('(pointer:coarse)').matches)drawer.querySelector('a')?.focus({preventScroll:true});});
 accordions.forEach(t=>t.addEventListener('click',()=>{const opening=t.getAttribute('aria-expanded')!=='true';accordions.forEach(closeAccordion);if(opening){t.setAttribute('aria-expanded','true');document.getElementById(t.getAttribute('aria-controls')).hidden=false;}}));
 drawer.addEventListener('click',e=>{if(e.target.closest('a'))closeDrawer();});
 // Header anchors, including the compact quotation action, also dismiss the drawer.
 nav.addEventListener('click',e=>{if(e.target.closest('a')){closeGroup();closeDrawer();}});
 document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target)&&!drawer.contains(e.target)){closeGroup();closeDrawer();}});
 document.addEventListener('focusin',e=>{if(!nav.contains(e.target)&&!drawer.contains(e.target)){closeGroup();closeDrawer();}});
 document.addEventListener('keydown',e=>{
  if(e.key==='Tab'&&!drawer.hidden&&!drawer.inert){
   const controls=[hamburger,...drawer.querySelectorAll('a,button:not([disabled])')].filter(el=>el.getClientRects().length&&!el.closest('[hidden]'));
   const first=controls[0],last=controls.at(-1);
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();return;}
   if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();return;}
  }
  if(e.key!=='Escape')return;if(openGroup){e.preventDefault();closeGroup(openGroup.contains(document.activeElement));return;}
  if(!drawer.hidden){e.preventDefault();const active=accordions.find(t=>t.getAttribute('aria-expanded')==='true'&&(t===document.activeElement||document.getElementById(t.getAttribute('aria-controls')).contains(document.activeElement)));if(active){closeAccordion(active);active.focus();}else closeDrawer(true);}
 });
 desktop.addEventListener('change',()=>{const active=document.activeElement,fromDrawer=drawer.contains(active),fromDesktop=nav.querySelector('.nav-links').contains(active),href=active.getAttribute('href');closeGroup(false,false);closeDrawer(false,false);if(desktop.matches&&fromDrawer){const destination=[...nav.querySelectorAll('.nav-links a')].find(a=>a.getAttribute('href')===href);(destination?.closest('.fcg-nav-panel')?button(destination.closest('[data-nav-group]')):destination||nav.querySelector('.nav-links a')).focus();}else if(!desktop.matches&&fromDesktop)hamburger.focus();});
 const current=()=>{for(const a of [...nav.querySelectorAll('a'),...drawer.querySelectorAll('a')]){const u=new URL(a.href,location.href);if(u.origin===location.origin&&u.pathname===location.pathname&&!u.hash)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}};current();addEventListener('hashchange',current);
 // CSS owns the responsive height; avoid leaving a stale inline height after a resize.
 addEventListener('resize',()=>{if(openGroup)open(openGroup);},{passive:true});
 // Keep the fixed shell in sync on initial paint, restored scroll positions and scrolling.
 let scrollQueued=false;
 const syncScroll=()=>{scrollQueued=false;nav.classList.toggle('shrunken',scrollY>60);};
 addEventListener('scroll',()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(syncScroll);}},{passive:true});
 addEventListener('pageshow',syncScroll);syncScroll();
 const themeButton=nav.querySelector('#theme-toggle');
 const labelTheme=()=>themeButton.setAttribute('aria-label',document.documentElement.classList.contains('light')?'Switch to dark theme':'Switch to light theme');
 labelTheme();new MutationObserver(labelTheme).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
})();
