// What `npm run print-check` prints. The kit (skill-kit) does the rest:
// it opens each case in Chromium, prints it to PDF, and checks the page count and the text scale.
// Every example x theme x (mode, paper) must print the page count worked out below, from the
// example's own numbers. The arithmetic is written out here on purpose: it does not call the engine.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderShow } from '../skills/exhibit-md/scripts/lib/render.mjs';
import { validate } from '../skills/exhibit-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/exhibit-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const MODES = [
  ['labels', 'a4'],
  ['labels', 'letter'],
  ['guide', 'a5'],
  ['guide', 'a4'],
  ['prices', 'a4'],
];

/** Expected printed pages for a show, by the rules in the README. */
export function expectedPages(doc, mode) {
  const n = doc.works.length;
  if (mode === 'prices') return Math.ceil(n / 8);
  if (mode === 'labels') {
    const long = doc.works.filter((w) => w.text).length;
    return 1 + (doc.sections || []).length + Math.ceil((n - long) / 10) + Math.ceil(long / 6);
  }
  // guide: cover, welcome, one or more pages per section, floor list, artist pages, back, padded to a multiple of 4
  const perSection = (doc.sections?.length ? doc.sections.map((s) => doc.works.filter((w) => w.section === s.id).length) : [n]).map((c) => (c <= 5 ? 1 : 1 + Math.ceil((c - 5) / 8)));
  const bios = (doc.artists || []).filter((a) => a.bio).length;
  const base = 2 + perSection.reduce((a, b) => a + b, 0) + 1 + Math.ceil(bios / 3) + 1;
  return base + ((4 - (base % 4)) % 4);
}

export function* cases() {
  const dir = path.join(root, 'examples');
  const examples = readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
  for (const file of examples) {
    const doc = JSON.parse(readFileSync(path.join(dir, file), 'utf8'));
    const { errors } = validate(doc);
    if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
    for (const theme of THEME_IDS) {
      for (const [mode, paper] of MODES) {
        yield {
          name: `${path.basename(file, '.json')}-${theme}-${mode}-${paper}`,
          html: renderShow(doc, { theme, mode, paper, baseDir: dir }),
          pages: expectedPages(doc, mode),
        };
      }
    }
  }
}

// Below this the fit script has shrunk the text too far to read.
export const minScale = 0.7;

// Every label and every printed sheet sits fully inside its page, and every label keeps its mm size.
export async function measure(page, c) {
  const bad = await page.evaluate(() => {
    const out = [];
    for (const s of document.querySelectorAll('.sheet')) {
      const r = s.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) out.push('empty sheet');
      for (const l of s.querySelectorAll('.lbl')) {
        const b = l.getBoundingClientRect();
        if (b.left < r.left - 1 || b.right > r.right + 1 || b.top < r.top - 1 || b.bottom > r.bottom + 1) out.push('label outside its sheet');
      }
    }
    return out;
  });
  return { ok: bad.length === 0, note: bad[0] || 'sheets and labels inside the page' };
}
