import { ONCOSMART_LOGO_XML } from './oncosmartLogoXml';

const logoPaths = [...ONCOSMART_LOGO_XML.matchAll(/<path\s+d="([^"]+)"/g)].map(
  (match) => match[1],
);

const [bluePath = '', pinkPath = '', tailPath = '', loopPath = '', runnerPath = ''] = logoPaths;

export const SPLASH_VIEWBOX = { width: 82, height: 159 } as const;

export type SplashFrame = { x: number; y: number; w: number; h: number };

type SplashStop = { offset: string; color: string };

export type SplashGradient = {
  id: string;
  x1: string;
  y1: string;
  x2: string;
  y2: string;
  stops: SplashStop[];
};

export type SplashPiece = {
  id: 'blue' | 'pink' | 'tail' | 'loop' | 'runner';
  d: string;
  /** Region of the logo viewBox this piece is created inside. */
  frame: SplashFrame;
  /** The frame grows along this axis, so the shape is drawn on rather than popped in. */
  axis: 'x' | 'y';
  delay: number;
  duration: number;
  gradient?: SplashGradient;
  fill?: string;
  stroke?: string;
};

/**
 * Paint order matches the source logo.
 * Delays follow how the mark is created: loop, left blue, inner pink, right tail, runner.
 */
export const SPLASH_PIECES: SplashPiece[] = [
  {
    id: 'blue',
    d: bluePath,
    frame: { x: 0, y: 3, w: 75, h: 156 },
    axis: 'y',
    delay: 260,
    duration: 1080,
    gradient: {
      id: 'osSplashBlue',
      x1: '-17.7142',
      y1: '119.853',
      x2: '85.8516',
      y2: '51.5708',
      stops: [
        { offset: '0', color: '#006DA5' },
        { offset: '0.3708', color: '#006CA4' },
        { offset: '0.5044', color: '#0067A0' },
        { offset: '0.5996', color: '#005F99' },
        { offset: '0.6766', color: '#005490' },
        { offset: '0.7418', color: '#004584' },
        { offset: '0.7992', color: '#133376' },
        { offset: '0.806', color: '#153074' },
      ],
    },
  },
  {
    id: 'pink',
    d: pinkPath,
    frame: { x: 0, y: 2.5, w: 40.5, h: 102 },
    axis: 'y',
    delay: 560,
    duration: 960,
    gradient: {
      id: 'osSplashPink',
      x1: '7.71386',
      y1: '27.2787',
      x2: '38.5009',
      y2: '81.4266',
      stops: [
        { offset: '0', color: '#AC0069' },
        { offset: '0.5057', color: '#EC3990' },
        { offset: '0.8139', color: '#EF5A9B' },
        { offset: '1', color: '#F06CA2' },
      ],
    },
  },
  {
    id: 'tail',
    d: tailPath,
    frame: { x: 42, y: 103, w: 40, h: 56 },
    axis: 'y',
    delay: 920,
    duration: 860,
    gradient: {
      id: 'osSplashTail',
      x1: '52.5434',
      y1: '116.31',
      x2: '72.7724',
      y2: '143.024',
      stops: [
        { offset: '0', color: '#EE478E' },
        { offset: '0.9941', color: '#F179AB' },
      ],
    },
  },
  {
    id: 'loop',
    d: loopPath,
    frame: { x: 15, y: 0, w: 44, h: 23.5 },
    axis: 'x',
    delay: 40,
    duration: 680,
    gradient: {
      id: 'osSplashLoop',
      x1: '16.0028',
      y1: '11.1442',
      x2: '57.0965',
      y2: '11.1442',
      stops: [
        { offset: '0', color: '#D35D83' },
        { offset: '0.2092', color: '#A14A85' },
        { offset: '0.4094', color: '#7A3D86' },
        { offset: '0.5935', color: '#5B3587' },
        { offset: '0.7581', color: '#433088' },
        { offset: '0.8972', color: '#322D89' },
        { offset: '0.9941', color: '#2C2C8A' },
      ],
    },
  },
  {
    id: 'runner',
    d: runnerPath,
    frame: { x: 9.5, y: 42.5, w: 52.5, h: 100 },
    axis: 'y',
    delay: 1480,
    duration: 760,
    fill: 'white',
    stroke: 'black',
  },
];

export const SPLASH_WORD_DELAY = 2060;
export const SPLASH_WORD_MS = 560;
/** Hold the finished mark briefly, then leave the splash. */
export const SPLASH_FORM_DONE_MS = 3080;

/** Ease used while each piece is drawn on. */
export function splashReveal(elapsed: number, delay: number, duration: number): number {
  if (elapsed <= delay || duration <= 0) return 0;
  const t = Math.min(1, (elapsed - delay) / duration);
  return t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
}
