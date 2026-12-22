/* The animated replay in the Computer-Use Agent project, and its small version on the home page.
   Usage: <div class="stage" data-label="..."></div>. On the home page data-compact="computer-use-agent"
   also makes the picture open the link that ends in #computer-use-agent.
   The replay has its own clock t (seconds) and redraws itself completely from t, so it can be paused,
   resized or shown as a still at any moment. data/agent.json and the screenshots in img/ come from two
   saved sessions of the agent; only the pointer is added. */
(() => {
  'use strict';
  const BASE = new URL('.', document.currentScript.src).href;
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)');
  const C = {
    bg: '#0f1a2b', line: '#2c3e5a', ink: '#eef3fa', soft: '#aebdd0', blue: '#338ced', orange: '#e76624'
  };
  const SANS = '"Source Sans 3", "Segoe UI", sans-serif';
  const NARROW = 700; // stages narrower than this stack their parts; projects.css makes them taller

  // ---------- helpers ----------
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const part = (t, a, b) => clamp((t - a) / (b - a));
  const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const rgba = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${clamp(a)})`;
  };

  function text(c, s, x, y, o = {}) {
    c.font = `${o.weight || 400} ${o.size || 14}px ${SANS}`;
    c.fillStyle = o.color || C.ink;
    c.textAlign = o.align || 'left';
    c.textBaseline = o.base || 'alphabetic';
    c.fillText(s, x, y);
  }
  function wrap(c, s, width, size, weight = 400) {
    c.font = `${weight} ${size}px ${SANS}`;
    const out = [];
    let line = '';
    for (const word of s.split(' ')) {
      const next = line ? line + ' ' + word : word;
      if (line && c.measureText(next).width > width) { out.push(line); line = word; } else line = next;
    }
    return out.concat(line);
  }
  // Draws wrapped text whose first baseline is y; returns the baseline after the last line.
  function para(c, s, x, y, width, o = {}) {
    const size = o.size || 14, lead = o.lead || size * 1.35;
    for (const l of wrap(c, s, width, size, o.weight)) { text(c, l, x, y, o); y += lead; }
    return y;
  }
  function box(c, x, y, w, h, r = 4) {
    c.beginPath();
    c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
  }
  function dot(c, x, y, r, color) {
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = color; c.fill();
  }
  function hair(c, x1, y1, x2, y2) {
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
    c.strokeStyle = C.line; c.lineWidth = 1; c.stroke();
  }

  // ---------- the replay ----------
  function agent(sessions, compact, images) {
    const shots = [];
    let at = 0;
    sessions.forEach((s, si) => s.screens.forEach((p, i) => {
      const steps = .55 + 1.25 + .45, dur = steps + p.steps.length * 1.1 + 1.1;
      // Boxes appear from top to bottom as the scan line passes them.
      shots.push({ ...p, task: s.task, session: si, index: i, of: s.screens.length, start: at, scan: .55, plan: steps, dur, image: images[p.img] });
      at += dur;
    }));

    function screen(c, s, u, x, y, w, h) {
      const k = w / s.w, tall = s.h * k, last = s.boxes[s.steps[s.steps.length - 1].box];
      const need = clamp((last[1] + last[3]) * k - h * .8, 0, Math.max(0, tall - h));
      const scanned = part(u, s.scan, s.scan + 1.25), scroll = need * ease(part(u, s.scan + .2, s.scan + 1.25));
      const line = scanned * (need + h);
      c.save();
      box(c, x, y, w, h, 6); c.clip();
      c.fillStyle = '#fff'; c.fillRect(x, y, w, h);
      if (s.image) c.drawImage(s.image, x, y - scroll, w, tall);
      const n = Math.floor((u - s.plan) / 1.1), cur = clamp(n, 0, s.steps.length - 1), planned = u >= s.plan;
      const fade = planned ? 1 - .82 * part(u, s.plan, s.plan + .4) : 1;
      const targets = new Set(s.steps.map(q => q.box));
      let found = 0;
      s.boxes.forEach((b, i) => {
        const by = b[1] * k, bh = b[3] * k;
        if (scanned < 1 && by + bh / 2 > line) return;
        found++;
        if (planned && targets.has(i)) return;
        const young = clamp((line - by - bh / 2) / 70);
        box(c, x + b[0] * k, y + by - scroll, b[2] * k, bh, 3);
        c.fillStyle = rgba(C.blue, scanned < 1 ? lerp(.34, .07, young) : .07 * fade); c.fill();
        c.strokeStyle = rgba('#1c6fd1', .95 * fade); c.lineWidth = 1.4; c.stroke();
      });
      if (scanned > 0 && scanned < 1) {
        const ly = y + line - scroll, g = c.createLinearGradient(0, ly - 70, 0, ly);
        g.addColorStop(0, rgba(C.blue, 0)); g.addColorStop(1, rgba(C.blue, .28));
        c.fillStyle = g; c.fillRect(x, ly - 70, w, 70);
        c.fillStyle = C.blue; c.fillRect(x, ly - 1, w, 2);
      }
      if (planned) {
        const mid = q => { const b = s.boxes[q.box]; return [x + (b[0] + b[2] / 2) * k, y + (b[1] + b[3] / 2) * k - scroll]; };
        const badges = [];
        s.steps.forEach((q, i) => {
          if (i > n) return;
          const b = s.boxes[q.box], p = part(u - s.plan - i * 1.1, .35, .6);
          if (!p) return;
          const bx = x + b[0] * k, by = y + b[1] * k - scroll, bw = b[2] * k, bh = b[3] * k;
          box(c, bx - 2, by - 2, bw + 4, bh + 4, 4);
          c.fillStyle = rgba(C.orange, .13 * p); c.fill();
          c.strokeStyle = rgba(C.orange, p); c.lineWidth = 2.5; c.stroke();
          const same = s.steps.slice(0, i).filter(o => o.box === q.box).length, r = clamp(w / 62, 6.5, 9);
          badges.push([String(i + 1), bx + r + 1 + same * (r * 2 + 2), by - 2, r, p]);
        });
        for (const [s2, bx, by, r, p] of badges) {
          dot(c, bx, by, r + 1.5, rgba('#ffffff', p)); dot(c, bx, by, r, rgba(C.orange, p));
          text(c, s2, bx, by + .5, { size: r * 1.42, weight: 700, color: rgba('#ffffff', p), align: 'center', base: 'middle' });
        }
        const from = cur ? mid(s.steps[cur - 1]) : [x + w * .55, y + h * .82], to = mid(s.steps[cur]), m = ease(part(u - s.plan - cur * 1.1, 0, .5));
        const px = lerp(from[0], to[0], m), py = lerp(from[1], to[1], m), ring = part(u - s.plan - cur * 1.1, .5, .95);
        if (ring > 0 && ring < 1) { c.beginPath(); c.arc(px, py, 6 + ring * 24, 0, 7); c.strokeStyle = rgba(C.orange, 1 - ring); c.lineWidth = 3; c.stroke(); }
        const z = compact ? .8 : 1.1;
        c.save(); c.translate(px, py); c.scale(z, z);
        c.beginPath(); [[0, 0], [0, 17], [4.2, 13.2], [7, 19.5], [9.8, 18.2], [7.1, 12.2], [12.5, 11.8]].forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath();
        c.fillStyle = '#111'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke(); c.fill();
        c.restore();
      }
      c.restore();
      return { found, n };
    }

    return {
      length: at, still: shots[0].start + shots[0].dur - .4,
      draw(c, W, H, t) {
        const s = shots.find(q => t < q.start + q.dur) || shots[shots.length - 1], u = t - s.start, ratio = 1.47;
        const narrow = W < NARROW, pad = compact ? 0 : narrow ? 12 : 20;
        let vw = W, vh = H, vy = 0;
        if (!compact && narrow) { vw = W - pad * 2; vh = Math.min(vw / ratio, H - 370); vy = pad; }
        else if (!compact) { vw = Math.min((H - pad * 2) * ratio, W - 350); vh = Math.min(H - pad * 2, vw / 1.3); vy = (H - vh) / 2; }
        const blend = part(u, 0, .4), before = shots[(shots.indexOf(s) || shots.length) - 1]; // the loop closes smoothly
        if (blend < 1) screen(c, before, before.dur, pad, vy, vw, vh);
        c.globalAlpha = blend;
        const { found, n } = screen(c, s, u, pad, vy, vw, vh);
        c.globalAlpha = 1;
        if (compact) return;
        const x = narrow ? 20 : pad + vw + 26, w = W - x - (narrow ? 20 : 24);
        let y = narrow ? pad + vh + 28 : pad + 16;
        text(c, 'Task', x, y, { size: 13, color: C.soft });
        y = para(c, s.task[0].toUpperCase() + s.task.slice(1).replace(/\.$/, ''), x, y + 20, w, { size: 16, weight: 600, lead: 21 }) + 10;
        const status = [s.of > 1 && `Screen ${s.index + 1} of ${s.of}`, found ? `${found} elements found` : s.of < 2 && 'Reading the screen'];
        text(c, status.filter(Boolean).join(', '), x, y, { size: 14, color: C.soft });
        y += 18;
        hair(c, x, y, x + w, y); y += 26;
        s.steps.forEach((q, i) => {
          const k = part(u - s.plan - i * 1.1, 0, .35);
          if (!k) return;
          c.globalAlpha = k * (i === n || n >= s.steps.length ? 1 : .62);
          dot(c, x + 10, y - 5, 10, C.orange);
          text(c, String(i + 1), x + 10, y - 4.5, { size: 13, weight: 700, color: '#fff', align: 'center', base: 'middle' });
          y = para(c, q.text.replace(/\.$/, ''), x + 30, y, w - 30, { size: 15, lead: 19 }) + 12;
          c.globalAlpha = 1;
        });
      }
    };
  }

  // ---------- mounting ----------
  const load = async name => {
    const r = await fetch(BASE + name);
    if (!r.ok) throw new Error(`${name}: ${r.status}`);
    return r.json();
  };
  const picture = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = BASE + src; });
  const ICON = {
    pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 3h3v10H4zM9 3h3v10H9z"/></svg>',
    play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z"/></svg>'
  };

  async function mount(el) {
    const compact = 'compact' in el.dataset;
    const canvas = document.createElement('canvas'), c = canvas.getContext('2d'), button = document.createElement('button');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', el.dataset.label || '');
    button.type = 'button';
    el.append(canvas, button);
    let stage, W = 0, H = 0, t = .4, last = 0, frame = 0, visible = false, playing = !REDUCED.matches;

    const paint = () => {
      if (!stage || !W) return;
      const r = Math.min(devicePixelRatio || 1, 2.5);
      if (canvas.width !== Math.round(W * r) || canvas.height !== Math.round(H * r)) { canvas.width = Math.round(W * r); canvas.height = Math.round(H * r); }
      c.setTransform(r, 0, 0, r, 0, 0);
      c.globalAlpha = 1; c.fillStyle = C.bg; c.fillRect(0, 0, W, H);
      stage.draw(c, W, H, t);
    };
    const tick = ms => {
      t = (t + clamp((ms - last) / 1000, 0, .1)) % stage.length; last = ms; // the first frame can carry a timestamp before "last"
      paint();
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      const run = stage && playing && visible;
      if (run && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
      if (!run && frame) { cancelAnimationFrame(frame); frame = 0; }
      button.innerHTML = playing ? ICON.pause : ICON.play;
      button.setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation');
    };

    button.addEventListener('click', () => { playing = !playing; sync(); });
    const link = compact && document.querySelector(`a[href$="#${el.dataset.compact}"]`);
    if (link) { canvas.style.cursor = 'pointer'; canvas.addEventListener('click', () => link.click()); }
    new ResizeObserver(() => { W = canvas.clientWidth; H = canvas.clientHeight; paint(); }).observe(canvas);
    new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; sync(); }, { rootMargin: '60px' }).observe(el);

    try {
      const all = await load('data/agent.json'), sessions = compact ? all.slice(0, 1) : all, images = {};
      const names = sessions.flatMap(s => s.screens.map(p => p.img));
      (await Promise.all(names.map(picture))).forEach((im, i) => { images[names[i]] = im; });
      await Promise.all(['400 15px "Source Sans 3"', '600 15px "Source Sans 3"'].map(f => document.fonts.load(f))).catch(() => {});
      stage = agent(sessions, compact, images);
      if (!playing) t = stage.still;
      el.stage = { seek: v => { playing = false; t = v; sync(); paint(); }, length: stage.length };
      paint(); sync();
    } catch (err) {
      console.error('Animation could not load:', err);
      el.hidden = true; // the text next to it carries the content
    }
  }
  document.querySelectorAll('.stage').forEach(mount);
})();
