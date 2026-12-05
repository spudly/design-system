/**
 * Shared WCAG color math for the theme/widget contrast tests
 * (#979 tranche 4): hex channel decoding, relative luminance,
 * contrast ratio, and RGB distance — the helpers the accent,
 * background, status-message, and progress-track suites each
 * carried a copy of.
 */

/** Decode a "#rrggbb" hex color to its [r, g, b] channels. */
export function rgb(hex: string): [number, number, number] {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
  return [r ?? 0, g ?? 0, b ?? 0];
}

/** WCAG relative luminance of a "#rrggbb" hex color. */
function luminance(hex: string): number {
  const [r, g, b] = rgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

/** WCAG contrast ratio between two "#rrggbb" hex colors. */
export function contrast(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((l1 ?? 0) + 0.05) / ((l2 ?? 0) + 0.05);
}

/** Euclidean distance between two "#rrggbb" hex colors in RGB space. */
export function colorDistance(a: string, b: string): number {
  const ca = rgb(a);
  const cb = rgb(b);
  return Math.hypot(ca[0] - cb[0], ca[1] - cb[1], ca[2] - cb[2]);
}
