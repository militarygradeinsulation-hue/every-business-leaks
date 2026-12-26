/* =========================================================================
   AETHERIS — FORENSIC INSTRUMENT SURFACE (behavior)
   Additive. Every block is guarded: if the markup is absent it does nothing.
   Honors prefers-reduced-motion and the site's own "still" switch.
   ========================================================================= */
(() => {
  'use strict';

  const doc = document;
  const $ = (s, r = doc) => r.querySelector(s);
  const $$ = (s, r = doc) => Array.from(r.querySelectorAll(s));
  const el = (tag, cls, html) => {
    const n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  const raf = requestAnimationFrame;

  /* ---------------------------------------------------------------- 1. HUD */

  const sections = [
    ['speed', 'Scan'], ['exposure', 'Leaks'], ['ai-leaks', 'AI leaks'], ['system', 'Method'], ['audit', 'Audits'], ['money-leak-check', 'Money leaks'], ['process', 'Process'],
    ['investigation', 'Investigate'], ['reports', 'Sample'], ['leadership', 'Team'],
    ['questions', 'FAQ'], ['contact', 'Contact']
  ].filter(([id]) => doc.getElementById(id));

  let railLinks = [];


  function buildHud() {
    const progress = el('div', 'fx-progress');
    // Connection sparks: small particles floating off the forearm areas.
    const connection = doc.querySelector('.connection');
    if (connection && !connection.querySelector('.fx-spark')) {
      ['s1','s2','s3','s4','s5','s6'].forEach((cls) => {
        const s = doc.createElement('span');
        s.className = 'fx-spark ' + cls;
        connection.appendChild(s);
      });
    }
    progress.setAttribute('aria-hidden','true');
    doc.body.append(el('div', 'fx-aurora'), progress);
    /* rail */
    if (sections.length > 2) {
      const rail = el('nav', 'fx-rail');
      rail.setAttribute('aria-label', 'Section progress');
      sections.forEach(([id, label]) => {
        const a = el('a');
        a.href = '#' + id;
        a.innerHTML = '<i></i><span>' + label + '</span>';
        rail.append(a);
      });
      doc.body.append(rail);
      railLinks = Array.from(rail.querySelectorAll('a'));
    }
  }

  function decorateGlass() {
    $$('.model').forEach((box) => {
      if (box.querySelector('.fx-console')) return;
      box.prepend(el('div', 'fx-console'));
      box.append(
        el('span', 'fx-brackets', '<i></i><i></i><i></i><i></i>'),
        el('span', 'fx-live', '<i></i>LIVE MODEL')
      );
    });

    $$('.casefile').forEach((card) => {
      const photo = card.querySelector('.photo');
      if (photo && !photo.querySelector('.fx-reticle')) photo.append(el('span', 'fx-reticle'));
      if (!card.querySelector('.fx-brackets')) {
        card.append(el('span', 'fx-brackets', '<i></i><i></i><i></i><i></i>'));
      }
    });

    $$('.guest-form').forEach((form) => {
      if (!form.querySelector('.fx-brackets')) {
        form.append(el('span', 'fx-brackets', '<i></i><i></i><i></i><i></i>'));
      }
    });

    const core = $('.core');
    if (core && !core.querySelector('.fx-ring')) core.append(el('i', 'fx-ring'));
  }

  function decorateFaq() {
    $$('.answers details').forEach((d, i) => {
      const s = d.querySelector('summary');
      if (!s || s.querySelector('.fx-q')) return;
      s.prepend(el('i', 'fx-q', 'Q' + String(i + 1).padStart(2, '0')));
    });
  }

  function scrollEngine() {
    let pending = false;

    const read = () => {
      pending = false;
      const height = innerHeight;
      const max = Math.max(1, doc.documentElement.scrollHeight - height);
      const p = Math.min(1, Math.max(0, scrollY / max));

      doc.documentElement.style.setProperty('--fx-rail', p.toFixed(4));
      doc.documentElement.style.setProperty('--fx-scroll-progress', p.toFixed(4));
      // Hands-close effect: ramps up as the user scrolls into the lower page.
      const handsP = Math.min(1, Math.max(0, (p - 0.45) / 0.55));
      doc.documentElement.style.setProperty('--fx-hands', handsP.toFixed(4));
      const bar = $('.fx-progress');
      if (bar) bar.style.transform = `scaleX(${p.toFixed(4)})`;
      let active = null;
      for (const [id] of sections) {
        const s = doc.getElementById(id);
        if (!s) continue;
        const r = s.getBoundingClientRect();
        if (r.top < height * 0.42 && r.bottom > height * 0.28) active = id;
      }
      if (active) {
        railLinks.forEach((a) => {
          if (a.hash === '#' + active) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      }
    };

    const schedule = () => {
      if (!pending) { pending = true; raf(read); }
    };

    for (const ev of ['scroll', 'resize', 'load', 'pageshow']) {
      addEventListener(ev, schedule, { passive: true });
    }
    new ResizeObserver(schedule).observe(doc.body);
    schedule();
  }

  /* ------------------------------------------------------- 8. Scan reveals */

  function scanReveals() {
    if (!('IntersectionObserver' in window)) {
      $$('.scene').forEach((s) => s.classList.add('fx-in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.style.setProperty('--fx-h', Math.round(e.target.getBoundingClientRect().height) + 'px');
        e.target.classList.add('fx-in');
        io.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -12% 0px' });
    $$('.scene').forEach((s) => io.observe(s));
  }

  function watchOutput() {
    const model = $('.model');
    const out = $('.model output');
    if (!model || !out) return;
    let timer;
    const flash = () => {
      out.classList.remove('fx-flash');
      void out.offsetWidth;
      out.classList.add('fx-flash');
      clearTimeout(timer);
      timer = setTimeout(() => out.classList.remove('fx-flash'), 600);
    };
    model.addEventListener('input', flash, true);
    model.addEventListener('click', (e) => {
      if (e.target.closest('.tabs button, #reset')) flash();
    }, true);
  }

  /* ---------------------------------------------------------------- boot */

  function boot() {
    if ($('.hero')) buildHud();
    decorateGlass();
    decorateFaq();
    scanReveals();
    watchOutput();
    scrollEngine();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
