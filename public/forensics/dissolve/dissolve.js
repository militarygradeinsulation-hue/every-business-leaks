/* Aetheris dissolve effect. No dependencies and no network calls.
   Each .ds-stage holds a picture, three canvases and a .ds-wordbox. The red field starts above the
   word box, so the effect follows the layout on every screen size. */
(() => {
  "use strict";
  // Pixel letters drawn from Krona One (SIL Open Font License): [width, 16 rows of bits].
  const GLYPHS = {"A":[16,0,960,960,2016,2016,3696,3696,3128,7224,7196,16380,16382,30734,28679,57351,0],"B":[14,0,16376,16380,14398,14350,14350,16380,16382,14366,14343,14343,14343,14366,16382,16376,0],"C":[14,0,508,2046,3998,7680,15360,14336,14336,14336,14336,15360,7680,3999,2047,508,0],"D":[14,0,16352,16376,14460,14366,14350,14343,14343,14343,14343,14350,14366,14460,16376,16352,0],"E":[12,0,4095,4095,3584,3584,3584,4094,4094,3584,3584,3584,3584,3584,4095,4095,0],"F":[13,0,8191,8191,7168,7168,7168,7168,8188,8188,7168,7168,7168,7168,7168,7168,0],"G":[16,0,2032,8188,15928,30720,61440,57344,57599,57599,57351,61447,30734,15996,8184,2032,0],"H":[14,0,14343,14343,14343,16383,16383,14343,14343,14343,14343,14343,14343,14343,14343,14343,0],"I":[3,0,7,7,7,7,7,7,7,7,7,7,7,7,7,7,0],"J":[5,0,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7],"K":[13,0,7183,7198,7228,7288,7408,7648,8128,8160,8176,7792,7288,7228,7198,7183,0],"L":[11,0,1792,1792,1792,1792,1792,1792,1792,1792,1792,1792,1792,2047,2047,2047,0],"M":[16,0,57359,61471,63551,64639,65271,61415,59335,58247,57607,57351,57351,57351,57351,57351,0],"N":[14,0,15367,16135,16327,16359,14847,14463,14367,14343,14343,14343,14343,14343,14343,14343,0],"O":[16,0,2016,8184,15996,28702,61454,57351,57351,57351,57351,61454,28702,15996,8184,2016,0],"P":[13,0,8184,8190,7198,7175,7175,7175,7175,7198,8190,8184,7168,7168,7168,7168,0],"Q":[16,0,2016,8184,15996,28702,61454,57351,57351,57351,57831,61694,30846,15996,8190,2031,0],"R":[13,0,8184,8190,7198,7175,7175,7175,7175,7198,8190,8184,7228,7196,7182,7183,0],"S":[15,0,4080,16382,32380,28672,28672,31228,16382,8159,7,7,24583,32318,32764,4080,0],"T":[13,0,8191,8191,224,224,224,224,224,224,224,224,224,224,224,224,0],"U":[14,0,14343,14343,14343,14343,14343,14343,14343,14343,14343,14343,15374,7998,4092,1008,0],"V":[15,0,28679,14350,14350,7196,7196,7196,3640,3640,1904,1904,992,992,992,448,0],"W":[22,0,3685255,1850119,1851150,925454,925212,986652,466492,466488,237368,244592,130032,127968,61920,57792,0],"X":[15,0,14350,7198,7740,3896,2032,992,992,992,2032,1904,3640,7740,15390,30735,0],"Y":[14,0,14343,7175,7694,3598,3868,1820,952,1008,496,480,224,224,224,224,0],"Z":[13,0,8191,8190,30,60,120,112,224,480,960,896,1792,3840,8191,8191,0],"0":[14,0,1008,4092,7998,7182,14343,14343,14343,14343,14343,14343,7182,7998,4092,1008,0],"1":[9,0,120,504,504,184,56,56,56,56,56,56,56,511,511,511,0],"2":[12,0,1008,4092,4030,1038,14,14,28,60,248,480,960,3968,4095,4095,0],"3":[13,0,4094,4094,62,120,240,1016,1020,798,7,7,15,4094,8188,2040,0],"4":[14,0,120,120,248,504,952,1848,3640,7224,15416,16383,16383,56,56,56,0],"5":[13,0,4094,4094,3584,3584,3584,4092,4094,2078,7,7,15,7998,8188,2040,0],"6":[14,0,504,2046,3996,7680,7168,8188,8190,15886,7175,7175,7183,4030,4092,1016,0],"7":[12,0,4095,4095,30,28,28,56,56,112,112,224,224,448,448,896,0],"8":[14,0,1008,4092,7998,7182,7198,4092,8190,16190,14351,14343,14351,7998,8188,2040,0],"9":[13,0,1008,4092,4030,7182,7175,7175,7999,4095,1015,7,14,3902,4092,2032,0],"?":[13,0,1016,8190,3999,7,15,510,508,448,448,0,0,480,480,480,0],"&":[18,0,31744,65280,126720,115647,115647,58172,128824,261688,237104,233456,230368,129008,131068,32318,0],".":[4,0,0,0,0,0,0,0,0,0,0,0,0,15,15,15,0]};
  const ROWS = 16;
  const RED = [173, 15, 12], DARK = [92, 7, 5], INK = "#f6efe4";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => reduced.matches || document.body.classList.contains("still");
  const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const hash = (i, b) => {
    let h = (Math.imul(i, 374761393) + Math.imul(b, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const compose = (text) => {
    const cells = [];
    let x = 0;
    for (const ch of text) {
      const g = GLYPHS[ch];
      if (!g) { x += 7; continue; }
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < g[0]; c++) if (Math.floor(g[r + 1] / 2 ** (g[0] - 1 - c)) % 2) cells.push(x + c, r);
      x += g[0] + 2;
    }
    return { cells, cols: Math.max(1, x - 2) };
  };

  function stage(host) {
    const [field, word, marks] = ["field", "word", "marks"].map((n) => host.querySelector(".ds-" + n));
    const box = host.querySelector(".ds-wordbox");
    const f = field.getContext("2d"), wc = word.getContext("2d"), mc = marks.getContext("2d");
    if (!f || !wc || !mc) return null;
    const { cells, cols } = compose(box.dataset.word);
    let W = 0, H = 0, cw = 0, ch = 0, px = 5, img, noise, wob, cell = 4, bx = 0, by = 0, start = 0.5, span = 0.2, dpr = 1;
    let mx = -1e5, my = -1e5, inside = false, heat = 0, last = 0, born = 0, sweepAt = -1e9, raf = 0, visible = false, progress = null;

    function layout() {
      const r = host.getBoundingClientRect(), b = box.getBoundingClientRect();
      if (!r.width || !r.height) return false;
      W = r.width; H = r.height; dpr = Math.min(2, devicePixelRatio || 1);
      px = W < 700 ? 4 : W > 1900 ? 7 : 5;
      cw = Math.ceil(W / px); ch = Math.ceil(H / px);
      field.width = cw; field.height = ch;
      field.style.width = cw * px + "px"; field.style.height = ch * px + "px";
      img = f.createImageData(cw, ch);
      noise = new Float32Array(cw * ch * 2);
      for (let i = 0; i < cw * ch; i++) { noise[i * 2] = hash(i, 1); noise[i * 2 + 1] = hash(i, 2); }
      wob = Array.from({ length: cw }, (_, i) => { const u = i / cw; return Math.sin(u * 9.3 + 1.7) * 0.5 + Math.sin(u * 27 + 0.4) * 0.32 + Math.sin(u * 71 + 2.9) * 0.18; });
      for (const c of [word, marks]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); c.style.width = W + "px"; c.style.height = H + "px"; }
      cell = b.width / cols; bx = b.left - r.left; by = b.top - r.top;
      const band = Math.max(90, Math.min(210, H * 0.24));
      span = band / H; start = (by - band * 0.72) / H;
      return true;
    }

    function drawField(now) {
      const t = now - born, from = progress === null ? start : progress;
      const intro = still() ? 0 : 1 - smooth(t / 1300);
      const s = (now - sweepAt) / 900, sy = s < 1 ? s * H : -1e4;
      const R = Math.max(90, Math.min(210, W * 0.14)), hot = heat > 0.002, d = img.data;
      for (let y = 0, i = 0, n = 0; y < ch; y++) {
        const Y = (y + 0.5) * px, along = Y / H, back = sy - Y, sweep = back > 0 && back < 90 ? (1 - back / 90) * 0.9 : 0;
        for (let x = 0; x < cw; x++, i += 4, n += 2) {
          let v = smooth((along + wob[x] * span * 0.45 - from + intro * 0.5) / span);
          if (sweep > v) v = sweep;
          if (hot) { const q = Math.hypot((x + 0.5) * px - mx, Y - my); if (q < R) v -= heat * smooth(1 - q / R) * 0.95; }
          const n2 = noise[n + 1], c = v < 0.97 && n2 < 0.34 * (1 - v) ? DARK : RED, k = 0.94 + n2 * 0.1;
          d[i] = c[0] * k; d[i + 1] = c[1] * k; d[i + 2] = c[2] * k; d[i + 3] = noise[n] < v * 1.02 ? 255 : 0;
        }
      }
      f.putImageData(img, 0, 0);
    }

    function drawWord(now) {
      const t = now - born;
      wc.setTransform(dpr, 0, 0, dpr, 0, 0); wc.clearRect(0, 0, W, H); wc.fillStyle = INK;
      const lv = still() ? 1 : t < 250 ? 0 : t < 450 ? 6 : t < 650 ? 4 : t < 850 ? 2 : 1;
      if (!lv) return;
      if (lv > 1) {
        const seen = new Set();
        for (let i = 0; i < cells.length; i += 2) {
          const a = Math.floor(cells[i] / lv), b = Math.floor(cells[i + 1] / lv), k = a * 100 + b;
          if (seen.has(k)) continue;
          seen.add(k); wc.fillRect(bx + a * lv * cell, by + b * lv * cell, lv * cell, lv * cell);
        }
        return;
      }
      const s = (now - sweepAt) / 900, sy = s < 1 ? s * H : -1e4, R = Math.max(70, W * 0.09), tick = Math.floor(now / 70), gap = cell >= 4 ? 0.6 : 0;
      for (let i = 0; i < cells.length; i += 2) {
        let x = bx + cells[i] * cell, y = by + cells[i + 1] * cell;
        if (sy > -1e3 && y < sy && y > sy - 60 && hash(i, tick) < 0.55) continue;
        if (heat > 0.002 && !still()) {
          const q = Math.hypot(x - mx, y - my);
          if (q < R) { const k = heat * (1 - q / R); if (hash(i, tick) < 0.14 * k) continue; x += Math.round((hash(i, tick + 9) * 2 - 1) * 2.4 * k) * cell; y += Math.round((hash(i, tick + 5) * 2 - 1) * 1.6 * k) * cell; }
        }
        // Snap to device pixels so neighbouring cells meet cleanly.
        const l = Math.round(x * dpr) / dpr, u = Math.round(y * dpr) / dpr;
        wc.globalAlpha = 0.91 + hash(i, 3) * 0.09;
        wc.fillRect(l, u, Math.round((x + cell) * dpr) / dpr - l - gap, Math.round((y + cell) * dpr) / dpr - u - gap);
      }
      wc.globalAlpha = 1;
    }

    function drawMarks(now) {
      mc.setTransform(dpr, 0, 0, dpr, 0, 0); mc.clearRect(0, 0, W, H);
      const s = (now - sweepAt) / 900;
      mc.fillStyle = INK;
      if (s < 1) { mc.globalAlpha = 1 - s * 0.6; mc.fillRect(0, s * H, W, 1.5); mc.globalAlpha = 1; }
      if (!inside) return;
      const r = Math.max(22, Math.min(42, W * 0.029)), g = mc.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, "#f6efe400"); g.addColorStop(Math.min(0.99, Math.max(0.01, mx / W)), INK); g.addColorStop(1, "#f6efe400");
      mc.lineWidth = 1.25; mc.strokeStyle = g; mc.beginPath(); mc.moveTo(0, my); mc.lineTo(W, my); mc.stroke();
      mc.strokeStyle = INK; mc.beginPath(); mc.moveTo(mx, my - r * 1.3); mc.lineTo(mx, my + r * 1.3); mc.stroke();
      mc.lineWidth = 2; mc.setLineDash([2, 3.6]); mc.beginPath(); mc.arc(mx, my, r, 0, 7); mc.stroke(); mc.setLineDash([]);
      const label = String.fromCharCode(65 + Math.min(15, Math.max(0, Math.floor(mx / W * 16)))) + (1 + Math.min(8, Math.max(0, Math.floor(my / H * 9))));
      const lx = mx > W - 110 ? mx - r - 44 : mx + r * 0.75, ly = Math.max(6, my - r - 26);
      mc.fillStyle = "#0b0a0a"; mc.fillRect(lx, ly, 40, 24); mc.lineWidth = 1.5; mc.strokeRect(lx, ly, 40, 24);
      mc.fillStyle = INK; mc.font = '500 14px "Plex Mono",monospace'; mc.textAlign = "center"; mc.textBaseline = "middle"; mc.fillText(label, lx + 20, ly + 13);
    }

    function frame() {
      raf = 0;
      if (!visible || document.hidden || !W) return;
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000), target = inside ? 1 : 0;
      last = now;
      heat = still() ? target : heat + (target - heat) * Math.min(1, dt * 9);
      if (Math.abs(target - heat) < 0.01) heat = target;
      drawField(now); drawWord(now); drawMarks(now);
      if (!still() && (now - born < 1400 || now - sweepAt < 950 || heat !== target || inside)) wake();
    }
    function wake() { if (!raf && visible) raf = requestAnimationFrame(frame); }

    const over = host.dataset.pointer === "off" ? null : host;
    if (over) {
      const move = (e) => { const r = host.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; inside = true; wake(); };
      const leave = () => { inside = false; wake(); };
      over.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" || inside) move(e); });
      over.addEventListener("pointerleave", leave);
      over.addEventListener("pointercancel", leave);
      over.addEventListener("pointerdown", (e) => {
        if (e.target.closest("a,button,input,label")) return;
        move(e);
        if (!still()) sweepAt = performance.now();
        wake();
      });
    }
    new ResizeObserver(() => { if (layout()) { visible ? wake() : 0; } }).observe(host);
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !born) born = performance.now();
      wake();
    }).observe(host);
    document.addEventListener("visibilitychange", wake);
    addEventListener("motionchange", wake);
    reduced.addEventListener("change", wake);
    layout();
    return {
      get rest() { return start; },
      set(p) { progress = p; wake(); },
    };
  }

  const stages = new Map([...document.querySelectorAll(".ds-stage")].map((el) => [el, stage(el)]));

  // The picture beside the scan form is the progress display: red clears while the real scan runs.
  const scan = stages.get(document.querySelector(".ds-scan")), result = document.getElementById("scan-result");
  if (scan && result) {
    let began = 0, raf = 0;
    const run = () => {
      const s = (performance.now() - began) / 1000;
      scan.set(-0.35 + (scan.rest + 0.2) * (s / (s + 5)));
      raf = requestAnimationFrame(run);
    };
    new MutationObserver(() => {
      const busy = !!result.querySelector(".scantimer");
      if (busy && !began) {
        began = performance.now();
        if (!still()) run();
      } else if (!busy && began) {
        cancelAnimationFrame(raf);
        began = 0;
        scan.set(null);
      }
    }).observe(result, { childList: true });
  }

  const motion = document.querySelector(".ds-hero #motion");
  if (motion) {
    motion.hidden = reduced.matches;
    motion.addEventListener("click", () => {
      const off = document.body.classList.toggle("still");
      motion.setAttribute("aria-label", off ? "Play animation" : "Pause animation");
      motion.querySelector("path").setAttribute("d", off ? "M8 5l10 7-10 7z" : "M9 6v12m6-12v12");
      dispatchEvent(new Event("motionchange"));
    });
  }
})();
