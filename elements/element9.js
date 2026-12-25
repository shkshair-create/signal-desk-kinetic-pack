// Batch 9 explainer elements: ten flat, slightly 3D-looking original objects for explainer shorts.
// traffic-light (three lamps light in turn, red then amber then green), stopwatch (hand sweeps round),
// trophy (cup rises and shines), magnifier (glass sweeps over a line), lightbulb (glows on),
// bar-rise-3d (three shaded bars with a depth face), coins (stack builds up), phone-ring (handset rings),
// arrow-3d (a shaded arrow that slides in), shield-check (shield drops, tick is drawn).
// Prop `kind` picks the object; `colorKey` picks the brand colour for the main shape (shading is a darker
// tone of the same colour). Clip 2.4 s, transparent background, drawn as SVG on a 700 x 700 box.
import { P, el } from '../engine/runtime.js';
const NS = 'http://www.w3.org/2000/svg';
function svg(parent, w, h) {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.setAttribute('width', w); s.setAttribute('height', h);
  s.setAttribute('overflow', 'visible'); parent.appendChild(s); return s;
}
function shape(s, tag, attrs) {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  s.appendChild(n); return n;
}
// Darken a #rrggbb colour by a fraction (0 = same, 0.5 = half as bright).
const dark = (hex, f) => {
  const h = String(hex).replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  const r = Math.round(((n >> 16) & 255) * (1 - f)), g = Math.round(((n >> 8) & 255) * (1 - f)), b = Math.round((n & 255) * (1 - f));
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
};
const SET = (node, v) => node.setAttribute('stroke-dashoffset', String(v));

const KINDS = {
  'traffic-light': (x) => {
    const s = x.svg(x.box, 700, 700);
    shape(s, 'rect', { x: 230, y: 60, width: 240, height: 580, rx: 60, fill: '#1B1B1F', stroke: x.col, 'stroke-width': 10 });
    const cols = ['#FF3B30', '#FFD60A', '#39D353'];
    const lit = cols.map((c, i) => {
      const cy = 170 + i * 180;
      shape(s, 'circle', { cx: 350, cy, r: 74, fill: dark(c, 0.55) });
      return shape(s, 'circle', { cx: 350, cy, r: 74, fill: c, opacity: 0 });
    });
    return (t) => lit.forEach((l, i) => {
      // Lamps light in turn, red then amber then green, and the green one stays lit.
      l.setAttribute('opacity', String(P(t, 0.2 + i * 0.45, 0.25).toFixed(3)));
    });
  },
  'stopwatch': (x) => {
    const s = x.svg(x.box, 700, 700);
    shape(s, 'rect', { x: 318, y: 40, width: 64, height: 60, rx: 10, fill: dark(x.col, 0.35) });
    shape(s, 'rect', { x: 300, y: 84, width: 100, height: 24, rx: 8, fill: dark(x.col, 0.2) });
    shape(s, 'circle', { cx: 350, cy: 390, r: 250, fill: x.col });
    shape(s, 'circle', { cx: 350, cy: 390, r: 200, fill: dark(x.col, 0.18) });
    shape(s, 'circle', { cx: 350, cy: 390, r: 200, fill: 'none', stroke: '#ffffff', 'stroke-opacity': 0.25, 'stroke-width': 6 });
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      shape(s, 'line', { x1: 350 + Math.sin(a) * 170, y1: 390 - Math.cos(a) * 170, x2: 350 + Math.sin(a) * 150, y2: 390 - Math.cos(a) * 150, stroke: '#ffffff', 'stroke-opacity': 0.7, 'stroke-width': 8, 'stroke-linecap': 'round' });
    }
    const hand = shape(s, 'line', { x1: 350, y1: 390, x2: 350, y2: 240, stroke: '#ffffff', 'stroke-width': 16, 'stroke-linecap': 'round' });
    shape(s, 'circle', { cx: 350, cy: 390, r: 18, fill: '#ffffff' });
    return (t) => {
      const a = P(t, 0.1, 1.8, 'inOutCubic') * 300;
      hand.setAttribute('transform', `rotate(${a.toFixed(2)} 350 390)`);
      hand.setAttribute('opacity', String(P(t, 0, 0.2)));
    };
  },
  'trophy': (x) => {
    const s = x.svg(x.box, 700, 700);
    shape(s, 'path', { d: 'M190 110 L510 110 L480 330 C470 410 420 450 350 450 C280 450 230 410 220 330 Z', fill: x.col });
    shape(s, 'path', { d: 'M190 150 C110 150 110 270 210 300 L225 280 C160 260 160 170 200 170 Z', fill: dark(x.col, 0.25) });
    shape(s, 'path', { d: 'M510 150 C590 150 590 270 490 300 L475 280 C540 260 540 170 500 170 Z', fill: dark(x.col, 0.25) });
    shape(s, 'rect', { x: 330, y: 440, width: 40, height: 90, fill: dark(x.col, 0.2) });
    shape(s, 'rect', { x: 230, y: 520, width: 240, height: 60, rx: 12, fill: dark(x.col, 0.35) });
    shape(s, 'rect', { x: 200, y: 570, width: 300, height: 70, rx: 14, fill: x.col });
    const shine = shape(s, 'path', { d: 'M255 160 L285 300 L305 300 L280 160 Z', fill: '#ffffff', opacity: 0.35 });
    return (t) => {
      const a = P(t, 0, 0.9, 'outBack');
      shine.style.opacity = (0.35 * P(t, 0.8, 0.5)).toFixed(3);
      shine.style.transform = `translateX(${((1 - P(t, 0.4, 0.8, 'outCubic')) * -260).toFixed(1)}px)`;
      s.style.transform = `translateY(${((1 - a) * 120).toFixed(1)}px)`;
      s.style.opacity = P(t, 0, 0.2).toFixed(3);
    };
  },
  'magnifier': (x) => {
    const s = x.svg(x.box, 700, 700);
    shape(s, 'line', { x1: 430, y1: 430, x2: 600, y2: 600, stroke: dark(x.col, 0.2), 'stroke-width': 70, 'stroke-linecap': 'round' });
    shape(s, 'circle', { cx: 300, cy: 300, r: 210, fill: x.col });
    shape(s, 'circle', { cx: 300, cy: 300, r: 160, fill: '#DDF3FF', opacity: 0.55 });
    shape(s, 'path', { d: 'M190 250 A130 130 0 0 1 260 180', fill: 'none', stroke: '#ffffff', 'stroke-width': 18, 'stroke-linecap': 'round', opacity: 0.8 });
    const bars = [[220, 330, 40], [270, 290, 60], [320, 250, 80]].map(([xx, yy, hh]) => shape(s, 'rect', { x: xx, y: yy + (80 - hh), width: 30, height: hh, fill: x.col, rx: 5 }));
    return (t) => {
      const k = P(t, 0.1, 1.2, 'inOutCubic');
      s.style.transform = `translate(${((1 - k) * -60).toFixed(1)}px, ${((1 - k) * -60).toFixed(1)}px)`;
      s.style.opacity = P(t, 0, 0.2).toFixed(3);
      bars.forEach((b, i) => { b.style.transform = `scaleY(${Math.max(0.05, P(t, 0.8 + i * 0.12, 0.4, 'outBack')).toFixed(4)})`; b.style.transformOrigin = `${235 + i * 50}px 410px`; });
    };
  },
  'lightbulb': (x) => {
    const s = x.svg(x.box, 700, 700);
    const halo = shape(s, 'circle', { cx: 350, cy: 300, r: 300, fill: x.col, opacity: 0 });
    shape(s, 'path', { d: 'M350 90 C230 90 160 180 160 290 C160 360 200 400 230 440 L230 490 L470 490 L470 440 C500 400 540 360 540 290 C540 180 470 90 350 90 Z', fill: dark(x.col, 0.55) });
    const bulb = shape(s, 'path', { d: 'M350 110 C250 110 190 190 190 290 C190 350 225 385 255 425 L255 470 L445 470 L445 425 C475 385 510 350 510 290 C510 190 450 110 350 110 Z', fill: x.col });
    shape(s, 'rect', { x: 255, y: 500, width: 190, height: 26, rx: 10, fill: dark(x.col, 0.35) });
    shape(s, 'rect', { x: 275, y: 540, width: 150, height: 26, rx: 10, fill: dark(x.col, 0.35) });
    shape(s, 'rect', { x: 300, y: 580, width: 100, height: 26, rx: 10, fill: dark(x.col, 0.35) });
    return (t) => {
      const k = P(t, 0.2, 0.8, 'outCubic');
      halo.setAttribute('opacity', String((0.28 * k).toFixed(3)));
      bulb.style.filter = `brightness(${(1 + 0.5 * k).toFixed(3)})`;
    };
  },
  'bar-rise-3d': (x) => {
    const s = x.svg(x.box, 700, 700);
    const hs = [200, 330, 460];
    const groups = hs.map((h, i) => {
      const g = document.createElementNS(NS, 'g'); s.appendChild(g);
      const xx = 140 + i * 160;
      shape(g, 'rect', { x: xx + 26, y: 600 - h, width: 40, height: h, fill: dark(x.col, 0.45) });
      shape(g, 'rect', { x: xx, y: 600 - h, width: 110, height: h, rx: 8, fill: x.col });
      shape(g, 'rect', { x: xx, y: 600 - h, width: 110, height: 16, fill: '#ffffff', opacity: 0.35 });
      return { g, xx, h };
    });
    shape(s, 'rect', { x: 100, y: 600, width: 500, height: 16, rx: 8, fill: dark(x.col, 0.5), opacity: 0.6 });
    return (t) => groups.forEach((o, i) => {
      const k = P(t, 0.1 + i * 0.22, 0.8, 'outBack');
      o.g.style.transform = `scaleY(${Math.max(0.02, k).toFixed(4)})`;
      o.g.style.transformOrigin = `${o.xx + 70}px 600px`;
    });
  },
  'coins': (x) => {
    const s = x.svg(x.box, 700, 700);
    const stacks = [[160, 5], [350, 8], [540, 3]].map(([cx, n], si) => {
      const coins = [];
      for (let i = 0; i < n; i++) {
        const y = 600 - 46 - i * 40;
        shape(s, 'ellipse', { cx, cy: y + 6, rx: 110, ry: 52, fill: dark(x.col, 0.45) });
        coins.push(shape(s, 'ellipse', { cx, cy: y, rx: 110, ry: 52, fill: x.col }));
        coins.push(shape(s, 'ellipse', { cx, cy: y - 8, rx: 60, ry: 26, fill: 'none', stroke: '#ffffff', 'stroke-opacity': 0.35, 'stroke-width': 6 }));
      }
      return { coins, cx, si };
    });
    return (t) => stacks.forEach(st => st.coins.forEach((c, j) => {
      const k = P(t, 0.1 + st.si * 0.15 + Math.floor(j / 2) * 0.09, 0.4, 'outBounce');
      c.style.transform = `translateY(${((1 - k) * -360).toFixed(1)}px)`;
      c.style.opacity = P(t, 0.1 + st.si * 0.15 + Math.floor(j / 2) * 0.09, 0.1).toFixed(3);
    }));
  },
  'phone-ring': (x) => {
    const s = x.svg(x.box, 700, 700);
    const body = shape(s, 'path', { d: 'M200 150 C170 150 150 170 150 200 C150 400 300 550 500 550 C530 550 550 530 550 500 L550 450 L440 400 L390 450 C330 420 280 370 250 310 L300 260 L250 150 Z', fill: x.col });
    shape(s, 'path', { d: 'M200 150 C170 150 150 170 150 200 L150 220 C150 200 170 180 200 180 L250 180 Z', fill: dark(x.col, 0.35) });
    const waves = [1, 2, 3].map(i => shape(s, 'path', { d: `M${520 + i * 30} ${180 - i * 10} Q${560 + i * 40} 200 ${520 + i * 30} ${220 + i * 10}`, fill: 'none', stroke: x.col, 'stroke-width': 22, 'stroke-linecap': 'round' }));
    return (t) => {
      const ring = Math.sin(t * 40) * 0.5 + 0.5;
      body.style.transform = `rotate(${((ring - 0.5) * 16 * (t > 0.2 ? 1 : 0)).toFixed(2)}deg)`;
      body.style.transformOrigin = '350px 350px';
      waves.forEach((w, i) => { w.style.opacity = (P(t, 0.2 + i * 0.25, 0.2) * (0.35 + 0.65 * (Math.sin(t * 12 - i) * 0.5 + 0.5))).toFixed(3); });
    };
  },
  'arrow-3d': (x) => {
    const s = x.svg(x.box, 700, 700);
    const g = document.createElementNS(NS, 'g'); s.appendChild(g);
    shape(g, 'path', { d: 'M110 360 L410 360 L410 240 L620 400 L410 560 L410 440 L110 440 Z', fill: dark(x.col, 0.45), transform: 'translate(0 22)' });
    shape(g, 'path', { d: 'M110 360 L410 360 L410 240 L620 400 L410 560 L410 440 L110 440 Z', fill: x.col });
    shape(g, 'path', { d: 'M110 360 L410 360 L410 330 L110 330 Z', fill: '#ffffff', opacity: 0.25 });
    return (t) => {
      const k = P(t, 0.1, 0.8, 'outExpo');
      g.style.transform = `translateX(${((1 - k) * -360).toFixed(1)}px)`;
      g.style.opacity = P(t, 0.1, 0.2).toFixed(3);
    };
  },
  'shield-check': (x) => {
    const s = x.svg(x.box, 700, 700);
    const sh = document.createElementNS(NS, 'g'); s.appendChild(sh);
    shape(sh, 'path', { d: 'M350 80 L590 160 L590 360 C590 500 480 590 350 640 C220 590 110 500 110 360 L110 160 Z', fill: dark(x.col, 0.45), transform: 'translate(0 20)' });
    shape(sh, 'path', { d: 'M350 80 L590 160 L590 360 C590 500 480 590 350 640 C220 590 110 500 110 360 L110 160 Z', fill: x.col });
    const tick = shape(s, 'path', { d: 'M240 360 L320 440 L470 280', fill: 'none', stroke: '#ffffff', 'stroke-width': 46, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1' });
    return (t) => {
      const k = P(t, 0, 0.6, 'outBounce');
      sh.style.transform = `translateY(${((1 - k) * -300).toFixed(1)}px)`;
      sh.style.opacity = P(t, 0, 0.15).toFixed(3);
      SET(tick, (1 - P(t, 0.6, 0.5, 'outCubic')).toFixed(4));
    };
  },
};

export default {
  id: 'element9', duration: 2.4, alpha: true, size: [1080, 1920],
  defaults: { kind: 'traffic-light', colorKey: 'accent' },
  build(ctx) {
    const { C, W, H, root, P: p } = ctx;
    const build = KINDS[p.kind];
    if (!build) throw new Error('unknown element9 kind ' + p.kind);
    const col = C[p.colorKey] || C.accent;
    ctx.duration = 2.4;
    const wrap = el('div', { position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px' }, root);
    const box = el('div', { position: 'absolute', left: (W / 2 - 350) + 'px', top: (H / 2 - 350) + 'px', width: '700px', height: '700px' }, wrap);
    const upd = build({ box, col, C, p, svg, shape, el, P, x: null });
    return (t) => { if (upd) upd(t); };
  },
};
