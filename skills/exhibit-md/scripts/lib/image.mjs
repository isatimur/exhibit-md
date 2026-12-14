// Embed a work's image into the HTML as a data URI, so the output is one file.
// The image tag only ever shows the file; an SVG inside <img> cannot run scripts.

import fs from 'node:fs';
import path from 'node:path';

export const IMAGE_TYPES = {
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};
export const MAX_IMAGE_BYTES = 6 * 1024 * 1024;

/** The MIME type for a file name the engine will embed, or undefined. */
export function imageTypeOf(ref) {
  return IMAGE_TYPES[path.extname(String(ref)).toLowerCase()];
}

/** A loader with a cache: the same file is read once, however many pages use it. */
export function imageLoader(baseDir) {
  const cache = new Map();
  return (ref) => {
    if (!ref) return '';
    if (cache.has(ref)) return cache.get(ref);
    const type = imageTypeOf(ref);
    if (!type) throw new Error(`image "${ref}" must be .svg, .png, .jpg, .webp or .gif`);
    if (!baseDir) throw new Error(`image "${ref}" needs a base folder; render from a file so the path can resolve`);
    const file = path.resolve(baseDir, ref);
    let buf;
    try {
      buf = fs.readFileSync(file);
    } catch (e) {
      throw new Error(`cannot read image "${ref}" (looked for ${file}): ${e.code === 'ENOENT' ? 'no such file' : e.message}. Paths are relative to the JSON file.`);
    }
    if (buf.length > MAX_IMAGE_BYTES) throw new Error(`image "${ref}" is ${(buf.length / 1048576).toFixed(1)} MB; the limit is 6 MB. Resize it first.`);
    const uri = `data:${type};base64,${buf.toString('base64')}`;
    cache.set(ref, uri);
    return uri;
  };
}
