// Paper sizes in millimetres, portrait.

export const PAPERS = {
  a5: { w: 148, h: 210, label: 'A5' },
  a4: { w: 210, h: 297, label: 'A4' },
  letter: { w: 215.9, h: 279.4, label: 'US Letter' },
};
export const PAPER_IDS = Object.keys(PAPERS);

/** Modes: what the engine prints. Labels need a full sheet, so A5 is not allowed there. */
export const MODES = {
  labels: { papers: ['a4', 'letter'], default: 'a4', label: 'wall labels' },
  guide: { papers: ['a5', 'a4', 'letter'], default: 'a5', label: 'gallery guide' },
  prices: { papers: ['a5', 'a4', 'letter'], default: 'a4', label: 'price list' },
};
export const MODE_IDS = Object.keys(MODES);
export const DEFAULT_MODE = 'labels';
