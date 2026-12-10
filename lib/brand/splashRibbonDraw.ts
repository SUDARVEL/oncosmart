import { ONCOSMART_LOGO_XML } from './oncosmartLogoXml';

/**
 * Center of the ribbon, tail tip → left band → loop → blue side → right tail.
 * Stroke width 26 along this line covers the filled logo (viewBox 82×159).
 * Length measured from this polyline: 369.52.
 */
export const SPLASH_SPINE: readonly (readonly [number, number])[] = [
  [12.9, 156], [12.1, 152], [12.6, 148], [13.9, 144], [15.5, 140],
  [17.9, 136], [20.6, 132], [23.4, 128], [26.1, 124], [28.9, 120],
  [31.6, 116], [34.4, 112], [36.9, 108], [30, 100], [25.1, 96],
  [24.6, 88], [24.4, 80], [21.9, 76], [19.6, 72], [17.2, 68],
  [15.1, 64], [13.2, 60], [11.8, 56], [10.5, 52], [9.8, 48],
  [9.2, 44], [9.1, 40], [9.5, 32], [10, 28], [10.9, 24],
  [12, 18], [18, 12], [28, 6], [36, 3], [46, 4],
  [54, 8], [60, 16], [63, 24], [63, 28], [63.5, 32],
  [63.9, 36], [63.8, 40], [63.8, 44], [63.4, 48], [62.6, 52],
  [61.6, 56], [60.4, 60], [58.9, 64], [57.4, 68], [55.6, 72],
  [54, 76], [52.1, 80], [50.2, 84], [48.2, 88], [46.2, 92],
  [44.1, 96], [42, 104], [50, 112], [55.4, 112], [55.6, 116],
  [56, 120], [57.4, 124], [60.5, 128], [63.5, 132], [66.4, 136],
  [68.6, 140], [70.4, 144], [71.8, 148], [72.5, 152], [72.2, 156],
];

export const SPLASH_SPINE_D = SPLASH_SPINE.map(
  ([x, y], index) => `${index === 0 ? 'M' : 'L'}${x} ${y}`,
).join(' ');

/** Slightly longer than the polyline so the first frame is fully hidden. */
export const SPLASH_SPINE_LENGTH = 372;
export const SPLASH_SPINE_WIDTH = 26;

const logoPaths = [...ONCOSMART_LOGO_XML.matchAll(/<path\s+d="([^"]+)"/g)].map(
  (match) => match[1],
);

/** Blue body, left pink band, right pink tail, top loop, then the runner. */
export const SPLASH_LOGO_PATHS = logoPaths.slice(0, 4);
export const SPLASH_RUNNER_PATH = logoPaths[4] ?? '';
