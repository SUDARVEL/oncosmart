import { ONCOSMART_LOGO_XML } from './oncosmartLogoXml';

const logoPaths = [...ONCOSMART_LOGO_XML.matchAll(/<path\s+d="([^"]+)"/g)].map(
  (match) => match[1],
);

const [bluePath, pinkPath, tailPath, loopPath, runnerPath] = logoPaths;

function ribbonLayer(
  path: string,
  gradientId: string,
  x1: string,
  y1: string,
  x2: string,
  y2: string,
  stops: string,
) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="82" height="159" viewBox="0 0 82 159" fill="none"><path d="${path}" fill="url(#${gradientId})"/><defs><linearGradient id="${gradientId}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" gradientUnits="userSpaceOnUse">${stops}</linearGradient></defs></svg>`;
}

/**
 * Each piece is its own SVG with its own gradient id.
 * Phones paint these the same way as the login logo. A shared mask does not.
 */
export const SPLASH_BLUE_XML = ribbonLayer(
  bluePath ?? '',
  'osSplashBlue',
  '-17.7142',
  '119.853',
  '85.8516',
  '51.5708',
  '<stop stop-color="#006DA5"/><stop offset="0.3708" stop-color="#006CA4"/><stop offset="0.5044" stop-color="#0067A0"/><stop offset="0.5996" stop-color="#005F99"/><stop offset="0.6766" stop-color="#005490"/><stop offset="0.7418" stop-color="#004584"/><stop offset="0.7992" stop-color="#133376"/><stop offset="0.806" stop-color="#153074"/>',
);

export const SPLASH_PINK_XML = ribbonLayer(
  pinkPath ?? '',
  'osSplashPink',
  '7.71386',
  '27.2787',
  '38.5009',
  '81.4266',
  '<stop stop-color="#AC0069"/><stop offset="0.5057" stop-color="#EC3990"/><stop offset="0.8139" stop-color="#EF5A9B"/><stop offset="1" stop-color="#F06CA2"/>',
);

export const SPLASH_TAIL_XML = ribbonLayer(
  tailPath ?? '',
  'osSplashTail',
  '52.5434',
  '116.31',
  '72.7724',
  '143.024',
  '<stop stop-color="#EE478E"/><stop offset="0.9941" stop-color="#F179AB"/>',
);

export const SPLASH_LOOP_XML = ribbonLayer(
  loopPath ?? '',
  'osSplashLoop',
  '16.0028',
  '11.1442',
  '57.0965',
  '11.1442',
  '<stop stop-color="#D35D83"/><stop offset="0.2092" stop-color="#A14A85"/><stop offset="0.4094" stop-color="#7A3D86"/><stop offset="0.5935" stop-color="#5B3587"/><stop offset="0.7581" stop-color="#433088"/><stop offset="0.8972" stop-color="#322D89"/><stop offset="0.9941" stop-color="#2C2C8A"/>',
);

export const SPLASH_RUNNER_XML = `<svg xmlns="http://www.w3.org/2000/svg" width="82" height="159" viewBox="0 0 82 159" fill="none"><path d="${runnerPath ?? ''}" fill="white" stroke="black" stroke-miterlimit="10"/></svg>`;
