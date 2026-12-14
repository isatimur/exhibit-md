// Render a show to one self-contained HTML file, one <section class="sheet"> per printed page.
// Three modes: wall labels (title wall, section panels, tombstones, extended labels),
// a gallery guide booklet, and a price list. A small inline script shrinks any text
// box that overflows (data-fit="ok" on <html> when every box fits).

import { esc, langDir, notesToHtml } from './text.mjs';
import { PAPERS, MODES, DEFAULT_MODE } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { formatSize } from './units.mjs';
import { imageLoader } from './image.mjs';
import {
  TOMB_PER_SHEET, EXT_PER_SHEET, GUIDE_FIRST, GUIDE_REST, BIOS_PER_PAGE, ROWS_PER_PAGE,
  chunks, chunksFirstRest, numberedWorks, groupWorks, guidePlan,
} from './layout.mjs';

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d8d5ce;min-height:100vh;display:flex;flex-wrap:wrap;gap:36px;justify-content:center;align-items:flex-start;padding:36px 16px}
.sheet{position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;display:flex;flex-direction:column;background:var(--paper);color:var(--ink);
  font-family:var(--body);font-size:calc(var(--k,1)*10pt);line-height:1.42;overflow-wrap:anywhere;box-shadow:0 1px 2px rgba(0,0,0,.1),0 16px 40px rgba(0,0,0,.18)}
body [data-fit]{font-size:calc(var(--bs)*var(--scale,1))}
em{font-style:italic}
.sheet-labels{background:#fff;align-items:center;justify-content:center}
.grid{display:grid;justify-content:center;align-content:center}
.grid-tomb{grid-template-columns:repeat(2,85mm);grid-auto-rows:50mm}
.grid-ext{grid-template-columns:repeat(2,90mm);grid-auto-rows:80mm}
.lbl{position:relative;overflow:hidden;background:var(--lbl);color:var(--ink);outline:.2mm dashed #a9a9a9;outline-offset:-.1mm}
.lbl-in{--bs:9pt;position:relative;height:100%;padding:5mm 5.5mm 4mm;overflow:hidden;font-family:var(--body);line-height:1.34;text-align:start}
.lbl-num{position:absolute;top:3.6mm;inset-inline-end:4.4mm;font-family:var(--head);font-size:1.05em;line-height:1;color:var(--accent)}
.lbl-artist{font-family:var(--head);font-weight:var(--hw);font-size:1.28em;line-height:1.15;margin-bottom:.3em;padding-inline-end:2.4em}
.lbl-artist .born{font-family:var(--body);font-weight:400;font-size:.68em;color:var(--muted);letter-spacing:.02em;white-space:nowrap}
.lbl-title{font-size:1.1em;margin-bottom:.45em}
.lbl-medium,.lbl-dim{color:var(--ink)}
.lbl-credit{margin-top:.5em;font-size:.86em;color:var(--muted)}
.lbl-text{margin-top:.75em;padding-top:.7em;border-top:.2mm solid var(--rule)}
.lbl-text p+p,.lbl-text p+ul,.lbl-text ul+p{margin-top:.55em}
.pg{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;padding:calc(var(--k)*15mm) calc(var(--k)*15mm) calc(var(--k)*12mm);position:relative}
.hd{flex:none}
.bd{flex:1 1 auto;min-height:0;overflow:hidden;--bs:calc(var(--k)*10pt)}
.ft{flex:none;display:flex;justify-content:space-between;align-items:flex-end;gap:1em}
.kick{font-family:var(--head);font-size:.8em;letter-spacing:.16em;text-transform:uppercase;color:var(--accent);margin-bottom:1.1em}
.ttl{font-family:var(--head);font-weight:var(--hw);line-height:1.02;text-wrap:balance}
.sub{font-family:var(--head);color:var(--muted);line-height:1.2}
.meta{line-height:1.45}
.txt p+p,.txt p+ul,.txt ul+p{margin-top:.8em}
.txt ul{list-style:none}.txt li{padding-inline-start:1.1em;position:relative}.txt li::before{content:"–";position:absolute;inset-inline-start:0}
.folio{font-family:var(--head);font-size:.8em;color:var(--muted);letter-spacing:.06em}
.k-tw .ttl{font-size:5.4em}
.k-tw .sub{font-size:1.9em;margin-top:.5em}
.k-tw .hd{max-width:68%}
.k-tw .bd{--bs:calc(var(--k)*17pt);margin-top:calc(var(--k)*30mm);max-width:84%}
.k-tw .meta{font-size:1.5em}
.k-tw .cur{font-size:1.05em;color:var(--muted);margin-top:.5em}
.k-panel .hd{max-width:68%}
.k-panel .ttl{font-size:5.6em}
.k-panel .bd{--bs:calc(var(--k)*22pt);margin-top:calc(var(--k)*34mm);max-width:84%;line-height:1.3}
.k-panel .meta{font-size:.95em;color:var(--muted)}
.k-cover .art{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center;margin-bottom:calc(var(--k)*9mm);overflow:hidden;position:relative}
.k-cover .art img{width:100%;height:100%;object-fit:cover}
.grid-ext .lbl-in{--bs:10pt}
.k-cover .ttl{font-size:3.5em}
.k-cover .sub{font-size:1.25em;margin-top:.4em}
.k-cover .meta{font-size:1.02em;margin-top:1.4em}
.k-wel .ttl,.k-sec .ttl,.k-floor .ttl,.k-art .ttl,.k-notes .ttl{font-size:2.5em}
.k-wel .hd,.k-sec .hd,.k-floor .hd,.k-art .hd,.k-notes .hd{margin-bottom:calc(var(--k)*7mm)}
.k-wel .bd{--bs:calc(var(--k)*11pt)}
.k-wel .info{font-size:.92em;color:var(--muted);line-height:1.6}
.ws{list-style:none;margin-top:1.1em}
.w{display:flex;gap:.9em;align-items:flex-start;padding:.62em 0;border-top:.2mm solid var(--rule)}
.w .n{flex:none;width:2em;font-family:var(--head);font-weight:var(--hw);color:var(--accent)}
.w .th{flex:none;width:3.6em;height:3.6em;object-fit:contain}
.w .wi{flex:1 1 auto;min-width:0}
.w .wa{font-family:var(--head);font-weight:var(--hw)}
.w .wm{font-size:.88em;color:var(--muted)}
.fl{display:flex;align-items:baseline;gap:1em;padding:.9em 0;border-top:.2mm solid var(--rule)}
.fl .room{flex:none;width:7em;font-family:var(--head);font-size:.8em;letter-spacing:.12em;text-transform:uppercase;color:var(--accent)}
.fl .ft-t{flex:1 1 auto;font-family:var(--head);font-weight:var(--hw);font-size:1.2em;line-height:1.15}
.fl .rng{flex:none;font-family:var(--head);font-size:1.2em}
.ab{padding:calc(var(--k)*4mm) 0;border-top:.2mm solid var(--rule)}
.ab .an{font-family:var(--head);font-weight:var(--hw);font-size:1.4em;line-height:1.1}
.ab .born{color:var(--muted);font-size:.9em;margin:.2em 0 .6em}
.ab .bio{font-size:1em}
.k-notes .bd{background-image:repeating-linear-gradient(to bottom,transparent 0,transparent calc(var(--k)*8mm - .25mm),var(--rule) calc(var(--k)*8mm - .25mm),var(--rule) calc(var(--k)*8mm))}
.k-back .pg{justify-content:flex-end}
.k-back .ttl{font-size:2.1em}
.k-back .meta{margin-top:1.2em}
.k-back .made{margin-top:calc(var(--k)*14mm);font-size:.78em;color:var(--muted);letter-spacing:.04em}
.k-price .ttl{font-size:2.7em}
.k-price .sub{font-size:1.05em;margin-top:.4em}
.k-price .hd{margin-bottom:calc(var(--k)*6mm)}
.rows{flex:1 1 auto;min-height:0;display:flex;flex-direction:column}
.pr{--bs:calc(var(--k)*9pt);flex:0 0 12.5%;min-height:0;overflow:hidden;display:grid;grid-template-columns:2.2em 5.5em 1fr auto;gap:1.1em;align-items:center;border-top:.2mm solid var(--rule);padding:.5em 0}
.pr .n{font-family:var(--head);font-weight:var(--hw);color:var(--accent)}
.pr .th{width:100%;height:100%;max-height:5.2em;object-fit:contain}
.pr .nothumb{display:block}
.pr .wa{font-family:var(--head);font-weight:var(--hw);font-size:1.1em}
.pr .wm{color:var(--muted);font-size:.9em}
.pr .cost{text-align:end;font-family:var(--head);font-weight:var(--hw);font-size:1.2em;white-space:nowrap}
.pr .st{display:block;font-family:var(--body);font-weight:400;font-size:.72em;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.preview .sheet{zoom:.5}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
@media print{
  html,body{width:var(--page-w)}
  body{background:none;padding:0;display:block;min-height:0}
  .sheet{box-shadow:none;margin:0;height:calc(var(--h) - .6mm);break-after:page;break-inside:avoid}
  .sheet:last-child{break-after:auto}
}`;

// Shrink every [data-fit] box in small steps until its text fits. Runs again after
// web fonts load and before printing. Sets data-fit on <html> for the checks.
const FIT_SCRIPT = `(function(){function over(e){return e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1}function fit(){var bad=0;document.querySelectorAll('body [data-fit]').forEach(function(e){var s=1;e.style.setProperty('--scale','1');while(over(e)&&s>0.5){s=Math.round((s-0.03)*100)/100;e.style.setProperty('--scale',String(s));}e.setAttribute('data-scale',String(s));if(over(e))bad++;});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id, mode) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  if (!MODES[mode].papers.includes(id)) throw new Error(`mode "${mode}" prints on ${MODES[mode].papers.join(' or ')}, not ${id}`);
  return paper;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

// ---------- building blocks (every user string goes through esc or notesToHtml) ----------

const sheet = (ctx, kind, inner, { k, cls = '' } = {}) =>
  `<section class="sheet ${cls} k-${kind} theme-${ctx.t.id}" data-kind="${kind}" style="--w:${ctx.p.w}mm;--h:${ctx.p.h}mm;--k:${(k ?? ctx.kA4).toFixed(4)}">${inner}</section>`;

const para = (cls, text) => (text ? `<p class="${cls}" dir="auto">${esc(text)}</p>` : '');
const when = (doc) => [doc.dates, doc.venue].filter(Boolean).map(esc).join('<br>');

function labelInner(w, extended) {
  const size = w.size ? formatSize(w.size) : null;
  return [
    `<p class="lbl-num">${w.n}</p>`,
    `<p class="lbl-artist" dir="auto">${esc(w.artist)}${w.born ? ` <span class="born">${esc(w.born)}</span>` : ''}</p>`,
    `<p class="lbl-title" dir="auto"><em>${esc(w.title)}</em><span class="yr">, ${esc(w.year)}</span></p>`,
    para('lbl-medium', w.medium),
    size ? `<p class="lbl-dim"><span class="cm">${esc(size.cm)}</span> <span class="in">(${esc(size.inch)})</span></p>` : '',
    para('lbl-credit', w.credit),
    extended && w.text ? `<div class="lbl-text">${notesToHtml(w.text)}</div>` : '',
  ].join('');
}

const label = (w, kind) => `<div class="lbl lbl-${kind}"><div class="lbl-in" data-fit>${labelInner(w, kind === 'ext')}</div></div>`;

function entry(w, ctx) {
  const size = w.size ? formatSize(w.size) : null;
  const src = w.image ? ctx.img(w.image) : '';
  return `<li class="w"><span class="n">${w.n}</span>${src ? `<img class="th" src="${src}" alt="${esc(`${w.title}, ${w.artist}`)}">` : ''}<div class="wi">${para('wa', w.artist)}<p class="wt" dir="auto"><em>${esc(w.title)}</em><span class="yr">, ${esc(w.year)}</span></p><p class="wm" dir="auto">${esc(w.medium)}${size ? ` · ${esc(size.text)}` : ''}</p></div></li>`;
}

// ---------- mode: wall labels ----------

function labelPages(ctx) {
  const { doc, works, groups } = ctx;
  const out = [];
  const tw = `<div class="pg"><div class="hd">${para('kick', 'Exhibition')}<h1 class="ttl" dir="auto">${esc(doc.title)}</h1>${para('sub', doc.subtitle)}</div>
<div class="bd txt" data-fit>${notesToHtml(doc.intro || '')}</div>
<div class="ft"><div><p class="meta" dir="auto">${when(doc)}</p>${para('cur', doc.curator ? `Curated by ${doc.curator}` : '')}</div></div></div>`;
  out.push({ kind: 'tw', html: sheet(ctx, 'tw', tw) });
  groups.forEach((g, i) => {
    if (!g.section) return;
    const s = g.section;
    const html = `<div class="pg"><div class="hd">${para('kick', s.room || `Section ${i + 1}`)}<h1 class="ttl" dir="auto">${esc(s.title)}</h1></div>
<div class="bd txt" data-fit>${notesToHtml(s.intro || '')}</div>
<div class="ft"><p class="meta" dir="auto">${esc(doc.title)}</p></div></div>`;
    out.push({ kind: 'panel', html: sheet(ctx, 'panel', html) });
  });
  const ext = works.filter((w) => w.text);
  const tomb = works.filter((w) => !w.text);
  for (const part of chunks(tomb, TOMB_PER_SHEET)) {
    out.push({ kind: 'tomb', html: sheet(ctx, 'tomb', `<div class="grid grid-tomb">${part.map((w) => label(w, 'tomb')).join('')}</div>`, { cls: 'sheet-labels' }) });
  }
  for (const part of chunks(ext, EXT_PER_SHEET)) {
    out.push({ kind: 'ext', html: sheet(ctx, 'ext', `<div class="grid grid-ext">${part.map((w) => label(w, 'ext')).join('')}</div>`, { cls: 'sheet-labels' }) });
  }
  return out;
}

// ---------- mode: gallery guide ----------

function guidePages(ctx) {
  const { doc, works, groups } = ctx;
  const k = ctx.p.w / 148;
  const specs = []; // each: { kind, make(no, total) }
  const add = (kind, make) => specs.push({ kind, make });
  const folio = (no) => `<span class="folio">${no}</span>`;
  const foot = (no, left) => `<div class="ft"><span class="folio" dir="auto">${esc(left)}</span>${folio(no)}</div>`;

  const cover = works.find((w) => w.image);
  add('cover', () => sheet(ctx, 'cover', `<div class="pg"><div class="art">${cover ? `<img class="cv" src="${ctx.img(cover.image)}" alt="${esc(`${cover.title}, ${cover.artist}`)}">` : '<i class="shape"></i>'}</div>
<div class="hd">${para('kick', 'Gallery guide')}<h1 class="ttl" dir="auto">${esc(doc.title)}</h1>${para('sub', doc.subtitle)}<p class="meta" dir="auto">${when(doc)}</p></div></div>`, { k }));

  add('wel', (no) => sheet(ctx, 'wel', `<div class="pg"><div class="hd">${para('kick', 'Welcome')}<h1 class="ttl" dir="auto">${esc(doc.title)}</h1></div>
<div class="bd txt" data-fit>${notesToHtml(doc.intro || '')}<p class="info" dir="auto" style="margin-top:1.4em">${[doc.curator && `Curated by ${doc.curator}`, doc.hours, doc.address].filter(Boolean).map(esc).join('<br>')}</p></div>${foot(no, doc.venue)}</div>`, { k }));

  groups.forEach((g, gi) => {
    const s = g.section;
    chunksFirstRest(g.works, GUIDE_FIRST, GUIDE_REST).forEach((part, pi) => {
      add('sec', (no) => sheet(ctx, 'sec', `<div class="pg"><div class="hd">${para('kick', pi ? 'Continued' : s ? s.room || `Section ${gi + 1}` : 'The works')}<h1 class="ttl" dir="auto">${esc(s ? s.title : doc.title)}</h1></div>
<div class="bd" data-fit>${pi === 0 && s && s.intro ? `<div class="txt">${notesToHtml(s.intro)}</div>` : ''}<ol class="ws">${part.map((w) => entry(w, ctx)).join('')}</ol></div>${foot(no, doc.title)}</div>`, { k }));
    });
  });

  add('floor', (no) => {
    const rows = groups.filter((g) => g.works.length).map((g, gi) => {
      const a = g.works[0].n;
      const b = g.works[g.works.length - 1].n;
      return `<li class="fl"><span class="room" dir="auto">${esc(g.section ? g.section.room || `Section ${gi + 1}` : 'All works')}</span><span class="ft-t" dir="auto">${esc(g.section ? g.section.title : doc.title)}</span><span class="rng">${a === b ? a : `${a}–${b}`}</span></li>`;
    });
    return sheet(ctx, 'floor', `<div class="pg"><div class="hd">${para('kick', 'Floor list')}<h1 class="ttl">Where to find the works</h1></div><div class="bd" data-fit><ol class="ws">${rows.join('')}</ol></div>${foot(no, doc.venue)}</div>`, { k });
  });

  const bios = (doc.artists || []).filter((a) => a.bio);
  chunks(bios, BIOS_PER_PAGE).forEach((part, pi) => {
    add('art', (no) => sheet(ctx, 'art', `<div class="pg"><div class="hd">${para('kick', pi ? 'Continued' : 'About the artists')}<h1 class="ttl">Artists</h1></div>
<div class="bd" data-fit>${part.map((a) => `<div class="ab"><p class="an" dir="auto">${esc(a.name)}</p>${para('born', a.born)}<div class="bio">${notesToHtml(a.bio)}</div></div>`).join('')}</div>${foot(no, doc.title)}</div>`, { k }));
  });

  const plan = guidePlan(doc);
  for (let i = 0; i < plan.notes; i++) {
    add('notes', (no) => sheet(ctx, 'notes', `<div class="pg"><div class="hd">${para('kick', 'Your visit')}<h1 class="ttl">Notes</h1></div><div class="bd"></div>${foot(no, doc.title)}</div>`, { k }));
  }

  add('back', () => sheet(ctx, 'back', `<div class="pg"><div class="hd"><h1 class="ttl" dir="auto">${esc(doc.venue)}</h1><p class="meta" dir="auto">${[doc.address, doc.hours, doc.dates].filter(Boolean).map(esc).join('<br>')}</p></div><p class="made">${esc(doc.title)}</p></div>`, { k }));

  return specs.map((s, i) => ({ kind: s.kind, html: s.make(i + 1, specs.length) }));
}

// ---------- mode: price list ----------

function pricePages(ctx) {
  const { doc, works } = ctx;
  const pages = chunks(works, ROWS_PER_PAGE);
  const k = ctx.p.w / 210;
  return pages.map((part, pi) => {
    const rows = part.map((w) => {
      const size = w.size ? formatSize(w.size) : null;
      const src = w.image ? ctx.img(w.image) : '';
      const cost = w.price ? esc(w.price) : '';
      const st = w.status ? `<span class="st">${esc(w.status)}</span>` : '';
      return `<div class="pr" data-fit><span class="n">${w.n}</span>${src ? `<img class="th" src="${src}" alt="${esc(`${w.title}, ${w.artist}`)}">` : '<span class="nothumb"></span>'}<div class="wi">${para('wa', w.artist)}<p class="wt" dir="auto"><em>${esc(w.title)}</em><span class="yr">, ${esc(w.year)}</span></p><p class="wm" dir="auto">${esc(w.medium)}${size ? ` · ${esc(size.text)}` : ''}</p></div><div class="cost">${cost}${st}</div></div>`;
    });
    return {
      kind: 'price',
      html: sheet(ctx, 'price', `<div class="pg"><div class="hd">${para('kick', 'Price list')}<h1 class="ttl" dir="auto">${esc(doc.title)}</h1><p class="sub" dir="auto">${[doc.venue, doc.dates].filter(Boolean).map(esc).join(' · ')}</p></div>
<div class="rows">${rows.join('')}</div><div class="ft"><span class="folio" dir="auto">${esc(doc.curator || doc.venue)}</span><span class="folio">${pi + 1} / ${pages.length}</span></div></div>`, { k }),
    };
  });
}

// ---------- assembly ----------

/** Build the pages of a show: [{ kind, html }]. */
export function buildPages(doc, { mode, theme, paper, baseDir } = {}) {
  const m = mode || doc.mode || DEFAULT_MODE;
  if (!MODES[m]) throw new Error(`unknown mode "${m}"; use one of: ${Object.keys(MODES).join(', ')}`);
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || doc.paper || MODES[m].default, m);
  const works = numberedWorks(doc);
  const ctx = { doc, t, p, works, groups: groupWorks(doc, works), img: imageLoader(baseDir), kA4: p.w / 210 };
  const pages = m === 'labels' ? labelPages(ctx) : m === 'guide' ? guidePages(ctx) : pricePages(ctx);
  return { mode: m, theme: t, paper: p, pages };
}

function page({ doc, mode, themes, paper, body, webfonts }) {
  const lang = doc.lang || 'en';
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title)} · ${esc(MODES[mode].label)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
:root{--page-w:${paper.w}mm;--page-h:${paper.h}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/** Render a show. Returns { html, pages, mode, theme, paper }. */
export function renderShowFull(doc, { mode, theme, paper, webfonts = true, baseDir } = {}) {
  const b = buildPages(doc, { mode, theme, paper, baseDir });
  const html = page({ doc, mode: b.mode, themes: [b.theme], paper: b.paper, body: b.pages.map((x) => x.html).join('\n'), webfonts });
  return { html, pages: b.pages.length, mode: b.mode, theme: b.theme.id, paper: b.paper.label };
}

/** Render a show to an HTML string. Options override the document's mode, theme and paper. */
export function renderShow(doc, opts = {}) {
  return renderShowFull(doc, opts).html;
}

const SAMPLE = { labels: ['tomb', 'ext', 'tw'], guide: ['cover'], prices: ['price'] };

/** Render one sample page of the show in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS.slice(0, 3), mode, paper, webfonts = true, baseDir } = {}) {
  const list = themes.map(pickTheme);
  const figures = [];
  let first;
  for (const t of list) {
    const b = buildPages(doc, { mode, theme: t.id, paper, baseDir });
    first = b;
    const want = SAMPLE[b.mode];
    const pick = want.map((kind) => b.pages.find((x) => x.kind === kind)).find(Boolean) || b.pages[0];
    figures.push(`<figure class="preview">${pick.html}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`);
  }
  return page({ doc, mode: first.mode, themes: list, paper: first.paper, body: figures.join('\n'), webfonts });
}
