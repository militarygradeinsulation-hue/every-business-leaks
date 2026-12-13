/* =========================================================================
   AETHERIS — FORENSIC INSTRUMENT SURFACE (behavior)
   Additive. Every block is guarded: if the markup is absent it does nothing.
   Honors prefers-reduced-motion and the site's own "still" switch.
   ========================================================================= */
(() => {
  'use strict';

  const doc = document;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  const still = () => doc.body.classList.contains('still');
  const motionOn = () => !reduced.matches && !still();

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
    ['method', 'Method'],
    ['reports', 'Reports'],
    ['services', 'Pricing'],
    ['about', 'About'],
    ['podcast', 'Podcast'],
    ['questions', 'FAQ'],
    ['contact', 'Contact']
  ].filter(([id]) => doc.getElementById(id));

  let railLinks = [];
  let hudSection;
  let hudPct;

  function buildHud() {
    const progress = el('div', 'fx-progress');
    const hud = el('div', 'fx-hud', `
      <i class="fx-corner tl"></i><i class="fx-corner tr"></i>
      <i class="fx-corner bl"></i><i class="fx-corner br"></i>
      <div class="fx-hud-left"><i class="fx-led"></i><b class="fx-trace">0x0000</b><span class="fx-sec">00/00</span></div>
      <div class="fx-hud-right"><b class="fx-pct">000</b><span>%</span><span class="fx-clock">--:--:--</span></div>
    `);
    // Connection sparks: small particles floating off the forearm areas.
    const connection = doc.querySelector('.connection');
    if (connection && !connection.querySelector('.fx-spark')) {
      ['s1','s2','s3','s4','s5','s6'].forEach((cls) => {
        const s = doc.createElement('span');
        s.className = 'fx-spark ' + cls;
        connection.appendChild(s);
      });
    }
    hud.setAttribute('aria-hidden', 'true');
    progress.setAttribute('aria-hidden', 'true');

    const trace = (Math.random() * 0xffff) | 0;
    hud.querySelector('.fx-trace').textContent = '0x' + trace.toString(16).toUpperCase().padStart(4, '0');
    hudSection = hud.querySelector('.fx-sec');
    hudPct = hud.querySelector('.fx-pct');

    doc.body.append(el('div', 'fx-aurora'), progress, hud);

    const clock = hud.querySelector('.fx-clock');
    const tick = () => { clock.textContent = new Date().toLocaleTimeString('en-GB', { hour12: false }); };
    tick();
    setInterval(tick, 1000);

    /* fade the corner readouts once the footer arrives */
    const footer = doc.querySelector('footer');
    if (footer && 'IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        hud.classList.toggle('fx-end', entry.isIntersecting);
      }, { rootMargin: '0px 0px -30% 0px' }).observe(footer);
    }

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

  /* ------------------------------------------------------------- 2. Reticle */

  function buildPointer() {
    if (!fine.matches) return;
    const reticle = el('div', 'fx-pointer', '<i></i>');
    const glow = el('div', 'fx-glow');
    reticle.setAttribute('aria-hidden', 'true');
    glow.setAttribute('aria-hidden', 'true');
    doc.body.append(glow, reticle);

    let seen = false;
    const place = (e) => {
      if (e.pointerType === 'touch') return;
      if (!seen) {
        seen = true;
        doc.documentElement.classList.add('fx-cursor');
        reticle.style.opacity = '1';
      }
      const x = e.clientX, y = e.clientY;
      reticle.style.transform = `translate3d(${x}px,${y}px,0)`;
      glow.style.transform = `translate3d(${x}px,${y}px,0)`;
    };

    doc.addEventListener('pointermove', place, { passive: true });
    doc.addEventListener('pointerdown', (e) => {
      reticle.classList.add('is-press');
      setTimeout(() => reticle.classList.remove('is-press'), 180);
    }, { passive: true });
    doc.addEventListener('pointerover', (e) => {
      const hot = e.target.closest && e.target.closest('a,button,summary,input,textarea,select,[data-area],.glass');
      reticle.classList.toggle('is-hot', !!hot);
    }, true);
    doc.addEventListener('pointerleave', () => {
      reticle.style.opacity = '0';
      glow.style.opacity = '0';
      doc.documentElement.classList.remove('fx-cursor');
      seen = false;
    });
  }

  /* ----------------------------------------------------------- 3. Decoding */

  const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#/\\<>[]{}=+*—';

  function decode(node, duration = 950) {
    if (!motionOn()) return;
    const original = [];
    const walker = doc.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      if (n.nodeValue && n.nodeValue.trim()) original.push([n, n.nodeValue]);
    }
    if (!original.length) return;

    const label = (node.innerText || node.textContent).replace(/\s+/g, ' ').trim();
    node.setAttribute('aria-label', label);
    node.setAttribute('aria-busy', 'true');

    const total = original.reduce((a, [, t]) => a + t.length, 0);
    const start = performance.now();

    const step = (now) => {
      if (!motionOn()) {
        original.forEach(([t, v]) => (t.nodeValue = v));
        node.removeAttribute('aria-busy');
        return;
      }
      const p = Math.min(1, (now - start) / duration);
      const revealed = Math.floor(p * total);
      let i = 0;
      for (const [textNode, text] of original) {
        let out = '';
        for (const ch of text) {
          out += i < revealed || ch === ' ' ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
          i++;
        }
        textNode.nodeValue = out;
      }
      if (p < 1) raf(step);
      else {
        original.forEach(([t, v]) => (t.nodeValue = v));
        node.removeAttribute('aria-busy');
      }
    };
    raf(step);

    /* safety net: never leave a headline scrambled if frames are throttled */
    setTimeout(() => {
      original.forEach(([t, v]) => (t.nodeValue = v));
      node.removeAttribute('aria-busy');
    }, duration + 400);
  }

  /* -------------------------------------------------- 4. Section decoration */

  const ORDER = {
    method: '01', reports: '02', services: '03',
    about: '04', podcast: '05', questions: '06', contact: '07'
  };

  function decorateSections() {
    for (const [id, num] of Object.entries(ORDER)) {
      const sec = doc.getElementById(id);
      if (!sec) continue;
      const tag = sec.querySelector('.tag');
      if (tag && !tag.querySelector('.fx-idx')) {
        tag.classList.add('fx-tagged');
        tag.prepend(el('span', 'fx-idx', num));
      }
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

  /* ------------------------------------------------------------- 5. Hero */

  function decorateHero() {
    const hero = $('.hero');
    if (!hero) return;

    const h1 = hero.querySelector('h1');
    if (h1) decode(h1, 1000);

    /* corner frame + ruler over the portrait field */
    if (!hero.querySelector('.fx-frame-v')) {
      hero.append(
        el('div', 'fx-frame-v', '<i></i><i></i><i></i><i></i><span class="fx-ruler"></span>'),
        el('span', 'fx-annot a1', 'EVIDENCE LAYER 01'),
        el('span', 'fx-annot a2', 'SIGNAL FIELD // ACTIVE')
      );
    }

    /* telemetry strip */
    const actions = hero.querySelector('.actions');
    if (actions && !hero.querySelector('.fx-tel')) {
      const tel = el('div', 'fx-tel', `
        <span><i class="dot"></i><b>Signal live</b></span>
        <span>Mode <b>Observe</b></span>
        <span>Depth <b class="fx-hero-depth">0%</b></span>
      `);
      actions.insertAdjacentElement('afterend', tel);
    }

  }

  /* ----------------------------------------------------------- 6. Ticker */

  function buildTicker() {
    const stage = $('.stage');
    if (!stage || stage.nextElementSibling?.classList.contains('fx-ticker')) return;

    const items = [
      ['Missed calls', 'unanswered'],
      ['Ad spend', 'unlinked'],
      ['Same order', 'entered twice'],
      ['Handoff', 'signal lost'],
      ['Evidence', 'traceable'],
      ['Verdict', 'fixable'],
      ['Method', 'forensic']
    ];

    const line = items.map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('');
    const ticker = el('div', 'fx-ticker', `<div class="fx-track">${line}${line}</div>`);
    ticker.setAttribute('aria-hidden', 'true');
    stage.insertAdjacentElement('afterend', ticker);
  }

  /* ------------------------------------------------------ 7. Scroll engine */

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
      if (hudPct) hudPct.textContent = String(Math.round(p * 100)).padStart(3, '0');

      const heroDepth = $('.fx-hero-depth');
      if (heroDepth) heroDepth.textContent = Math.round(Math.min(1, scrollY / height) * 100) + '%';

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
        if (hudSection) {
          const i = sections.findIndex(([id]) => id === active);
          hudSection.textContent = String(i + 1).padStart(2, '0') + '/' + String(sections.length).padStart(2, '0');
        }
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

  /* --------------------------------------------------------- 9. Magnetism */

  function magnetize() {
    if (!fine.matches) return;
    $$('.hero .btn, .end .btn, .choices a').forEach((node) => {
      node.addEventListener('pointermove', (e) => {
        if (!motionOn()) return;
        const r = node.getBoundingClientRect();
        const dx = ((e.clientX - (r.left + r.width / 2)) / r.width) * 10;
        const dy = ((e.clientY - (r.top + r.height / 2)) / r.height) * 8;
        node.style.transform = `translate3d(${dx.toFixed(2)}px,${dy.toFixed(2)}px,0)`;
      });
      node.addEventListener('pointerleave', () => { node.style.transform = ''; });
    });
  }

  /* --------------------------------------------------- 10. Output feedback */

  function watchOutput() {
    const model = $('.model');
    const out = $('output');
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
    buildHud();
    buildPointer();
    decorateSections();
    decorateGlass();
    decorateFaq();
    decorateHero();
    buildTicker();
    scanReveals();
    magnetize();
    watchOutput();
    scrollEngine();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
