/** One thick stroke of the Prairie background. */
export type PrairieStroke = {
  /** SVG path data. */
  d: string;
  width: number;
  /** How far toward `--field-tone` the stroke is, 35-100 (percent). */
  tone: number;
};

/** The artboard the strokes are drawn on; the SVG scales it to cover the page. */
export const PRAIRIE_VIEWBOX = { width: 1440, height: 900 } as const;

/**
 * The tuned look. Change a number to reshape the background: `seed` picks a
 * different arrangement, `drift` is how much each stroke wanders (low is
 * rain, high is prairie). Color, contrast and blur are CSS variables in
 * theme-prairie.css.
 */
export const PRAIRIE_FIELD = { seed: 4821, count: 14, weight: 140, drift: 130, angle: -8 } as const;

/** Strokes run this far past both sides so the blur never shows an end. */
const OVERSCAN = 420;
const SEGMENTS = 6;

/** Seeded random numbers (mulberry32): the same seed always gives the same field. */
function seededRandom(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A smooth curve through the points (Catmull-Rom, written as cubic beziers). */
function smoothPath(points: { x: number; y: number }[]): string {
  const at = (i: number) => points[Math.min(Math.max(i, 0), points.length - 1)];
  const pair = (x: number, y: number) => `${Math.round(x)} ${Math.round(y)}`;

  const curves = points.slice(1).map((end, i) => {
    const [before, start, after] = [at(i - 1), at(i), at(i + 2)];
    const c1 = pair(start.x + (end.x - before.x) / 6, start.y + (end.y - before.y) / 6);
    const c2 = pair(end.x - (after.x - start.x) / 6, end.y - (after.y - start.y) / 6);
    return `C ${c1} ${c2} ${pair(end.x, end.y)}`;
  });
  return [`M ${pair(points[0].x, points[0].y)}`, ...curves].join(" ");
}

/**
 * The strokes behind the Prairie themes. Seeded, not random, so the server
 * and every page load draw the same field.
 */
export function prairieStrokes({ seed, count, weight, drift }: typeof PRAIRIE_FIELD = PRAIRIE_FIELD): PrairieStroke[] {
  const random = seededRandom(seed);
  const { width, height } = PRAIRIE_VIEWBOX;
  const span = width + OVERSCAN * 2;

  return Array.from({ length: count }, (_, i) => {
    const row = ((i + 0.5) / count) * (height + drift * 1.2) - drift * 0.6;
    const y = row + (random() - 0.5) * (height / count) * 0.9;
    const points = Array.from({ length: SEGMENTS + 1 }, (_, k) => ({
      x: -OVERSCAN + (span * k) / SEGMENTS,
      y: y + (random() - 0.5) * 2 * drift,
    }));
    const tone = Math.round((0.35 + random() * 0.65) * 100);
    return { d: smoothPath(points), tone, width: Math.round(weight * (0.55 + random() * 0.9)) };
  });
}
