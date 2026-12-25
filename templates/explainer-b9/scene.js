// Batch 9 explainer scenes, opaque, 9:16 at 1080x1920. Nine layouts picked by the prop `kind`:
// hook-title, number-countup, quote-card, stop-start, step-list, timeline, comparison, source-card, end-card.
// The prop `look` picks a bold single-colour scene: "ink" (black with a neon green highlight word),
// "red", "paper" (off-white with a red accent), "yellow", "teal", "gold", "blue", "green" or "pink". Serif italic and heavy condensed sans are mixed.
// Every text field is editable through props. Example figures, names and dates are placeholders:
// replace them with sourced facts before publishing. The handle is a placeholder (@yourhandle).
import { P, el } from '../../engine/runtime.js';

const LOOKS = {
  ink: { bg: '#0B0B0B', text: '#FFFFFF', muted: '#9A9A9A', accent: '#39FF14', ink: '#0B0B0B', onAccent: '#0B0B0B' },
  red: { bg: '#E0242B', text: '#FFFFFF', muted: '#FFD3D5', accent: '#0B0B0B', ink: '#0B0B0B', onAccent: '#FFFFFF' },
  paper: { bg: '#F4EFE3', text: '#0B0B0B', muted: '#5B5B5B', accent: '#E0242B', ink: '#0B0B0B', onAccent: '#FFFFFF' },
  yellow: { bg: '#FFD60A', text: '#0B0B0B', muted: '#3A3300', accent: '#E0242B', ink: '#0B0B0B', onAccent: '#FFFFFF' },
  teal: { bg: '#03101A', text: '#F5FBFC', muted: '#8DA4B1', accent: '#2DE2D0', ink: '#03101A', onAccent: '#03101A' },
  gold: { bg: '#14100A', text: '#FFF4D6', muted: '#A89670', accent: '#FFC24B', ink: '#14100A', onAccent: '#14100A' },
  blue: { bg: '#0B2A6F', text: '#FFFFFF', muted: '#B9C9EE', accent: '#FFD60A', ink: '#0B2A6F', onAccent: '#0B2A6F' },
  green: { bg: '#0B3B24', text: '#F3FFF9', muted: '#8FB5A2', accent: '#C6FF3D', ink: '#0B3B24', onAccent: '#0B3B24' },
  pink: { bg: '#FF5FA2', text: '#0B0B0B', muted: '#5A1032', accent: '#FFFFFF', ink: '#0B0B0B', onAccent: '#0B0B0B' },
};

const DEFAULTS = {
  kind: 'hook-title', look: 'ink',
  kicker: 'Kinetic Pack', title: 'Read the whole|story first', hi: 'whole',
  big: '34%', label: 'Example figure, replace with a sourced number',
  quote: 'We will know more once the full report is out.', who: 'Name of speaker, role (placeholder)',
  lines: ['Stop.', 'Check the source.', 'Then share.'],
  steps: [['Check the date', 'Is this from this week?'], ['Find the source', 'Who published it first?'], ['Compare', 'Do two sources agree?']],
  events: [['2021', 'First report'], ['2023', 'Figures revised'], ['2025', 'New data published']],
  claim: 'Claim seen online', checked: 'What the record shows', claimA: ['Everyone agrees', 'Shared by many accounts'], checkedA: ['Two sources disagree', 'The record shows a smaller figure'],
  srcName: 'Name of publication (placeholder)', srcMeta: 'Published date, page or report title', srcNote: 'Link the original in the caption',
  handle: '@yourhandle', cta: 'Follow for the checked version',
};

export default {
  id: 'explainer-b9', duration: 7, alpha: false, size: [1080, 1920],
  defaults: DEFAULTS,
  build(ctx) {
    const { W, H, root, P: p, F } = ctx;
    const c = LOOKS[p.look] || LOOKS.ink;
    const serif = F.serif || 'serif';
    const sans = F.poster || 'sans-serif';
    const cond = F.condensed || 'sans-serif';
    const mono = F.mono || 'monospace';
    const wrap = el('div', { position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px', background: c.bg, overflow: 'hidden' }, root);
    const grain = el('div', { position: 'absolute', inset: '0', opacity: '0.07', backgroundImage: 'radial-gradient(rgba(0,0,0,.9) 0.6px, transparent 0.7px)', backgroundSize: '4px 4px', pointerEvents: 'none' }, wrap);
    const vig = el('div', { position: 'absolute', inset: '0', background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.28) 100%)', pointerEvents: 'none' }, wrap);
    const body = el('div', { position: 'absolute', left: '80px', right: '80px', top: '170px', bottom: '300px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '42px' }, wrap);
    const kick = el('div', { font: `600 34px/1 ${mono}`, color: c.accent, letterSpacing: '.18em', textTransform: 'uppercase', textAlign: 'center' }, body, p.kicker);
    const anim = []; // [element, start, dur, fromY]
    const add = (node, s, d = 0.5, fy = 40) => anim.push([node, s, d, fy]);
    const fitWords = (words, size, fam) => words;

    const k = p.kind;
    if (k === 'hook-title') {
      const box = el('div', { font: `400 124px/1.02 ${sans}`, color: c.text, textTransform: 'uppercase', textAlign: 'center', letterSpacing: '.01em' }, body);
      let wi = 0;
      String(p.title).split('|').forEach(line => {
        const row = el('div', { whiteSpace: 'nowrap' }, box);
        line.trim().split(/\s+/).forEach(w => {
          const clean = w.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
          const isHi = p.hi && clean === String(p.hi).replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
          const s = el('span', isHi
            ? { display: 'inline-block', font: `italic 400 160px/1 ${serif}`, color: c.accent, textTransform: 'none', marginRight: '.18em' }
            : { display: 'inline-block', marginRight: '.18em' }, row, w);
          add(s, 0.3 + wi * 0.22, 0.5, 60); wi++;
        });
      });
      add(kick, 0, 0.4, 0);
    } else if (k === 'number-countup') {
      const target = parseFloat(String(p.big).replace(/[^0-9.]/g, '')) || 0;
      const suffix = String(p.big).replace(/[0-9.,\s]/g, '');
      const num = el('div', { font: `400 380px/1 ${sans}`, color: c.text, textAlign: 'center' }, body, '0' + suffix);
      const lab = el('div', { font: `600 58px/1.15 ${cond}`, color: c.muted, textAlign: 'center', textTransform: 'uppercase', letterSpacing: '.04em', maxWidth: '860px' }, body, p.label);
      anim.push([num, 0.2, 1.8, 0]);
      add(lab, 2.0, 0.5, 20);
      num.dataset.count = '1';
      ctx._count = { node: num, target, suffix, s: 0.2, d: 1.8 };
    } else if (k === 'quote-card') {
      const q = el('div', { font: `italic 400 98px/1.12 ${serif}`, color: c.text, textAlign: 'center' }, body, '“' + p.quote + '”');
      const bar = el('div', { width: '160px', height: '10px', background: c.accent }, body);
      const who = el('div', { font: `600 40px/1.2 ${mono}`, color: c.muted, textTransform: 'uppercase', letterSpacing: '.12em', textAlign: 'center', maxWidth: '900px' }, body, p.who);
      add(q, 0.2, 0.9, 30); anim.push([bar, 1.2, 0.5, 0]); add(who, 1.6, 0.5, 20);
    } else if (k === 'stop-start') {
      (p.lines || []).forEach((line, i) => {
        const n = el('div', { font: `400 ${i === (p.lines.length - 1) ? 150 : 120}px/1.02 ${i === (p.lines.length - 1) ? serif : sans}`, color: i === (p.lines.length - 1) ? c.accent : c.text, textTransform: i === (p.lines.length - 1) ? 'none' : 'uppercase', textAlign: 'center' }, body, line);
        anim.push([n, 0.2 + i * 1.5, 0.2, 0]);
      });
    } else if (k === 'step-list') {
      (p.steps || []).forEach((st, i) => {
        const row = el('div', { display: 'flex', alignItems: 'center', gap: '36px', width: '100%' }, body);
        el('div', { font: `400 150px/1 ${sans}`, color: c.accent, minWidth: '170px', textAlign: 'center' }, row, String(i + 1));
        const tx = el('div', { display: 'flex', flexDirection: 'column', gap: '10px' }, row);
        el('div', { font: `400 88px/1 ${sans}`, color: c.text, textTransform: 'uppercase' }, tx, st[0]);
        el('div', { font: `500 46px/1.2 ${cond}`, color: c.muted }, tx, st[1]);
        add(row, 0.3 + i * 0.7, 0.5, 40);
      });
    } else if (k === 'timeline') {
      const line = el('div', { width: '880px', height: '10px', background: c.muted, transformOrigin: '0 50%' }, body);
      (p.events || []).forEach((e, i) => {
        const col = el('div', { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', width: '880px', marginTop: i === 0 ? '-120px' : '0' }, body);
        el('div', { font: `400 96px/1 ${sans}`, color: i === p.events.length - 1 ? c.accent : c.text }, col, e[0]);
        el('div', { font: `500 44px/1.2 ${cond}`, color: c.muted, textTransform: 'uppercase', letterSpacing: '.06em' }, col, e[1]);
        add(col, 0.4 + i * 0.9, 0.5, 30);
      });
      anim.push([line, 0.2, 1.0, 0]);
    } else if (k === 'comparison') {
      const cols = el('div', { display: 'flex', gap: '40px', width: '100%' }, body);
      const side = (title, items, hi, s) => {
        const box = el('div', { flex: '1', display: 'flex', flexDirection: 'column', gap: '26px', padding: '40px 34px', background: hi ? c.accent : 'transparent', border: hi ? 'none' : `4px solid ${c.muted}`, borderRadius: '18px' }, cols);
        const onHi = c.onAccent || c.ink;
        el('div', { font: `700 48px/1.1 ${cond}`, color: hi ? onHi : c.muted, textTransform: 'uppercase', letterSpacing: '.06em' }, box, title);
        items.forEach(it => el('div', { font: `400 60px/1.08 ${sans}`, color: hi ? onHi : c.text, textTransform: 'uppercase' }, box, it));
        add(box, s, 0.5, 40);
      };
      side(p.claim, p.claimA || [], false, 0.2);
      side(p.checked, p.checkedA || [], true, 0.9);
    } else if (k === 'source-card') {
      const card = el('div', { width: '100%', padding: '60px 56px', background: c.text === '#0B0B0B' ? '#FFFFFF' : '#0B0B0B', borderRadius: '24px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '24px', boxShadow: '0 30px 60px rgba(0,0,0,.25)' }, body);
      el('div', { font: `600 34px/1 ${mono}`, color: c.accent, letterSpacing: '.16em', textTransform: 'uppercase' }, card, 'Source');
      el('div', { font: `400 96px/1.02 ${sans}`, color: c.text === '#0B0B0B' ? '#0B0B0B' : '#FFFFFF', textTransform: 'uppercase' }, card, p.srcName);
      el('div', { font: `500 44px/1.3 ${cond}`, color: c.text === '#0B0B0B' ? '#3A3A3A' : '#D9D9D9' }, card, p.srcMeta);
      el('div', { font: `italic 400 52px/1.2 ${serif}`, color: c.text === '#0B0B0B' ? '#0B0B0B' : '#FFFFFF' }, card, p.srcNote);
      add(card, 0.2, 0.7, 50);
    } else if (k === 'end-card') {
      const brand = el('div', { font: `400 150px/1 ${sans}`, color: c.text, textTransform: 'uppercase', textAlign: 'center' }, body, 'KINETIC');
      el('div', { font: `italic 400 82px/1.1 ${serif}`, color: c.accent, textAlign: 'center' }, body, 'Motion pack');
      const h = el('div', { font: `700 92px/1 ${cond}`, color: c.text, textAlign: 'center', marginTop: '40px', letterSpacing: '.02em' }, body, p.handle);
      el('div', { font: `500 44px/1.3 ${cond}`, color: c.muted, textAlign: 'center', textTransform: 'uppercase', letterSpacing: '.06em' }, body, p.cta);
      add(brand, 0.1, 0.6, 40); add(h, 0.6, 0.5, 30);
    } else {
      throw new Error('unknown explainer-b9 kind ' + k);
    }
    // Headline or kicker text fitting: the body box is the safe zone, so long text wraps inside it.
    anim.forEach(([n]) => { n.style.opacity = '0'; });
    const cnt = ctx._count;
    return (t) => {
      kick.style.opacity = P(t, 0, 0.4).toFixed(3);
      anim.forEach(([n, s, d, fy]) => {
        const q = P(t, s, d, 'outCubic');
        n.style.opacity = P(t, s, d * 0.6).toFixed(3);
        n.style.transform = `translateY(${((1 - q) * fy).toFixed(1)}px)`;
      });
      if (cnt) {
        const v = Math.round(cnt.target * P(t, cnt.s, cnt.d, 'outCubic'));
        cnt.node.textContent = v.toLocaleString('en-US') + cnt.suffix;
      }
      // Slow grain shift keeps the still scene alive without moving the text.
      grain.style.transform = `translate(${(Math.sin(t * 60) * 2).toFixed(1)}px, ${(Math.cos(t * 47) * 2).toFixed(1)}px)`;
    };
  },
};
