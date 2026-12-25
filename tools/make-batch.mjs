// Writes one props JSON per item (props/<category>/<name>.json) and render manifests (manifests/batch*.json).
// Run from the repo root:  node tools/make-batch.mjs
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const R = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
process.chdir(R);
const jobs = [];
function write(cat, name, obj) {
  const rel = `props/${cat}/${name}.json`;
  fs.mkdirSync(path.join(R, 'props', cat), { recursive: true });
  fs.writeFileSync(path.join(R, rel), JSON.stringify(obj, null, 2) + '\n');
  return rel;
}
const ex = (await import(pathToFileURL(path.join(R, 'templates/explainer-b9/scene.js')).href)).default;
const ty = (await import(pathToFileURL(path.join(R, 'typography/typo9.js')).href)).default;
const el9 = (await import(pathToFileURL(path.join(R, 'elements/element9.js')).href)).default;
const KINDS = ['hook-title','number-countup','quote-card','stop-start','step-list','comparison','source-card','end-card'];
const LOOKS = ['ink','red','paper','yellow','teal','gold','blue','green','pink'];
for (const k of KINDS) for (const l of LOOKS) {
  const name = `explainer-${k}-${l}`;
  const props = write('explainer', name, { ...ex.defaults, kind: k, look: l });
  jobs.push({ scene: 'templates/explainer-b9/scene.js', theme: 'signal-teal', W: 1080, H: 1920, fps: 30, formats: 'webm', props, out: path.join(R, 'docs/media/explainer'), name, cat: 'explainer' });
}
const EFFECTS = ['word-slam','serif-mix','line-blur-in','stop-start','torn-reveal','count-slam'];
const FONTS = ['poster','condensed','serif','mono'];
const PHRASES = ['STOP SCROLLING|THINK FIRST','ONE NO|BEATS TEN YESES','CHECK THE|SOURCE FIRST','SLOW DOWN|THEN SHARE'];
const COLS = { white: '#FFFFFF', red: '#E0242B', yellow: '#FFD60A', neon: '#39FF14', teal: '#2EC4B6', blue: '#3A86FF', pink: '#FF5FA2' };
for (const e of EFFECTS) FONTS.forEach((f, fi) => Object.entries(COLS).forEach(([cn, hex]) => {
  const name = `text-${e}-${f}-${cn}`;
  const props = write('text', name, { ...ty.defaults, text: PHRASES[fi], effect: e, font: f, color: hex, hi: '#39FF14' });
  jobs.push({ scene: 'typography/typo9.js', W: 1080, H: 1920, fps: 30, formats: 'webm', props, out: path.join(R, 'docs/media/text'), name, cat: 'text' });
}));
const OKEYS = ['accent','accent2','warn','danger','ok','text','muted','ink'];
const OKINDS = ['traffic-light','stopwatch','trophy','magnifier','lightbulb','bar-rise-3d','coins','phone-ring','arrow-3d','shield-check'];
for (const k of OKINDS) for (const c of OKEYS) {
  const name = `object-${k}-${c}`;
  const props = write('object', name, { ...el9.defaults, kind: k, colorKey: c });
  jobs.push({ scene: 'elements/element9.js', W: 700, H: 700, fps: 30, formats: 'webm', props, out: path.join(R, 'docs/media/object'), name, cat: 'object' });
}
const MAN = path.join(R, 'manifests');
fs.mkdirSync(MAN, { recursive: true });
const N = 3;
const parts = [[], [], []];
jobs.forEach((j, i) => parts[i % N].push(j));
parts.forEach((p, i) => fs.writeFileSync(path.join(MAN, `batch${i}.json`), JSON.stringify(p, null, 1)));
const counts = {}; jobs.forEach(j => counts[j.cat] = (counts[j.cat] || 0) + 1);
console.log(JSON.stringify(counts), 'total', jobs.length);
