// Dimensions: centimetres and inches, converted both ways.
// Museum practice: height before width before depth, inches in eighths.

export const CM_PER_IN = 2.54;

const gcd = (a, b) => (b ? gcd(b, a % b) : a);

/** Inches as whole number and eighths: 23.622 -> "23 5/8". */
export function inchesText(inches) {
  const eighths = Math.round(inches * 8);
  const whole = Math.floor(eighths / 8);
  const rest = eighths % 8;
  if (!rest) return String(whole);
  const g = gcd(rest, 8);
  const frac = `${rest / g}/${8 / g}`;
  return whole ? `${whole} ${frac}` : frac;
}

/** Centimetres to one decimal, without a trailing .0: 29.70 -> "29.7", 60 -> "60". */
export function cmText(cm) {
  return String(Math.round(cm * 10) / 10);
}

/**
 * Format { h, w, d?, unit? } as { cm, inch, text }.
 * The unit is the unit of the input numbers ("cm" by default).
 */
export function formatSize(size) {
  const unit = size.unit === 'in' ? 'in' : 'cm';
  const parts = [size.h, size.w, size.d].filter((n) => typeof n === 'number');
  const cm = parts.map((n) => (unit === 'in' ? n * CM_PER_IN : n));
  const inch = parts.map((n) => (unit === 'in' ? n : n / CM_PER_IN));
  const out = { cm: `${cm.map(cmText).join(' × ')} cm`, inch: `${inch.map(inchesText).join(' × ')} in` };
  out.text = `${out.cm} (${out.inch})`;
  return out;
}
