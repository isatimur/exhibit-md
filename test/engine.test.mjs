// Engine tests: validation, units, page arithmetic, rendering in every mode, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  validate, LIMITS, SECTION_LIMITS, ARTIST_LIMITS, WORK_LIMITS, MAX_ITEMS, REQUIRED, WORK_REQUIRED, STATUSES,
} from '../skills/exhibit-md/scripts/lib/validate.mjs';
import { renderShow, renderShowFull, renderPreview } from '../skills/exhibit-md/scripts/lib/render.mjs';
import { notesToHtml, textDir, langDir, esc } from '../skills/exhibit-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS, MODES, MODE_IDS } from '../skills/exhibit-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/exhibit-md/scripts/themes/index.mjs';
import { inchesText, cmText, formatSize } from '../skills/exhibit-md/scripts/lib/units.mjs';
import { pageCount, numberedWorks, guidePlan, TOMB_PER_SHEET, EXT_PER_SHEET } from '../skills/exhibit-md/scripts/lib/layout.mjs';
import { expectedPages } from '../scripts/print-cases.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exDir = path.join(root, 'examples');
const examples = fs.readdirSync(exDir).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(exDir, f), 'utf8'));
const work = { artist: 'A. Artist', title: 'Untitled', year: '2024', medium: 'Oil on canvas' };
const base = { title: 'Show', dates: '1 to 9 May', venue: 'The Hall', works: [work] };
const count = (html, re) => (html.match(re) || []).length;

test('there are at least five examples, and every example is valid', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base), { errors: [], warnings: [] });
  assert.match(validate({ ...base, title: '' }).errors.join(), /"title" is required/);
  assert.match(validate({ ...base, venue: undefined }).errors.join(), /"venue" is required/);
  assert.match(validate({ ...base, works: undefined }).errors.join(), /"works" is required/);
  assert.match(validate({ ...base, works: [] }).errors.join(), /at least one work/);
  assert.match(validate({ ...base, colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base, title: 'x'.repeat(121) }).errors.join(), /121 characters; the limit is 120/);
  assert.match(validate({ ...base, theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...base, paper: 'a3' }).errors.join(), /"paper" is "a3"/);
  assert.match(validate({ ...base, mode: 'poster' }).errors.join(), /"mode" is "poster"/);
  assert.match(validate({ ...base, lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate({ ...base, venue: 5 }).errors.join(), /"venue" must be text/);
  assert.match(validate({ ...base, mode: 'labels', paper: 'a5' }).errors.join(), /mode "labels" prints on a4, letter/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.match(validate(null).errors.join(), /one JSON object/);
});

test('validate: works, sizes, sections, artists', () => {
  const w = (extra) => ({ ...base, works: [{ ...work, ...extra }] });
  assert.match(validate(w({ artist: '' })).errors.join(), /works\[0\]: "artist" is required/);
  assert.match(validate(w({ colour: 1 })).errors.join(), /works\[0\]: unknown field "colour"/);
  assert.match(validate(w({ size: { h: 10 } })).errors.join(), /needs "h" \(height\) and "w" \(width\)/);
  assert.match(validate(w({ size: { h: -1, w: 2 } })).errors.join(), /size "h" must be a number above 0/);
  assert.match(validate(w({ size: { h: 1, w: 2, unit: 'ft' } })).errors.join(), /use cm or in/);
  assert.match(validate(w({ size: 'big' })).errors.join(), /"size" must be an object/);
  assert.match(validate(w({ status: 'lost' })).errors.join(), /"status" is "lost"/);
  assert.match(validate(w({ image: 'a.exe' })).errors.join(), /"image" must end in/);
  assert.match(validate(w({ section: 'x' })).errors.join(), /needs a "sections" list/);
  const sec = { sections: [{ id: 'one', title: 'One' }, { id: 'one', title: 'Two' }] };
  assert.match(validate({ ...base, ...sec }).errors.join(), /"id" "one" is used twice/);
  assert.match(validate({ ...base, sections: [{ id: 'Bad Id', title: 'x' }] }).errors.join(), /lowercase letters/);
  assert.match(validate({ ...base, sections: [{ id: 'a', title: 'A' }] }).errors.join(), /"section" is required when the show has sections/);
  assert.match(validate({ ...base, sections: [{ id: 'a', title: 'A' }], works: [{ ...work, section: 'b' }] }).errors.join(), /"section" is "b"/);
  assert.match(validate({ ...base, artists: [{ name: 'X' }, { name: 'X' }] }).errors.join(), /used twice/);
  assert.equal(validate({ ...base, artists: [{ name: 'Someone Else' }] }).warnings.length, 1);
  assert.equal(validate({ ...base, mode: 'prices' }).warnings.length, 1);
});

test('limits count characters, not UTF-16 units', () => {
  const w = (n) => ({ ...base, works: [{ ...work, credit: '🌱'.repeat(n) }] });
  assert.deepEqual(validate(w(200)).errors, []);
  assert.equal(validate(w(201)).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/exhibit-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/exhibit-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/exhibit-md.schema.json to skills/exhibit-md/schema.json');
  const s = JSON.parse(a);
  assert.deepEqual(s.properties.theme.enum, THEME_IDS);
  assert.deepEqual(s.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(s.properties.mode.enum, MODE_IDS);
  assert.deepEqual(s.required, REQUIRED);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(s.properties[k].maxLength, max, k);
  const sec = s.properties.sections.items.properties;
  for (const [k, max] of Object.entries(SECTION_LIMITS)) assert.equal(sec[k].maxLength, max, `sections.${k}`);
  const art = s.properties.artists.items.properties;
  for (const [k, max] of Object.entries(ARTIST_LIMITS)) assert.equal(art[k].maxLength, max, `artists.${k}`);
  const wk = s.properties.works.items;
  for (const [k, max] of Object.entries(WORK_LIMITS)) assert.equal(wk.properties[k].maxLength, max, `works.${k}`);
  assert.deepEqual(wk.required, WORK_REQUIRED);
  assert.deepEqual(wk.properties.status.enum, STATUSES);
  assert.equal(s.properties.sections.maxItems, MAX_ITEMS.sections);
  assert.equal(s.properties.artists.maxItems, MAX_ITEMS.artists);
  assert.equal(s.properties.works.maxItems, MAX_ITEMS.works);
});

test('units: centimetres and inches, converted both ways and tested', () => {
  assert.equal(inchesText(23.622), '23 5/8');
  assert.equal(inchesText(31.496), '31 1/2');
  assert.equal(inchesText(10), '10');
  assert.equal(inchesText(0.5), '1/2');
  assert.equal(inchesText(11.0), '11');
  assert.equal(cmText(29.7), '29.7');
  assert.equal(cmText(60), '60');
  assert.equal(cmText(76.2), '76.2');
  assert.equal(formatSize({ h: 60, w: 80 }).text, '60 × 80 cm (23 5/8 × 31 1/2 in)');
  assert.equal(formatSize({ h: 29.7, w: 21 }).inch, '11 3/4 × 8 1/4 in');
  assert.equal(formatSize({ h: 24, w: 30, unit: 'in' }).text, '61 × 76.2 cm (24 × 30 in)');
  assert.equal(formatSize({ h: 10, w: 20, d: 5 }).cm, '10 × 20 × 5 cm');
  assert.equal(formatSize({ h: 10, w: 20, d: 5 }).inch, '3 7/8 × 7 7/8 × 2 in');
  assert.equal(formatSize({ h: 2.54, w: 5.08, unit: 'cm' }).inch, '1 × 2 in');
});

test('layout: works are numbered in walking order, and page counts add up', () => {
  const doc = {
    ...base,
    sections: [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }],
    works: [{ ...work, title: 'b1', section: 'b' }, { ...work, title: 'a1', section: 'a' }, { ...work, title: 'b2', section: 'b', text: 'Long.' }],
  };
  assert.deepEqual(numberedWorks(doc).map((w) => `${w.n}:${w.title}`), ['1:a1', '2:b1', '3:b2']);
  assert.equal(pageCount(doc, 'labels'), 1 + 2 + 1 + 1); // title wall, 2 panels, 1 tombstone sheet, 1 extended sheet
  assert.equal(pageCount(doc, 'prices'), 1);
  const many = { ...base, works: Array.from({ length: 25 }, (_, i) => ({ ...work, title: `W${i}` })) };
  assert.equal(pageCount(many, 'labels'), 1 + Math.ceil(25 / TOMB_PER_SHEET));
  assert.equal(pageCount(many, 'prices'), 4);
  const longs = { ...base, works: Array.from({ length: 13 }, (_, i) => ({ ...work, title: `W${i}`, text: 'x' })) };
  assert.equal(pageCount(longs, 'labels'), 1 + Math.ceil(13 / EXT_PER_SHEET));
  for (const f of examples) {
    const d = load(f);
    for (const mode of MODE_IDS) assert.equal(pageCount(d, mode), expectedPages(d, mode), `${f} ${mode}: engine and print-check agree`);
    assert.equal(guidePlan(d).total % 4, 0, `${f}: the guide is a multiple of four pages`);
  }
});

test('render: every mode, theme and paper gives the right sheets, page size and fit script', () => {
  for (const f of examples) {
    const doc = load(f);
    for (const theme of THEME_IDS) {
      for (const mode of MODE_IDS) {
        for (const paper of MODES[mode].papers) {
          const html = renderShow(doc, { theme, mode, paper, baseDir: exDir });
          const p = PAPERS[paper];
          const label = `${f}/${theme}/${mode}/${paper}`;
          assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`), label);
          assert.equal(count(html, /<section class="sheet /g), pageCount(doc, mode), label);
          assert.match(html, new RegExp(`theme-${theme}`), label);
          assert.match(html, /data-fit="pending"/, label);
        }
      }
    }
  }
});

test('render: the label hierarchy follows museum practice', () => {
  const doc = {
    ...base,
    artists: [{ name: 'A. Artist', born: 'b. 1970' }],
    works: [{ ...work, size: { h: 60, w: 80 }, credit: 'Courtesy of the artist' }],
  };
  const html = renderShow(doc, { mode: 'labels' });
  const at = (s) => html.indexOf(s);
  const order = ['class="lbl-artist"', '<em>Untitled</em>', '2024', 'class="lbl-medium"', '60 × 80 cm', '(23 5/8 × 31 1/2 in)', 'class="lbl-credit"'].map(at);
  assert.ok(order.every((n) => n > 0), 'every part is present');
  assert.deepEqual([...order].sort((a, b) => a - b), order, 'artist, title, date, medium, dimensions, credit');
  assert.match(html, /<span class="born">b\. 1970<\/span>/);
  assert.match(html, /<section class="sheet  k-tw /, 'a title wall');
  assert.equal(count(html, /class="lbl lbl-tomb"/g), 1);
});

test('render: a work with a long text gets an extended label; one without gets a tombstone', () => {
  const doc = { ...base, works: [work, { ...work, title: 'Second', text: 'About the work.\n\nMore.' }] };
  const html = renderShow(doc, { mode: 'labels' });
  assert.equal(count(html, /class="lbl lbl-tomb"/g), 1);
  assert.equal(count(html, /class="lbl lbl-ext"/g), 1);
  assert.match(html, /<div class="lbl-text"><p dir="auto">About the work\.<\/p>\n<p dir="auto">More\.<\/p><\/div>/);
});

test('render: the guide has a cover, a floor list, a multiple of four pages, and the price list shows prices', () => {
  const doc = load('harbour-light.json');
  const guide = renderShowFull(doc, { mode: 'guide', baseDir: exDir });
  assert.equal(guide.pages % 4, 0);
  assert.match(guide.html, /k-cover/);
  assert.match(guide.html, /Floor list/);
  assert.match(guide.html, /About the artists/);
  assert.match(guide.html, /Gallery 2/);
  const fair = renderShow(load('paper-fair.json'), { mode: 'prices', baseDir: exDir });
  assert.match(fair, /€1,400/);
  assert.match(fair, /class="st">sold</);
  assert.match(fair, /1 \/ 2/);
});

test('render: images are embedded; a missing image fails with the path', () => {
  const doc = { ...base, works: [{ ...work, image: 'art/sun-arc-1.svg' }] };
  const html = renderShow(doc, { mode: 'prices', baseDir: exDir });
  assert.match(html, /<img class="th" src="data:image\/svg\+xml;base64,[A-Za-z0-9+/=]+" alt="Untitled, A\. Artist">/);
  assert.throws(() => renderShow({ ...base, works: [{ ...work, image: 'art/nope.svg' }] }, { mode: 'prices', baseDir: exDir }), /cannot read image "art\/nope\.svg".*relative to the JSON file/);
  assert.throws(() => renderShow(doc, { mode: 'prices' }), /needs a base folder/);
  const big = fs.mkdtempSync(path.join(os.tmpdir(), 'exhibit-md-img-'));
  fs.writeFileSync(path.join(big, 'huge.png'), Buffer.alloc(6 * 1024 * 1024 + 1));
  assert.throws(() => renderShow({ ...base, works: [{ ...work, image: 'huge.png' }] }, { mode: 'prices', baseDir: big }), /limit is 6 MB/);
});

test('render: options override the document; bad options throw', () => {
  assert.match(renderShow({ ...base, theme: 'noir' }), /class="sheet  k-tw theme-noir"/);
  assert.match(renderShow({ ...base, theme: 'noir' }, { theme: 'fair' }), /theme-fair/);
  assert.throws(() => renderShow(base, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderShow(base, { paper: 'a3' }), /unknown paper/);
  assert.throws(() => renderShow(base, { mode: 'poster' }), /unknown mode/);
  assert.throws(() => renderShow(base, { mode: 'labels', paper: 'a5' }), /prints on a4 or letter/);
  assert.doesNotMatch(renderShow(base, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderShow(base), /fonts\.googleapis/);
});

test('preview: one sample page per theme, with labels', () => {
  const html = renderPreview(base, { mode: 'labels' });
  assert.equal(count(html, /<figure class="preview">/g), 3);
  for (const id of THEME_IDS.slice(0, 3)) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal(count(renderPreview(base, { themes: ['fair'], mode: 'prices' }), /<figure/g), 1);
  assert.match(renderPreview(base, { mode: 'guide' }), /k-cover/);
});

test('notes: paragraphs, lists and line breaks', () => {
  const html = notesToHtml('First line\nsecond line\n\n- one\n- two\n\nLast.');
  assert.equal(html, '<p dir="auto">First line<br>second line</p>\n<ul><li dir="auto">one</li><li dir="auto">two</li></ul>\n<p dir="auto">Last.</p>');
  assert.equal(notesToHtml(''), '');
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const ar = load('sea-light-ar.json');
  const html = renderShow(ar, { mode: 'labels', baseDir: exDir });
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 class="ttl" dir="auto">ضوء البحر<\/h1>/);
  assert.match(html, /<p class="lbl-artist" dir="auto">سامي الحارثي-نور/);
  const ja = renderShow(load('garden-of-light-ja.json'), { mode: 'guide', baseDir: exDir });
  assert.match(ja, /<html lang="ja" dir="ltr"/);
  assert.match(ja, /光の庭/);
  assert.match(ja, /Мирослава Дубина-Лесная/);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length > 0);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
});
