import { ONCOSMART_LOGO_XML } from './oncosmartLogoXml';

const logoPaths = [...ONCOSMART_LOGO_XML.matchAll(/<path\s+d="([^"]+)"/g)].map(
  (match) => match[1],
);

const [bluePath = '', pinkPath = '', tailPath = '', loopPath = '', runnerPath = ''] = logoPaths;

type Piece = {
  path: string;
  gradientId: string;
  x1: string;
  y1: string;
  x2: string;
  y2: string;
  stops: string;
};

const RIBBON: Piece[] = [
  {
    path: bluePath,
    gradientId: 'osSplashBlue',
    x1: '-17.7142',
    y1: '119.853',
    x2: '85.8516',
    y2: '51.5708',
    stops:
      '<stop stop-color="#006DA5"/><stop offset="0.3708" stop-color="#006CA4"/><stop offset="0.5044" stop-color="#0067A0"/><stop offset="0.5996" stop-color="#005F99"/><stop offset="0.6766" stop-color="#005490"/><stop offset="0.7418" stop-color="#004584"/><stop offset="0.7992" stop-color="#133376"/><stop offset="0.806" stop-color="#153074"/>',
  },
  {
    path: pinkPath,
    gradientId: 'osSplashPink',
    x1: '7.71386',
    y1: '27.2787',
    x2: '38.5009',
    y2: '81.4266',
    stops:
      '<stop stop-color="#AC0069"/><stop offset="0.5057" stop-color="#EC3990"/><stop offset="0.8139" stop-color="#EF5A9B"/><stop offset="1" stop-color="#F06CA2"/>',
  },
  {
    path: loopPath,
    gradientId: 'osSplashLoop',
    x1: '16.0028',
    y1: '11.1442',
    x2: '57.0965',
    y2: '11.1442',
    stops:
      '<stop stop-color="#D35D83"/><stop offset="0.2092" stop-color="#A14A85"/><stop offset="0.4094" stop-color="#7A3D86"/><stop offset="0.5935" stop-color="#5B3587"/><stop offset="0.7581" stop-color="#433088"/><stop offset="0.8972" stop-color="#322D89"/><stop offset="0.9941" stop-color="#2C2C8A"/>',
  },
  {
    path: tailPath,
    gradientId: 'osSplashTail',
    x1: '52.5434',
    y1: '116.31',
    x2: '72.7724',
    y2: '143.024',
    stops: '<stop stop-color="#EE478E"/><stop offset="0.9941" stop-color="#F179AB"/>',
  },
];

/** How many ribbon pieces exist before the runner. */
export const SPLASH_RIBBON_STEPS = RIBBON.length;

/**
 * One logo SVG, the same kind the login screen draws.
 * `ribbonSteps` 1–4 adds ribbon pieces. The runner is included after that.
 */
export function splashMarkXml(ribbonSteps: number, withRunner: boolean): string {
  const pieces = RIBBON.slice(0, Math.max(0, Math.min(RIBBON.length, ribbonSteps)));
  const paths = pieces
    .map((piece) => `<path d="${piece.path}" fill="url(#${piece.gradientId})"/>`)
    .join('');
  const defs = pieces
    .map(
      (piece) =>
        `<linearGradient id="${piece.gradientId}" x1="${piece.x1}" y1="${piece.y1}" x2="${piece.x2}" y2="${piece.y2}" gradientUnits="userSpaceOnUse">${piece.stops}</linearGradient>`,
    )
    .join('');
  const runner = withRunner
    ? `<path d="${runnerPath}" fill="white" stroke="black" stroke-miterlimit="10"/>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="82" height="159" viewBox="0 0 82 159" fill="none">${paths}${runner}<defs>${defs}</defs></svg>`;
}
