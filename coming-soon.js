'use strict';

(() => {
  const html = document.documentElement;
  html.classList.add('js');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = document.querySelector('#navlinks');
  const menu = document.querySelector('.menu');
  const header = document.querySelector('.nav');
  const motionBtn = document.querySelector('#motion-toggle');

  // Mobile / tablet hamburger menu (matches Home page behavior)
  function closeMenu() {
    if (!nav || !menu) return;
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
  }

  if (menu && nav) {
    menu.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        closeMenu();
        menu.focus();
      }
    });
    document.addEventListener('click', e => {
      if (nav.classList.contains('open') && header && !header.contains(e.target)) {
        closeMenu();
      }
    });
  }

  // Scrolled header styling
  const syncHeader = () => {
    if (header) header.classList.toggle('scrolled', scrollY > 18);
  };
  addEventListener('scroll', syncHeader, { passive: true });
  syncHeader();

  // Motion toggle synchronized with Home page localStorage preference
  let paused = reduced;
  try {
    if (localStorage.getItem('otari-motion') === 'paused') paused = true;
  } catch (_) {}

  function applyMotion() {
    html.classList.toggle('motion-paused', paused);
    if (motionBtn) {
      motionBtn.setAttribute('aria-pressed', String(paused));
      motionBtn.textContent = paused ? 'Enable motion' : 'Pause motion';
    }
  }
  applyMotion();

  if (motionBtn) {
    motionBtn.addEventListener('click', () => {
      paused = !paused;
      applyMotion();
      try {
        localStorage.setItem('otari-motion', paused ? 'paused' : 'on');
      } catch (_) {}
    });
  }

  // Subtle ambient starfield matching Home hero
  const canvas = document.querySelector('#cs-stars');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      let w = 0, h = 0, pts = [], raf = 0;
      const count = innerWidth < 600 ? 40 : 68;
      function resize() {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(devicePixelRatio || 1, 2);
        w = rect.width;
        h = rect.height;
        canvas.width = Math.max(1, Math.round(w * dpr));
        canvas.height = Math.max(1, Math.round(h * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        pts = Array.from({ length: count }, () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.4 + Math.random() * 1.4,
          v: 0.06 + Math.random() * 0.22,
          p: Math.random() * Math.PI * 2
        }));
      }
      function draw(t = 0) {
        if (!document.hidden) {
          ctx.clearRect(0, 0, w, h);
          for (const p of pts) {
            if (!reduced && !paused) {
              p.y -= p.v;
              p.x += Math.sin(t / 2200 + p.p) * 0.16;
              if (p.y < 0) p.y = h;
              if (p.x < 0) p.x = w;
              if (p.x > w) p.x = 0;
            }
            ctx.fillStyle = `rgba(255,203,129,${0.16 + 0.42 * (0.5 + 0.5 * Math.sin(t / 1100 + p.p))})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        if (!reduced) raf = requestAnimationFrame(draw);
      }
      resize();
      draw();
      new ResizeObserver(() => {
        resize();
        if (reduced) draw();
      }).observe(canvas);
      addEventListener('pagehide', () => cancelAnimationFrame(raf));
    }
  }

  // Smooth fade transition between internal pages (restores cleanly on bfcache back/forward)
  addEventListener('pageshow', () => {
    document.body.classList.remove('cs-leaving');
  });

  if (!reduced) {
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || /^https?:\/\//i.test(href)) return;
      const targetUrl = new URL(href, location.href);
      if (targetUrl.origin !== location.origin) return;
      if (targetUrl.pathname === location.pathname && targetUrl.hash) return;
      e.preventDefault();
      document.body.classList.add('cs-leaving');
      setTimeout(() => {
        location.href = href;
      }, 190);
    });
  }
})();
