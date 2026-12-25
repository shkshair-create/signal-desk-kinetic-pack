#!/usr/bin/env python3
"""Builds the website data from the real files in docs/media.

For every WebM clip it reads size, duration and frame size with ffprobe, makes a small JPG poster
(transparent clips are placed on a dark card first), and writes docs/data/index.json plus paged
docs/data/page-N.json files. Counts are taken from the files that exist and decode.
Run:  python3 -I tools/build_catalog.py  (from the repo root)
"""
import json, os, glob, subprocess, sys, math, re
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DOCS = os.path.join(ROOT, 'docs')
REPO_URL = 'https://github.com/shkshair-create/signal-desk-kinetic-pack/blob/main/'
RAW_URL = 'https://raw.githubusercontent.com/shkshair-create/signal-desk-kinetic-pack/main/docs/'
PAGE = 40
CATS = ['explainer', 'text', 'object', 'background']
FOLDER = {'explainer': 'explainer', 'text': 'text', 'object': 'object', 'background': 'background'}
COLOUR = {'white': 'White', 'red': 'Red', 'yellow': 'Yellow', 'green': 'Green', 'neon': 'Neon green', 'plain': 'Plain'}
PALETTE = {'ink': 'Ink', 'red': 'Red', 'paper': 'Paper', 'yellow': 'Yellow', 'teal': 'Teal', 'gold': 'Gold',
           'blue': 'Blue', 'green': 'Green', 'pink': 'Pink'}
KEYS = {'accent': 'Accent', 'accent2': 'Accent 2', 'warn': 'Amber', 'danger': 'Red', 'ok': 'Green', 'text': 'Text', 'muted': 'Muted', 'ink': 'Ink'}
def label(s): return s.replace('-', ' ').replace('_', ' ').strip().capitalize()

def probe(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                          'stream=width,height:format=duration,size', '-of', 'json', path],
                         capture_output=True, text=True, timeout=60)
    if out.returncode != 0: return None
    j = json.loads(out.stdout)
    s = (j.get('streams') or [{}])[0]
    f = j.get('format', {})
    if not s.get('width'): return None
    return {'w': int(s['width']), 'h': int(s['height']), 'dur': round(float(f.get('duration', 0)), 1), 'bytes': int(f.get('size', 0))}

def poster(src, dst, cat, dur, w, h):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    t = min(1.6, max(0.3, dur * 0.45))
    tw = 360
    th = int(round(tw * h / w / 2) * 2)
    bg = '#16161f'
    # simpler and robust: decode with alpha, flatten on the card colour, scale
    cmd = ['ffmpeg', '-v', 'error', '-y', '-c:v', 'libvpx-vp9', '-ss', f'{t:.2f}', '-i', src,
           '-f', 'lavfi', '-i', f'color=c={bg}:s={w}x{h}',
           '-filter_complex', f'[1:v][0:v]overlay=shortest=1,scale={tw}:-2,format=yuvj420p',
           '-frames:v', '1', '-q:v', '5', dst]
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    return r.returncode == 0 and os.path.exists(dst)

def item_meta(cat, name):
    p = name.split('-')
    if cat == 'explainer':
        look = p[-1]; kind = '-'.join(p[1:-1])
        return f"Explainer: {label(kind)}", f"{label(kind)} {PALETTE.get(look, look)}", {'kind': kind, 'look': look}
    if cat == 'text':
        m = re.match(r'text-(.+?)-(poster|condensed|display|bebas|serif|mono)-([a-z]+)(?:-(\d+))?$', name)
        effect, font, col = (m.group(1), m.group(2), m.group(3)) if m else ('text', 'mono', 'plain')
        return f"Kinetic text: {label(effect)}", f"{label(effect)} {font} {COLOUR.get(col, label(col))}", {'effect': effect, 'font': font, 'colour': col}
    if cat == 'object':
        key = p[-1]; kind = '-'.join(p[1:-1])
        return f"Object: {label(kind)}", f"{label(kind)} {KEYS.get(key, key)}", {'kind': kind, 'colour': key}
    typ, pal = p[1], p[2]
    return f"Background: {label(typ)}", f"{label(typ)} {PALETTE.get(pal, pal)}", {'type': typ, 'palette': pal}

def main():
    items = []
    skipped = []
    for cat in CATS:
        for path in sorted(glob.glob(os.path.join(DOCS, 'media', cat, '*.webm'))):
            name = os.path.splitext(os.path.basename(path))[0]
            info = probe(path)
            if not info:
                skipped.append(name); continue
            pp = os.path.join(DOCS, 'posters', cat, name + '.jpg')
            if not os.path.exists(pp):
                if not poster(path, pp, cat, info['dur'], info['w'], info['h']):
                    skipped.append(name + ' (poster)'); continue
            title, short, extra = item_meta(cat, name)
            search = ' '.join([title, short, name, cat, *extra.values()]).lower()
            items.append({'id': f'{cat}/{name}', 'cat': cat, 'name': name, 'title': f'{title} - {short}',
                          'file': f'media/{cat}/{name}.webm', 'poster': f'posters/{cat}/{name}.jpg',
                          'props': REPO_URL + f'props/{cat}/{name}.json' if os.path.exists(os.path.join(ROOT, 'props', cat, name + '.json')) else REPO_URL + 'props/',
                          'raw': RAW_URL + f'media/{cat}/{name}.webm', 'w': info['w'], 'h': info['h'],
                          'dur': info['dur'], 'bytes': info['bytes'], 'search': search})
    data = os.path.join(DOCS, 'data')
    for f in glob.glob(os.path.join(data, 'page-*.json')): os.remove(f)
    os.makedirs(data, exist_ok=True)
    pages = max(1, math.ceil(len(items) / PAGE))
    for n in range(pages):
        chunk = items[n * PAGE:(n + 1) * PAGE]
        with open(os.path.join(data, f'page-{n + 1}.json'), 'w', encoding='utf-8') as fh:
            json.dump({'page': n + 1, 'items': chunk}, fh, separators=(',', ':'))
    counts = {c: sum(1 for i in items if i['cat'] == c) for c in CATS}
    with open(os.path.join(data, 'index.json'), 'w', encoding='utf-8') as fh:
        json.dump({'total': len(items), 'pages': pages, 'page_size': PAGE, 'counts': counts}, fh, separators=(',', ':'))
    total_bytes = sum(i['bytes'] for i in items)
    print(json.dumps({'total': len(items), 'counts': counts, 'pages': pages, 'webm_mb': round(total_bytes / 1e6, 2), 'skipped': skipped}))

if __name__ == '__main__':
    main()
