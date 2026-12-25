# Kinetic Pack

A free library of kinetic-style motion graphics for short vertical videos, with a website to
browse and download them.

- Big kinetic typography: serif italic mixed with heavy condensed sans
- Bold single-colour scenes, animated original objects, torn-paper reveals
- Barcode, label and grid UI, film grain, vignette, scan lines, quote cards, end card
- Vertical 1080x1920 first, then 16:9 and 1:1
- Every item can be edited through a props JSON file, with no code

Website: https://shkshair-create.github.io/signal-desk-kinetic-pack/

## What is in the repo

| Folder | What it holds |
|---|---|
| `docs/` | The website (GitHub Pages serves this folder), with the previews in `docs/media/` |
| `props/` | One editable props JSON per item (`props/explainer/`, `props/text/`, `props/object/`) |
| `templates/explainer-b9/` | The explainer scene: hook title, comparison, quote and end card, in 9 looks |
| `typography/` | Text effect scene (`typo9.js`) and older effect outputs |
| `elements/` | Object scene (`element9.js`) and older object outputs |
| `backgrounds` | Background loops are in `docs/media/background/` (grain, vignette, paper, scan, orb) |
| `engine/` | Page, runtime and font loader used by the renderer |
| `fonts/` | Open Font License fonts, with licence texts in `fonts/licenses/` |
| `brand/brand.json` | Colour themes shared by all scenes |
| `tools/` | Renderer, batch maker, background maker and catalog builder |

## Edit an item

1. Open the props file for the item, for example `props/explainer/explainer-hook-title-ink.json`.
2. Change the text, colours or look. Keep the same keys.
3. Render it (see below), or use the file as the input for your own render.

`node tools/make-props.mjs` writes a `props.json` next to each scene from its defaults.

## Render

Needs Node.js, ffmpeg and a Chromium browser.

```
node tools/render.mjs --scene templates/explainer-b9/scene.js \
  --props props/explainer/explainer-hook-title-ink.json \
  --theme signal-teal --size 1080x1920 --fps 30 --duration 7 --formats webm \
  --out docs/media/explainer --name explainer-hook-title-ink
```

Several jobs at once: `node tools/render.mjs --manifest manifests/batch0.json`.
Stills instead of video: add `--stills 0.5,1.5`.

The batch files are made by `node tools/make-batch.mjs`. Backgrounds are made by
`python3 -I tools/make_backgrounds.py`. The website index is built by `python3 -I tools/build_catalog.py`.

Files are VP9 WebM with a transparent background where the scene has one.

## Licence

Code and renders: MIT (see `LICENSE`). Fonts: SIL Open Font License 1.1 (see `LICENSES.md`).
No stock footage, music, photos of people or logos are included.
