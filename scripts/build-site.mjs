// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<mode>-<theme>.html  every example in every theme, in the example's own mode
//   site/shots/*.jpg                              screenshots of real labels, guide pages and sheets
//   site/art/sun-arc-1.svg                        the example painting shown in the hero frame
//   site/sitemap.xml                              the home page plus every example page
// Run: npm run site            (shots need Playwright and skill-kit; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderShow } from '../skills/exhibit-md/scripts/lib/render.mjs';
import { validate } from '../skills/exhibit-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/exhibit-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/exhibit-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
const artDir = path.join(site, 'art');
const tmpDir = path.join(root, '.cache', 'site-src');
const srcDir = path.join(root, 'examples');
rmSync(exDir, { recursive: true, force: true });
rmSync(shotDir, { recursive: true, force: true });
for (const d of [exDir, shotDir, artDir, tmpDir]) mkdirSync(d, { recursive: true });
copyFileSync(path.join(srcDir, 'art', 'sun-arc-1.svg'), path.join(artDir, 'sun-arc-1.svg'));

const examples = readdirSync(srcDir).filter((f) => f.endsWith('.json')).sort();
const docs = {};
for (const file of examples) {
  const name = path.basename(file, '.json');
  docs[name] = JSON.parse(readFileSync(path.join(srcDir, file), 'utf8'));
  const { errors } = validate(docs[name]);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
}

const pages = [];
const put = (dir, name, doc, opts) => {
  const out = path.join(dir, `${name}.html`);
  writeFileSync(out, renderShow(doc, { ...opts, baseDir: srcDir }));
  return out;
};
for (const [name, doc] of Object.entries(docs)) {
  const mode = doc.mode || 'labels';
  for (const theme of THEME_IDS) pages.push(put(exDir, `${name}-${mode}-${theme}`, doc, { theme, mode }));
}
// The first example in the two other modes, in the default theme.
const first = Object.keys(docs).find((n) => n === 'harbour-light');
for (const mode of ['guide', 'prices']) pages.push(put(exDir, `${first}-${mode}-wall`, docs[first], { theme: 'wall', mode }));
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`].concat(
  pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p)}</loc></url>`),
);
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { withBrowser } = await import('skill-kit');
  const jobs = []; // { file, selector, nth, out }
  const h = docs['harbour-light'];
  for (const theme of THEME_IDS) {
    const labels = put(tmpDir, `h-labels-${theme}`, h, { theme, mode: 'labels' });
    const guide = put(tmpDir, `h-guide-${theme}`, h, { theme, mode: 'guide' });
    jobs.push({ file: labels, selector: '.lbl-ext', nth: 0, out: `${theme}-label.jpg` });
    jobs.push({ file: guide, selector: '.sheet[data-kind="cover"]', nth: 0, out: `${theme}-guide.jpg` });
  }
  jobs.push({ file: path.join(tmpDir, 'h-labels-wall.html'), selector: '.sheet[data-kind="tomb"]', nth: 0, out: 'labels-sheet.jpg' });
  jobs.push({ file: path.join(tmpDir, 'h-labels-wall.html'), selector: '.sheet[data-kind="tw"]', nth: 0, out: 'title-wall.jpg' });
  jobs.push({ file: path.join(tmpDir, 'h-guide-wall.html'), selector: '.sheet[data-kind="sec"]', nth: 1, out: 'guide-page.jpg' });
  jobs.push({ file: put(tmpDir, 'fair-prices', docs['paper-fair'], { theme: 'fair', mode: 'prices' }), selector: '.sheet[data-kind="price"]', nth: 0, out: 'price-list.jpg' });
  await withBrowser(async ({ page, open }) => {
    let current = '';
    for (const j of jobs) {
      if (j.file !== current) {
        await open(j.file);
        current = j.file;
        const fit = await page.evaluate(() => document.documentElement.dataset.fit);
        if (fit !== 'ok') throw new Error(`${j.file}: the text does not fit the page`);
      }
      const el = (await page.$$(j.selector))[j.nth];
      if (!el) throw new Error(`${j.file}: no ${j.selector} #${j.nth}`);
      const box = await el.boundingBox();
      await el.screenshot({ path: path.join(shotDir, j.out), type: 'jpeg', quality: 88 });
      console.log(`shot site/shots/${j.out} ${Math.round(box.width * 2)}x${Math.round(box.height * 2)}`);
    }
  }, { viewport: { width: 1000, height: 1300 }, deviceScaleFactor: 2 });
}
