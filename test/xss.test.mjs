// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field, mode, theme and paper;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderShow, renderPreview } from '../skills/exhibit-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/exhibit-md/scripts/themes/index.mjs';
import { MODE_IDS, MODES } from '../skills/exhibit-md/scripts/lib/papers.mjs';

const exDir = path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), 'examples');

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '- <b onmouseover=alert(1)>list item</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

const TOP = ['title', 'subtitle', 'dates', 'venue', 'address', 'hours', 'curator', 'intro'];
const SECTION = ['title', 'room', 'intro'];
const ARTIST = ['born', 'bio'];
const WORK = ['title', 'year', 'medium', 'credit', 'text', 'price'];

/** A document where `put(where, field)` chooses what each text field holds. */
function build(put) {
  const doc = { title: 'T', dates: 'D', venue: 'V', works: [], sections: [{ id: 's', title: 'S' }], artists: [{ name: 'An Artist' }] };
  for (const f of TOP) if (put('top', f) !== undefined) doc[f] = put('top', f);
  for (const f of SECTION) if (put('section', f) !== undefined) doc.sections[0][f] = put('section', f);
  for (const f of ARTIST) if (put('artist', f) !== undefined) doc.artists[0][f] = put('artist', f);
  const w = { artist: 'An Artist', title: 'W', year: '2024', medium: 'M', section: 's', size: { h: 10, w: 20 }, status: 'sold' };
  for (const f of WORK) if (put('work', f) !== undefined) w[f] = put('work', f);
  if (put('work', 'artistName') !== undefined) w.artist = put('work', 'artistName');
  doc.works.push(w);
  return doc;
}

/** The only <script> in a page is the fit script; no tag carries an on* handler; images are data URIs. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(svg|iframe|b)\b/i, `${label}: injected tag`);
  for (const [tag] of html.matchAll(/<img\b[^>]*>/gi)) assert.match(tag, /^<img class="(th|cv)" src="data:image\/[a-z+]+;base64,[A-Za-z0-9+/=]+" alt="[^"<>]*">$/, `${label}: unexpected img ${tag.slice(0, 80)}`);
  assert.doesNotMatch(html, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
}

test('attack strings in every field, mode, theme and paper are escaped', () => {
  for (const attack of ATTACKS) {
    const places = [...TOP.map((f) => ['top', f]), ...SECTION.map((f) => ['section', f]), ...ARTIST.map((f) => ['artist', f]), ...WORK.map((f) => ['work', f]), ['work', 'artistName']];
    for (const [where, field] of places) {
      const doc = build((w, f) => (w === where && f === field ? attack : undefined));
      for (const mode of MODE_IDS) {
        for (const theme of THEME_IDS) {
          const paper = MODES[mode].papers[0];
          assertSafe(renderShow(doc, { mode, theme, paper }), `${where}.${field}/${mode}/${theme}: ${attack}`);
        }
      }
    }
  }
});

test('image alt text is escaped, and an image is always a data URI', () => {
  const doc = build(() => undefined);
  doc.works[0].title = ATTACKS[2];
  doc.works[0].artist = ATTACKS[1];
  doc.artists[0].name = ATTACKS[1];
  doc.works[0].image = 'art/sun-arc-1.svg';
  for (const mode of ['guide', 'prices']) assertSafe(renderShow(doc, { mode, baseDir: exDir }), `image/${mode}`);
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderShow({ ...build(() => undefined), lang: 'en" onload="alert(1)' });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('preview escapes too', () => {
  const doc = build((w, f) => ATTACKS[(f.length + w.length) % ATTACKS.length]);
  for (const mode of MODE_IDS) assertSafe(renderPreview(doc, { mode, paper: MODES[mode].papers[0] }), `preview/${mode}`);
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '\n\n', '- ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261214;
  const CASES = 240;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = build(() => text(10));
    doc.works[0].artist = text(4);
    const theme = THEME_IDS[i % THEME_IDS.length];
    const mode = MODE_IDS[i % MODE_IDS.length];
    try {
      assertSafe(renderShow(doc, { theme, mode, paper: MODES[mode].papers[0] }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
