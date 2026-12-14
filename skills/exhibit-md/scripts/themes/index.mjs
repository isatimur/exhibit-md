// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import wall from './wall.mjs';
import salon from './salon.mjs';
import kunst from './kunst.mjs';
import noir from './noir.mjs';
import fair from './fair.mjs';

export const THEMES = Object.fromEntries([wall, salon, kunst, noir, fair].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'wall';
