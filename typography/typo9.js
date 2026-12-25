// Batch 9 explainer typography: six kinetic text motions for big headline moments. Transparent clips, 3 seconds.
// Effects: word-slam (each word slams down with a blur), serif-mix (sans caps with serif italic words in a
// neon accent), line-blur-in (lines pull in from blur and tighten), stop-start (lines land in hard steps),
// torn-reveal (a torn paper strip wipes open behind the words), count-slam (a number slams up and counts).
// Props: text (lines split with "|"), effect, font (serif | poster | condensed | display | mono), colorKey,
// color (hex override for the main colour, empty to use the theme), hi (hex for highlighted words, default
// neon green), hiWords (comma list of word numbers counted across all lines, for serif-mix; empty means the
// last word), size (font size in px), sub (optional small label), target (number for count-slam),
// prefix (text before the number, e.g. "$" or "+").
// Typography only: no captions are applied to a member's video.
import { P, el } from '../engine/runtime.js';

export default {
  id: 'typo9', duration: 3, alpha: true, size: [1080, 1920],
  defaults: { text: 'STOP SCROLLING|THINK FIRST', effect: 'word-slam', font: 'poster', colorKey: 'text', color: '', hi: '#39FF14', hiWords: '', size: 150, sub: '', target: 0, prefix: '' },
  build(ctx) {
    const { C, W, H, root, P: p, F } = ctx;
    const fam = F[p.font] || F.poster;
    const serif = F.serif || 'serif';
    const col = p.color || C[p.colorKey] || C.text;
    const hi = p.hi || '#39FF14';
    const ink = C.ink || '#0B0B0B';
    const paper = '#F4EFE3';
    const eff = p.effect;
    const lines = String(p.text || 'KEY POINT').split('|').map(s => s.trim()).filter(Boolean);
    const measure = (text, fs0) => {
      const m = document.createElement('span');
      m.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:400 ${fs0}px/1 ${fam};letter-spacing:.01em;text-transform:uppercase`;
      m.textContent = text; root.appendChild(m);
      const w = m.getBoundingClientRect().width; root.removeChild(m); return w;
    };
    const fs0 = p.size || 150;
    const widest = Math.max(...lines.map(l => measure(l, fs0)), 1);
    const fs = widest > W - 160 ? Math.floor(fs0 * (W - 160) / widest) : fs0;
    const wrap = el('div', { position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px', display: 'flex', alignItems: 'center', justifyContent: 'center' }, root);
    const stack = el('div', { position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: (fs * 0.14) + 'px', maxWidth: (W - 120) + 'px' }, wrap);
    const subEl = p.sub ? el('div', { whiteSpace: 'nowrap', font: `500 ${fs * 0.26}px/1 ${F.mono || fam}`, color: C.accent || col, letterSpacing: '.16em', textTransform: 'uppercase', marginTop: (fs * 0.18) + 'px' }, stack, p.sub) : null;

    // Word bookkeeping for serif-mix: which global word numbers get the serif italic neon treatment.
    let total = 0; lines.forEach(l => { total += l.split(/\s+/).length; });
    const hiSet = new Set(String(p.hiWords || '').split(',').map(s => parseInt(s, 10)).filter(n => !isNaN(n)));
    if (!hiSet.size) hiSet.add(total - 1);

    let upd = () => {};

    if (eff === 'word-slam') {
      // Every word drops in from a large scale with a blur, one after another, then settles.
      let gi = 0;
      const rows = lines.map(line => {
        const row = el('div', { whiteSpace: 'nowrap', font: `400 ${fs}px/1.02 ${fam}`, color: col, textTransform: 'uppercase', letterSpacing: '.01em', textAlign: 'center' }, stack);
        const spans = line.split(/\s+/).map(w => { const s = el('span', { display: 'inline-block', marginRight: '.22em', transformOrigin: '50% 60%' }, row, w); s._i = gi++; return s; });
        return spans;
      });
      upd = (t) => {
        rows.forEach(spans => spans.forEach(s => {
          const q = P(t, 0.1 + s._i * 0.14, 0.32, 'outCubic');
          s.style.opacity = P(t, 0.1 + s._i * 0.14, 0.12).toFixed(3);
          s.style.transform = `scale(${(1 + 0.7 * (1 - q)).toFixed(4)})`;
          s.style.filter = `blur(${((1 - q) * 10).toFixed(2)}px)`;
        }));
      };
    } else if (eff === 'serif-mix') {
      // Sans caps lines with a few words set in serif italic in the neon accent; those words pop in last.
      let gi = 0;
      const rows = lines.map(line => {
        const row = el('div', { whiteSpace: 'nowrap', font: `400 ${fs}px/1.02 ${fam}`, color: col, textTransform: 'uppercase', letterSpacing: '.01em', textAlign: 'center' }, stack);
        const spans = line.split(/\s+/).map(w => {
          const isHi = hiSet.has(gi);
          gi++;
          const s = el('span', isHi
            ? { display: 'inline-block', marginRight: '.2em', font: `italic 400 ${Math.round(fs * 1.12)}px/1 ${serif}`, color: hi, textTransform: 'none', letterSpacing: '0', transformOrigin: '50% 60%' }
            : { display: 'inline-block', marginRight: '.2em', transformOrigin: '50% 60%' }, row, isHi ? w.toLowerCase() : w);
          s._hi = isHi; return s;
        });
        return spans;
      });
      upd = (t) => {
        let i = 0;
        rows.forEach(spans => spans.forEach(s => {
          const d = s._hi ? 0.9 : 0.1 + (i++) * 0.09;
          const q = P(t, d, 0.3, 'outExpo');
          s.style.opacity = P(t, d, 0.1).toFixed(3);
          s.style.transform = `translateY(${((1 - q) * (s._hi ? -40 : 30)).toFixed(1)}px) rotate(${((1 - q) * (s._hi ? -4 : 0)).toFixed(2)}deg)`;
        }));
      };
    } else if (eff === 'line-blur-in') {
      // Each line blurs in and the letters pull tight, like a camera coming into focus.
      const rowsEl = lines.map(line => el('div', { whiteSpace: 'nowrap', font: `400 ${fs}px/1.02 ${fam}`, color: col, textTransform: 'uppercase', textAlign: 'center' }, stack, line));
      upd = (t) => {
        rowsEl.forEach((r, i) => {
          const q = P(t, 0.1 + i * 0.28, 0.5, 'outCubic');
          r.style.opacity = P(t, 0.1 + i * 0.28, 0.2).toFixed(3);
          r.style.filter = `blur(${((1 - q) * 14).toFixed(2)}px)`;
          r.style.letterSpacing = `${((1 - q) * 0.3 + 0.01).toFixed(3)}em`;
        });
      };
    } else if (eff === 'stop-start') {
      // Lines land in hard steps: they jump, stop, jump again, like a stop-motion frame.
      const rowsEl = lines.map(line => el('div', { whiteSpace: 'nowrap', font: `400 ${fs}px/1.02 ${fam}`, color: col, textTransform: 'uppercase', textAlign: 'center', willChange: 'transform' }, stack, line));
      upd = (t) => {
        rowsEl.forEach((r, i) => {
          const q = P(t, 0.15 + i * 0.35, 0.55);
          const stepped = Math.floor(q * 4) / 4;
          r.style.opacity = q > 0 ? '1' : '0';
          r.style.transform = `translateX(${((1 - stepped) * (i % 2 ? 220 : -220)).toFixed(1)}px)`;
        });
      };
    } else if (eff === 'torn-reveal') {
      // A torn paper strip wipes open from the centre and the ink words sit on it.
      const strip = el('div', { position: 'absolute', left: '50%', top: '50%', width: Math.min(W - 80, widest + fs * 0.9) + 'px', height: (lines.length * fs * 1.12 + fs * 0.7) + 'px', marginLeft: (-Math.min(W - 80, widest + fs * 0.9) / 2) + 'px', marginTop: (-(lines.length * fs * 1.12 + fs * 0.7) / 2) + 'px', background: paper,
        clipPath: 'polygon(0% 6%, 4% 0%, 9% 5%, 15% 1%, 22% 6%, 29% 0%, 36% 4%, 44% 0%, 52% 5%, 60% 1%, 67% 6%, 75% 0%, 83% 4%, 90% 0%, 96% 5%, 100% 2%, 100% 94%, 95% 100%, 88% 95%, 80% 100%, 72% 95%, 63% 100%, 55% 94%, 46% 100%, 38% 95%, 30% 100%, 22% 94%, 14% 100%, 6% 95%, 0% 100%)',
        transformOrigin: '50% 50%', transform: 'scaleX(0)' }, wrap);
      const inner = el('div', { position: 'absolute', left: '0', top: '0', width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: (fs * 0.1) + 'px' }, strip);
      lines.forEach(line => el('div', { whiteSpace: 'nowrap', font: `400 ${fs}px/1.02 ${fam}`, color: ink, textTransform: 'uppercase', textAlign: 'center' }, inner, line));
      upd = (t) => {
        const q = P(t, 0.1, 0.5, 'outExpo');
        strip.style.transform = `scaleX(${q.toFixed(4)})`;
        inner.style.opacity = P(t, 0.45, 0.2).toFixed(3);
      };
    } else if (eff === 'count-slam') {
      // A number slams in and counts up to its target; the label line lands under it.
      const target = Number(p.target) || 0;
      const numEl = el('div', { whiteSpace: 'nowrap', font: `400 ${Math.round(fs * 1.5)}px/1 ${fam}`, color: col, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }, stack, '');
      const label = el('div', { whiteSpace: 'nowrap', font: `600 ${Math.round(fs * 0.32)}px/1.1 ${F.condensed || fam}`, color: hi, textTransform: 'uppercase', letterSpacing: '.06em', textAlign: 'center', maxWidth: (W - 160) + 'px', whiteSpace: 'normal' }, stack, lines.join(' '));
      upd = (t) => {
        const q = P(t, 0.05, 0.55, 'outExpo');
        const v = Math.round(target * P(t, 0.1, 1.5, 'outCubic'));
        numEl.textContent = (p.prefix || '') + v.toLocaleString('en-US');
        numEl.style.opacity = P(t, 0.05, 0.1).toFixed(3);
        numEl.style.transform = `scale(${(1.45 - 0.45 * q).toFixed(4)})`;
        label.style.opacity = P(t, 1.2, 0.35).toFixed(3);
        label.style.transform = `translateY(${((1 - P(t, 1.2, 0.4, 'outCubic')) * 26).toFixed(1)}px)`;
      };
    } else {
      throw new Error('unknown typo9 effect ' + eff);
    }

    return (t) => { upd(t); };
  },
};
