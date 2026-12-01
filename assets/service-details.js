
/* ── NAV SCROLL ── */
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => nav.classList.toggle('shrunken', scrollY > 60), {passive:true});

const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ── HAMBURGER ── */
const hbg = document.getElementById('hbg');
const drawer = document.getElementById('drawer');
if (!nav?.hasAttribute('data-fcg-navigation')) {
hbg.addEventListener('click', () => {
  hbg.classList.toggle('open');
  drawer.classList.toggle('open');
  hbg.setAttribute('aria-expanded', drawer.classList.contains('open') ? 'true' : 'false');
});
drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  hbg.classList.remove('open');
  drawer.classList.remove('open');
  hbg.setAttribute('aria-expanded', 'false');
}));
}

/* ── SCROLL REVEAL ── */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if(e.isIntersecting){ e.target.classList.add('on'); io.unobserve(e.target); } });
}, { threshold: 0.08, rootMargin: '0px 0px -36px 0px' });
document.querySelectorAll('.rv').forEach(el => io.observe(el));

/* ── ACTIVE NAV ── */
const sections = document.querySelectorAll('section[id]');
const navLinks = [...document.querySelectorAll('.nav-links a')].filter(a => a.getAttribute('href')?.startsWith('#') && document.getElementById(a.hash.slice(1)));
// The shared navigation now uses page URLs. Do not read every section's layout
// on every scroll when no navigation item points to a local section.
if(navLinks.length){
  let scheduled=false;
  window.addEventListener('scroll',()=>{
    if(scheduled)return;scheduled=true;
    requestAnimationFrame(()=>{
      scheduled=false;let cur='';const y=scrollY;
      sections.forEach(s=>{if(y>=s.offsetTop-100)cur=s.id;});
      navLinks.forEach(a=>{const color=a.getAttribute('href')==='#'+cur?'var(--white)':'';if(a.style.color!==color)a.style.color=color;});
    });
  },{passive:true});
}

/* ── THEME TOGGLE ── */
(function() {
  const html = document.documentElement;
  const btn  = document.getElementById('theme-toggle');
  const KEY  = 'fcg-theme';
  const saved = localStorage.getItem(KEY);
  const preferLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  if(saved === 'light' || (!saved && preferLight)) html.classList.add('light');
  btn.addEventListener('click', () => {
    const isLight = html.classList.toggle('light');
    localStorage.setItem(KEY, isLight ? 'light' : 'dark');
  });
})();

/* ── LEAD CTA PREFILL ── */
document.querySelectorAll('.lead-cta[href="#contact"]').forEach(function(link) {
  link.addEventListener('click', function() {
    var serviceSelect = document.getElementById('serviceSelect');
    var requestType = document.getElementById('requestType');
    var messageField = document.getElementById('messageField');
    var message = link.dataset.message || '';
    var service = link.dataset.service || '';

    window.setTimeout(function() {
      if (serviceSelect && service) {
        var match = Array.from(serviceSelect.options).find(function(opt) {
          return opt.text === service || opt.text.indexOf(service) !== -1 || service.indexOf(opt.text) !== -1;
        });
        if (match) serviceSelect.value = match.text;
      }

      if (requestType && message) {
        if (/account|invoice|payment|billing|statement/i.test(message)) requestType.value = 'Accounts / Payments';
        else if (/admin|document|paia|privacy/i.test(message)) requestType.value = 'Administration';
        else if (/support|repair|assistance|fault|technical/i.test(message)) requestType.value = 'Technical Support';
        else if (/inspection|consultation|quote|package|proposal|new service|website/i.test(message)) requestType.value = 'Quotation / New Service';
        else requestType.value = 'General Enquiry';
        requestType.dispatchEvent(new Event('change'));
      }

      if (messageField && message && (!messageField.value.trim() || link.dataset.replaceMessage === 'true')) {
        messageField.value = message;
      }
    }, 150);
  });
});

/* ── FORMSUBMIT — contact form department routing ───────────────────── */
(function() {
  var form = document.getElementById('cf');
  var requestType = document.getElementById('requestType');
  var departmentName = document.getElementById('departmentName');
  var departmentEmail = document.getElementById('departmentEmail');
  var routeNote = document.getElementById('departmentRouteNote');
  var subject = form ? form.querySelector('input[name="_subject"]') : null;
  var routes = {
    'Quotation / New Service': { label: 'Sales Department', email: 'sales@futurecreativegroup.co.za', note: 'Sales Department' },
    'Technical Support': { label: 'Support Department', email: 'support@futurecreativegroup.co.za', note: 'Support Department' },
    'Accounts / Payments': { label: 'Accounts Department', email: 'account@futurecreativegroup.co.za', note: 'Accounts Department' },
    'Administration': { label: 'Admin Department', email: 'admin@futurecreativegroup.co.za', note: 'Admin Department' },
    'General Enquiry': { label: 'General Department', email: 'info@futurecreativegroup.co.za', note: 'General Enquiries' }
  };

  function selectedRoute() {
    var key = requestType && requestType.value ? requestType.value : 'General Enquiry';
    return routes[key] || routes['General Enquiry'];
  }

  function syncRoute() {
    if (!form) return;
    var route = selectedRoute();
    form.action = 'https://formsubmit.co/' + route.email;
    if (departmentName) departmentName.value = route.label;
    if (departmentEmail) departmentEmail.value = route.email;
    if (subject) subject.value = route.label + ' - Future Creative Group Website Enquiry';
    if (routeNote) routeNote.textContent = 'This enquiry will be routed to ' + route.note + '.';
  }

  if (requestType) requestType.addEventListener('change', syncRoute);
  syncRoute();

  if (form) {
    form.addEventListener('submit', function() {
      syncRoute();
      var btn = document.getElementById('cfbtn');
      if (!btn) return;
      btn.disabled = true;
      btn.innerHTML = '<svg style="animation:spin .8s linear infinite;width:15px;height:15px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg> Sending...';
    });
  }
})();
/* ── TESTIMONIALS CAROUSEL ── */
(function() {
  var track    = document.getElementById('testiTrack');
  var wrap     = document.getElementById('testiWrap');
  var dots     = document.querySelectorAll('.testi-dot');
  var prevBtn  = document.getElementById('testiPrev');
  var nextBtn  = document.getElementById('testiNext');
  if (!track || !wrap) return;

  var TOTAL   = 5;
  var current = 0;
  var timer   = null;
  var paused  = false;

  function goTo(idx) {
    current = ((idx % TOTAL) + TOTAL) % TOTAL;
    track.style.transform = 'translateX(-' + (current * 100) + '%)';
    dots.forEach(function(d, i) {
      d.classList.toggle('active', i === current);
    });
  }

  function startTimer() {
    clearInterval(timer);
    timer = setInterval(function() {
      if (!paused) goTo(current + 1);
    }, 5000);
  }

  if (prevBtn) prevBtn.addEventListener('click', function() { goTo(current - 1); startTimer(); });
  if (nextBtn) nextBtn.addEventListener('click', function() { goTo(current + 1); startTimer(); });

  dots.forEach(function(d) {
    d.addEventListener('click', function() {
      goTo(parseInt(d.dataset.idx));
      startTimer();
    });
  });

  wrap.addEventListener('mouseenter', function() { paused = true; });
  wrap.addEventListener('mouseleave', function() { paused = false; });

  var touchX = 0;
  wrap.addEventListener('touchstart', function(e) {
    touchX = e.changedTouches[0].clientX;
  }, { passive: true });

  wrap.addEventListener('touchend', function(e) {
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) {
      goTo(dx < 0 ? current + 1 : current - 1);
      startTimer();
    }
  }, { passive: true });

  // Init
  goTo(0);
  startTimer();
})();
