// Validate a show document. Zero dependencies: this mirrors schema/exhibit-md.schema.json,
// and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS, MODE_IDS, MODES } from './papers.mjs';
import { charCount } from './text.mjs';
import { imageTypeOf } from './image.mjs';

export const LIMITS = { title: 120, subtitle: 160, dates: 80, venue: 120, address: 160, hours: 160, curator: 120, intro: 1600 };
export const SECTION_LIMITS = { id: 40, title: 100, room: 60, intro: 900 };
export const ARTIST_LIMITS = { name: 100, born: 40, bio: 700 };
export const WORK_LIMITS = { artist: 100, title: 160, year: 40, medium: 160, credit: 200, text: 800, image: 240, price: 60, section: 40 };
export const MAX_ITEMS = { sections: 12, artists: 60, works: 200 };
export const REQUIRED = ['title', 'dates', 'venue', 'works'];
export const WORK_REQUIRED = ['artist', 'title', 'year', 'medium'];
export const STATUSES = ['available', 'reserved', 'sold'];
export const UNITS = ['cm', 'in'];

const FIELDS = ['$schema', 'title', 'subtitle', 'dates', 'venue', 'address', 'hours', 'curator', 'intro', 'sections', 'artists', 'works', 'theme', 'paper', 'mode', 'lang'];
const SECTION_FIELDS = ['id', 'title', 'room', 'intro'];
const ARTIST_FIELDS = ['name', 'born', 'bio'];
const WORK_FIELDS = ['artist', 'title', 'year', 'medium', 'size', 'credit', 'text', 'image', 'price', 'status', 'section'];
const SIZE_FIELDS = ['h', 'w', 'd', 'unit'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
export const ID_PATTERN = '^[a-z0-9][a-z0-9-]*$';
const ID = new RegExp(ID_PATTERN);

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const nonEmpty = (v) => typeof v === 'string' && v.trim() !== '';

function checkText(errors, where, obj, limits, required = []) {
  for (const [key, max] of Object.entries(limits)) {
    const v = obj[key];
    if (v === undefined) continue;
    if (typeof v !== 'string') errors.push(`${where}"${key}" must be text`);
    else if (charCount(v) > max) errors.push(`${where}"${key}" has ${charCount(v)} characters; the limit is ${max}`);
  }
  for (const key of required) if (!nonEmpty(obj[key])) errors.push(`${where}"${key}" is required and must be non-empty text`);
}

function unknown(errors, where, obj, allowed) {
  for (const key of Object.keys(obj)) if (!allowed.includes(key)) errors.push(`${where}unknown field "${key}" (allowed: ${allowed.join(', ')})`);
}

function checkSize(errors, where, size) {
  if (!isObj(size)) return void errors.push(`${where}"size" must be an object like { "h": 60, "w": 80, "unit": "cm" }`);
  unknown(errors, `${where}size: `, size, SIZE_FIELDS);
  for (const k of ['h', 'w', 'd']) {
    const v = size[k];
    if (v === undefined) continue;
    if (typeof v !== 'number' || !Number.isFinite(v) || v <= 0 || v > 5000) errors.push(`${where}size "${k}" must be a number above 0 and up to 5000`);
  }
  if (typeof size.h !== 'number' || typeof size.w !== 'number') errors.push(`${where}"size" needs "h" (height) and "w" (width)`);
  if (size.unit !== undefined && !UNITS.includes(size.unit)) errors.push(`${where}size "unit" is "${size.unit}"; use cm or in`);
}

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!isObj(doc)) return { errors: ['the file must hold one JSON object'], warnings };
  unknown(errors, '', doc, FIELDS);
  checkText(errors, '', doc, LIMITS, ['title', 'dates', 'venue']);
  for (const key of ['$schema', 'theme', 'paper', 'mode', 'lang']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'string') errors.push(`"${key}" must be text`);
  }
  if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) errors.push(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (typeof doc.paper === 'string' && !PAPER_IDS.includes(doc.paper)) errors.push(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (typeof doc.mode === 'string' && !MODE_IDS.includes(doc.mode)) errors.push(`"mode" is "${doc.mode}"; use one of: ${MODE_IDS.join(', ')}`);
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);
  if (typeof doc.mode === 'string' && typeof doc.paper === 'string' && MODES[doc.mode] && PAPER_IDS.includes(doc.paper) && !MODES[doc.mode].papers.includes(doc.paper)) {
    errors.push(`mode "${doc.mode}" prints on ${MODES[doc.mode].papers.join(', ')}; "paper" is "${doc.paper}"`);
  }

  // sections
  const sectionIds = new Set();
  if (doc.sections !== undefined) {
    if (!Array.isArray(doc.sections)) errors.push('"sections" must be a list');
    else {
      if (doc.sections.length > MAX_ITEMS.sections) errors.push(`"sections" has ${doc.sections.length} items; the limit is ${MAX_ITEMS.sections}`);
      doc.sections.forEach((s, i) => {
        const where = `sections[${i}]: `;
        if (!isObj(s)) return void errors.push(`${where}must be an object`);
        unknown(errors, where, s, SECTION_FIELDS);
        checkText(errors, where, s, SECTION_LIMITS, ['id', 'title']);
        if (typeof s.id === 'string') {
          if (!ID.test(s.id)) errors.push(`${where}"id" is "${s.id}"; use lowercase letters, digits and hyphens, such as "room-1"`);
          if (sectionIds.has(s.id)) errors.push(`${where}"id" "${s.id}" is used twice`);
          sectionIds.add(s.id);
        }
      });
    }
  }

  // artists
  const artistNames = new Set();
  if (doc.artists !== undefined) {
    if (!Array.isArray(doc.artists)) errors.push('"artists" must be a list');
    else {
      if (doc.artists.length > MAX_ITEMS.artists) errors.push(`"artists" has ${doc.artists.length} items; the limit is ${MAX_ITEMS.artists}`);
      doc.artists.forEach((a, i) => {
        const where = `artists[${i}]: `;
        if (!isObj(a)) return void errors.push(`${where}must be an object`);
        unknown(errors, where, a, ARTIST_FIELDS);
        checkText(errors, where, a, ARTIST_LIMITS, ['name']);
        if (typeof a.name === 'string') {
          if (artistNames.has(a.name)) errors.push(`${where}"name" "${a.name}" is used twice`);
          artistNames.add(a.name);
        }
      });
    }
  }

  // works
  const hasSections = Array.isArray(doc.sections) && doc.sections.length > 0;
  if (!Array.isArray(doc.works)) errors.push('"works" is required and must be a list');
  else {
    if (doc.works.length === 0) errors.push('"works" needs at least one work');
    if (doc.works.length > MAX_ITEMS.works) errors.push(`"works" has ${doc.works.length} items; the limit is ${MAX_ITEMS.works}`);
    const unlisted = new Set();
    let priced = 0;
    doc.works.forEach((w, i) => {
      const where = `works[${i}]: `;
      if (!isObj(w)) return void errors.push(`${where}must be an object`);
      unknown(errors, where, w, WORK_FIELDS);
      checkText(errors, where, w, WORK_LIMITS, WORK_REQUIRED);
      if (w.size !== undefined) checkSize(errors, where, w.size);
      if (w.status !== undefined && !STATUSES.includes(w.status)) errors.push(`${where}"status" is "${w.status}"; use one of: ${STATUSES.join(', ')}`);
      if (typeof w.image === 'string' && w.image && !imageTypeOf(w.image)) errors.push(`${where}"image" must end in .svg, .png, .jpg, .jpeg, .webp or .gif`);
      if (hasSections) {
        if (!nonEmpty(w.section)) errors.push(`${where}"section" is required when the show has sections; use one of: ${[...sectionIds].join(', ')}`);
        else if (!sectionIds.has(w.section)) errors.push(`${where}"section" is "${w.section}"; use one of: ${[...sectionIds].join(', ')}`);
      } else if (w.section !== undefined) errors.push(`${where}"section" needs a "sections" list in the show`);
      if (w.price || w.status) priced++;
      if (doc.artists && typeof w.artist === 'string' && !artistNames.has(w.artist)) unlisted.add(w.artist);
    });
    for (const name of unlisted) warnings.push(`works use the artist "${name}", who is not in "artists"; the guide prints no biography for them`);
    if (doc.mode === 'prices' && doc.works.length && priced === 0) warnings.push('the price list has no "price" or "status" on any work');
  }
  return { errors, warnings };
}
