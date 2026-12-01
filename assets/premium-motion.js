/* ═══════════════════════════════════════════════════════════════
   FCG PREMIUM MOTION LAYER
   Non-destructive scroll / pointer motion enhancements.

   Does nothing unless the device is capable and the visitor has
   not requested reduced motion. Pairs with premium-motion.css.
   Safe to remove by deleting the <link>/<script> tags.
═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduceMotion.matches) return;

  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var wide = window.matchMedia('(min-width: 900px)').matches;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  root.classList.add('pm');

  /* ── shared rAF scroll bus ─────────────────────────────── */
  var scrollFns = [];
  var ticking = false;
  function pump() {
    ticking = false;
    for (var i = 0; i < scrollFns.length; i++) scrollFns[i]();
  }
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(pump);
  }, { passive: true });
  window.addEventListener('resize', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(pump);
  }, { passive: true });
  function onScroll(fn) { scrollFns.push(fn); fn(); }

  var IO = 'IntersectionObserver' in window;

  /* ═══════════════════════════════════════
     1 · SCROLL PROGRESS BAR
  ═══════════════════════════════════════ */
  (function () {
    var bar = document.createElement('div');
    bar.className = 'pm-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    onScroll(function () {
      var max = root.scrollHeight - root.clientHeight;
      var p = max > 0 ? root.scrollTop / max : 0;
      bar.style.transform = 'scaleX(' + clamp(p, 0, 1).toFixed(4) + ')';
    });
  })();

  /* ═══════════════════════════════════════
     2 · REVEAL DECORATION + OBSERVER
  ═══════════════════════════════════════ */
  (function () {
    var vh = window.innerHeight;
    var targets = document.querySelectorAll('.rv:not(.on), [data-pm], [data-pm-stagger], .eyebrow');

    function reveal(el) {
      el.classList.add('on', 'pm-in', 'pm-seen');
      if (el.hasAttribute('data-pm-stagger')) {
        var kids = el.children;
        for (var k = 0; k < kids.length; k++) kids[k].style.setProperty('--pm-i', k);
      }
    }

    if (!IO) {
      for (var n = 0; n < targets.length; n++) reveal(targets[n]);
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        reveal(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    for (var t = 0; t < targets.length; t++) {
      var el = targets[t];
      /* anything already on screen at load: show immediately, no wait */
      if (el.getBoundingClientRect().top < vh * 0.92) reveal(el);
      else io.observe(el);
    }
  })();

  /* ═══════════════════════════════════════
     3 · HERO — MESH · GRAIN · HEADLINE · PARALLAX
  ═══════════════════════════════════════ */
  (function () {
    var hero = document.getElementById('hero');
    if (!hero) return;

    var mesh = document.createElement('div');
    mesh.className = 'pm-mesh';
    mesh.setAttribute('aria-hidden', 'true');
    hero.insertBefore(mesh, hero.firstChild);

    var grain = document.createElement('div');
    grain.className = 'pm-grain';
    grain.setAttribute('aria-hidden', 'true');
    hero.appendChild(grain);

    /* headline: split into words, keeping <br> and <em> intact */
    var h1 = hero.querySelector('.hero-h1');
    if (h1 && !h1.dataset.pmSplit) {
      h1.dataset.pmSplit = '1';
      var i = 0;
      var frag = document.createDocumentFragment();
      Array.prototype.forEach.call(h1.childNodes, function (node) {
        if (node.nodeType === 3) {
          node.textContent.split(/(\s+)/).forEach(function (piece) {
            if (piece === '') return;
            if (/^\s+$/.test(piece)) { frag.appendChild(document.createTextNode(piece)); return; }
            var s = document.createElement('span');
            s.className = 'pm-word';
            s.style.setProperty('--pm-i', i++);
            s.textContent = piece;
            frag.appendChild(s);
          });
        } else if (node.nodeName === 'BR') {
          frag.appendChild(document.createElement('br'));
        } else {
          var w = document.createElement('span');
          w.className = 'pm-word';
          w.style.setProperty('--pm-i', i++);
          w.appendChild(node.cloneNode(true));
          frag.appendChild(w);
        }
      });
      h1.innerHTML = '';
      h1.appendChild(frag);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { h1.classList.add('pm-ready'); });
      });
    }

    /* pointer parallax (uses the `translate` property so it never
       fights the CSS `transform` entrance animations) */
    if (finePointer) {
      var o1 = hero.querySelector('.h-o1');
      var o2 = hero.querySelector('.h-o2');
      var grid = hero.querySelector('.h-grid-bg');
      var vis = hero.querySelector('.hero-vis');
      var tx = 0, ty = 0, cx = 0, cy = 0, running = false;

      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        tx = clamp((e.clientX - r.left) / r.width - 0.5, -0.5, 0.5);
        ty = clamp((e.clientY - r.top) / r.height - 0.5, -0.5, 0.5);
        if (!running) { running = true; requestAnimationFrame(spring); }
      });
      hero.addEventListener('pointerleave', function () { tx = 0; ty = 0; });

      function spring() {
        cx += (tx - cx) * 0.07;
        cy += (ty - cy) * 0.07;
        if (o1)   o1.style.translate   = (cx *  30) + 'px ' + (cy *  30) + 'px';
        if (o2)   o2.style.translate   = (cx * -24) + 'px ' + (cy * -24) + 'px';
        if (grid) grid.style.translate = (cx *  11) + 'px ' + (cy *  11) + 'px';
        if (vis)  vis.style.translate  = (cx * -16) + 'px ' + (cy * -12) + 'px';
        if (Math.abs(tx - cx) > 0.0005 || Math.abs(ty - cy) > 0.0005) {
          requestAnimationFrame(spring);
        } else { running = false; }
      }
    }

    /* scroll: gentle fade + drift as the hero leaves */
    var inner = hero.querySelector('.hero-inner');
    onScroll(function () {
      var vh = window.innerHeight;
      var y = window.scrollY || window.pageYOffset || 0;
      if (y > vh) return;
      var p = clamp(y / vh, 0, 1);
      if (inner) {
        inner.style.opacity = (1 - p * 0.9).toFixed(3);
        inner.style.translate = '0 ' + (p * 46).toFixed(1) + 'px';
      }
      mesh.style.opacity = (0.55 * (1 - p * 0.7)).toFixed(3);
    });
  })();

  /* ═══════════════════════════════════════
     4 · MAGNETIC BUTTONS
  ═══════════════════════════════════════ */
  if (finePointer) (function () {
    var btns = document.querySelectorAll('.hero-btns .btn, #final-cta .btn-fill, .btn-profile');
    Array.prototype.forEach.call(btns, function (btn) {
      btn.classList.add('pm-magnetic');
      var r = null;
      btn.addEventListener('pointerenter', function () { r = btn.getBoundingClientRect(); });
      btn.addEventListener('pointermove', function (e) {
        if (!r) r = btn.getBoundingClientRect();
        var mx = (e.clientX - r.left - r.width / 2) / r.width;
        var my = (e.clientY - r.top - r.height / 2) / r.height;
        btn.style.transform = 'translate3d(' + (mx * 12).toFixed(1) + 'px,' + (my * 10).toFixed(1) + 'px,0)';
      });
      btn.addEventListener('pointerleave', function () { r = null; btn.style.transform = ''; });
    });
  })();

  /* ═══════════════════════════════════════
     5 · 3D CARD TILT
  ═══════════════════════════════════════ */
  if (finePointer) (function () {
    var cards = document.querySelectorAll(
      '.svc, .why-card, .homepage-package-card, .fcg-cloud-card, .ind-card, .proc'
    );
    Array.prototype.forEach.call(cards, function (card) {
      card.classList.add('pm-tilt');
      var r = null;
      card.addEventListener('pointerenter', function () {
        r = card.getBoundingClientRect();
        card.classList.add('pm-tilting');
      });
      card.addEventListener('pointermove', function (e) {
        if (!r) r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          'perspective(900px) rotateX(' + (-py * 4.5).toFixed(2) + 'deg) rotateY(' +
          (px * 5.5).toFixed(2) + 'deg) translateY(-4px)';
      });
      card.addEventListener('pointerleave', function () {
        r = null;
        card.classList.remove('pm-tilting');
        card.style.transform = '';
      });
    });
  })();

  /* ═══════════════════════════════════════
     6 · STAT COUNT-UP
  ═══════════════════════════════════════ */
  if (IO) (function () {
    var els = document.querySelectorAll('.hero-stats .val, .hvc-mini-v, .hvc-big');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        count(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.6 });
    Array.prototype.forEach.call(els, function (el) { io.observe(el); });

    function count(el) {
      var first = el.firstChild;
      if (!first || first.nodeType !== 3) return;

      var prefix = '', suffix = '', target, node = first;

      if (/^\s*[\d,]+\s*$/.test(first.textContent)) {
        /* leading pure-number text node, e.g. "24" + <span>h</span> */
        target = parseInt(first.textContent.replace(/[^\d]/g, ''), 10);
      } else if (el.childNodes.length === 1) {
        var m = first.textContent.match(/^(\D*?)([\d,]+)(\D*)$/);
        if (!m || /[A-Za-z]/.test(m[1])) return;
        prefix = m[1]; suffix = m[3];
        target = parseInt(m[2].replace(/[^\d]/g, ''), 10);
      } else {
        return;
      }
      if (!isFinite(target)) return;

      var isYear = target >= 1900 && target <= 2100;
      var start = isYear ? target - 40 : 0;
      var t0 = performance.now();
      var dur = 1500;
      var fmt = (target >= 1000 && !isYear)
        ? function (n) { return n.toLocaleString('en-US'); }
        : String;

      (function tick(now) {
        var p = clamp((now - t0) / dur, 0, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        node.textContent = prefix + fmt(Math.round(start + (target - start) * eased)) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }
  })();

  /* ═══════════════════════════════════════
     7 · NAV HIDE / SHOW ON SCROLL
  ═══════════════════════════════════════ */
  (function () {
    var nav = document.getElementById('nav');
    if (!nav) return;
    var drawer = document.getElementById('drawer');
    var last = window.scrollY || 0;
    onScroll(function () {
      var y = window.scrollY || 0;
      var d = y - last;
      last = y;
      if (drawer && drawer.classList.contains('open')) { nav.classList.remove('pm-nav-up'); return; }
      if (y < 240) nav.classList.remove('pm-nav-up');
      else if (d > 6 && !nav.matches(':hover')) nav.classList.add('pm-nav-up');
      else if (d < -6) nav.classList.remove('pm-nav-up');
    });
  })();

  /* ═══════════════════════════════════════
     8 · BRAND MARQUEE  (#technologies, #partners)
  ═══════════════════════════════════════ */
  if (wide) (function () {
    var grids = document.querySelectorAll('#technologies .partners-grid, #partners .partners-grid');
    Array.prototype.forEach.call(grids, function (grid) {
      var items = Array.prototype.slice.call(grid.children);
      if (items.length < 4) return;

      var marquee = document.createElement('div');
      marquee.className = 'pm-marquee';
      marquee.setAttribute('aria-hidden', 'true');
      var track = document.createElement('div');
      track.className = 'pm-marquee-track';
      marquee.appendChild(track);

      items.forEach(function (it) { track.appendChild(it); });
      items.forEach(function (it) {
        var c = it.cloneNode(true);
        c.classList.add('pm-clone');
        track.appendChild(c);
      });

      marquee.style.setProperty('--pm-duration', (items.length * 4.4).toFixed(1) + 's');
      grid.parentNode.insertBefore(marquee, grid);
      grid.style.display = 'none';
    });
  })();

})();
