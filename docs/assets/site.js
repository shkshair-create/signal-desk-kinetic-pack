(() => {
  'use strict';
  const CATS = { all: 'All', explainer: 'Explainers', text: 'Kinetic text', object: 'Objects', background: 'Backgrounds' };
  const state = { items: [], index: null, cat: 'all', q: '', shown: 0, pageLoaded: 0, all: false };
  const $ = (s) => document.querySelector(s);
  const grid = $('#grid'), more = $('#more'), count = $('#count'), dlg = $('#dlg');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Hero: kinetic word loop, restarted with a slam each time.
  const words = ['Stop scrolling', 'Check the source', 'One no beats ten yeses', 'Then share'];
  const loop = $('#loop');
  let wi = 0;
  const show = (w) => {
    loop.innerHTML = w.replace(/^(\S+)/, '<em>$1</em>');
    loop.classList.remove('hit'); void loop.offsetWidth; loop.classList.add('hit');
  };
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    show(words[0]);
    setInterval(() => { wi = (wi + 1) % words.length; show(words[wi]); }, 2400);
  } else { loop.textContent = words[0]; }

  const fmtBytes = (b) => (b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.round(b / 1e3) + ' KB');
  const matches = (it) => {
    if (state.cat !== 'all' && it.cat !== state.cat) return false;
    if (!state.q) return true;
    return it.search.indexOf(state.q) !== -1;
  };
  const visible = () => state.items.filter(matches);

  function card(it) {
    const r = it.w && it.h ? `${it.w}/${it.h}` : '9/16';
    return `<article class="card glass" data-id="${esc(it.id)}">
      <div class="thumb" style="--r:${r}" data-play="${esc(it.id)}" role="button" tabindex="0" aria-label="Preview ${esc(it.title)}">
        <img src="${esc(it.poster)}" alt="${esc(it.title)}" width="${it.w || 540}" height="${it.h || 960}" loading="lazy" decoding="async">
        <span class="play" aria-hidden="true">&#9654;</span>
      </div>
      <div class="ttl">${esc(it.title)}</div>
      <div class="row"><span class="meta">${esc(CATS[it.cat])} &middot; ${it.dur ? it.dur + ' s' : ''} &middot; ${fmtBytes(it.bytes)}</span>
        <a class="btn" href="${esc(it.raw)}" download="${esc(it.name)}.webm">Download</a></div>
    </article>`;
  }

  function render(reset) {
    const list = visible();
    if (reset) { grid.innerHTML = ''; state.shown = 0; }
    const next = list.slice(state.shown, state.shown + 48);
    grid.insertAdjacentHTML('beforeend', next.map(card).join(''));
    state.shown += next.length;
    more.hidden = state.shown >= list.length;
    const total = (state.cat === 'all' && !state.q && state.index) ? state.index.total : list.length;
    count.textContent = `Showing ${state.shown} of ${total} items` + (list.length !== total ? ` (${list.length} match)` : '');
    if (!list.length) grid.innerHTML = '<p class="note">Nothing matches that search yet.</p>';
  }

  async function loadIndex() {
    const r = await fetch('data/index.json');
    state.index = await r.json();
    $('#total').textContent = state.index.total;
    $('#catcount').textContent = `${state.index.counts.explainer} explainers, ${state.index.counts.text} kinetic text clips, ${state.index.counts.object} objects, ${state.index.counts.background} backgrounds`;
    await loadPage(1);
    render(true);
  }
  async function loadPage(n) {
    const r = await fetch(`data/page-${n}.json`);
    const page = await r.json();
    state.items.push(...page.items);
    state.pageLoaded = n;
  }
  async function loadAll() {
    while (state.pageLoaded < state.index.pages) await loadPage(state.pageLoaded + 1);
  }
  more.addEventListener('click', async () => {
    if (state.shown >= visible().length && state.pageLoaded < state.index.pages) await loadPage(state.pageLoaded + 1);
    render(false);
  });

  // Search and filters work over every page, loaded on first use.
  $('#q').addEventListener('input', async (e) => {
    state.q = e.target.value.trim().toLowerCase();
    if (state.q) await loadAll();
    render(true);
  });
  document.querySelectorAll('.chip').forEach((b) => b.addEventListener('click', async () => {
    document.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', 'true');
    state.cat = b.dataset.cat;
    if (state.cat !== 'all' || state.q) await loadAll();
    render(true);
  }));

  // Tap a thumbnail to preview the clip in a dialog.
  grid.addEventListener('click', (e) => {
    const t = e.target.closest('[data-play]');
    if (!t) return;
    const it = state.items.find((x) => x.id === t.dataset.play);
    if (!it) return;
    $('#pv').src = it.file; $('#pv').poster = it.poster;
    $('#pt').textContent = it.title;
    $('#pdl').href = it.raw; $('#pdl').setAttribute('download', it.name + '.webm');
    $('#pprops').href = it.props;
    dlg.showModal();
    $('#pv').play().catch(() => {});
  });
  grid.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset.play) e.target.click(); });
  $('#pclose').addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => { $('#pv').pause(); $('#pv').removeAttribute('src'); $('#pv').load(); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

  loadIndex().catch(() => { count.textContent = 'Could not load the list. Refresh the page.'; });
})();
