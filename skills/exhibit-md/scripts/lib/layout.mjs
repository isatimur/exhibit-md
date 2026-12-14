// Page arithmetic shared by the renderer and the docs: how many labels fit on a
// sheet, how many entries fit on a guide page. Fixed numbers keep print output
// predictable: a show always gives the same pages on every paper.

export const TOMB = { w: 85, h: 50, cols: 2, rows: 5 }; // small tombstone label, mm
export const EXT = { w: 90, h: 80, cols: 2, rows: 3 }; // extended label, mm
export const TOMB_PER_SHEET = TOMB.cols * TOMB.rows;
export const EXT_PER_SHEET = EXT.cols * EXT.rows;
export const GUIDE_FIRST = 5; // works on a section's first guide page (the intro takes room)
export const GUIDE_REST = 8; // works on each later page of that section
export const BIOS_PER_PAGE = 3;
export const ROWS_PER_PAGE = 8; // price list rows per page

export const chunks = (list, size) => {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
};

/** First page holds `first` items, every later page holds `rest`. An empty list still gives one page. */
export function chunksFirstRest(list, first, rest) {
  if (list.length <= first) return [list];
  return [list.slice(0, first), ...chunks(list.slice(first), rest)];
}

/**
 * Number the works in walking order: by section, then by the order in the file.
 * Returns [{ ...work, n, born }] sorted by n.
 */
export function numberedWorks(doc) {
  const sections = doc.sections || [];
  const rank = (w) => (sections.length ? sections.findIndex((s) => s.id === w.section) : 0);
  const born = new Map((doc.artists || []).map((a) => [a.name, a.born]));
  return doc.works
    .map((w, i) => ({ w, i }))
    .sort((a, b) => rank(a.w) - rank(b.w) || a.i - b.i)
    .map(({ w }, idx) => ({ ...w, n: idx + 1, born: born.get(w.artist) }));
}

/** Works grouped by section: [{ section, works }]. With no sections: one group with section null. */
export function groupWorks(doc, works = numberedWorks(doc)) {
  const sections = doc.sections || [];
  if (!sections.length) return [{ section: null, works }];
  return sections.map((section) => ({ section, works: works.filter((w) => w.section === section.id) }));
}

/** Pages of a guide: cover, welcome, sections, floor list, artists, notes (to a multiple of 4), back. */
export function guidePlan(doc) {
  const groups = groupWorks(doc);
  const sectionPages = groups.map((g) => chunksFirstRest(g.works, GUIDE_FIRST, GUIDE_REST).length);
  const bios = (doc.artists || []).filter((a) => a.bio).length;
  const artistPages = Math.ceil(bios / BIOS_PER_PAGE);
  const fixed = 1 + 1 + sectionPages.reduce((a, b) => a + b, 0) + 1 + artistPages + 1;
  const notes = (4 - (fixed % 4)) % 4;
  return { sectionPages, artistPages, notes, total: fixed + notes };
}

/** Page counts per mode. */
export function pageCount(doc, mode) {
  const works = doc.works;
  if (mode === 'labels') {
    const ext = works.filter((w) => w.text).length;
    const tomb = works.length - ext;
    return 1 + (doc.sections || []).length + Math.ceil(tomb / TOMB_PER_SHEET) + Math.ceil(ext / EXT_PER_SHEET);
  }
  if (mode === 'guide') return guidePlan(doc).total;
  return Math.ceil(works.length / ROWS_PER_PAGE);
}
