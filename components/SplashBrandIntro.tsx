import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import {
  SPLASH_FORM_DONE_MS,
  SPLASH_PIECES,
  SPLASH_VIEWBOX,
  SPLASH_WORD_DELAY,
  SPLASH_WORD_MS,
  splashReveal,
  type SplashPiece,
} from '../lib/brand/splashRibbonDraw';
import { font } from '../theme/fonts';

const LOGO_WIDTH = 132;
const LOGO_HEIGHT = Math.round((LOGO_WIDTH * SPLASH_VIEWBOX.height) / SPLASH_VIEWBOX.width);
const WORDMARK_COLOR = '#273573';
const SCALE_X = LOGO_WIDTH / SPLASH_VIEWBOX.width;
const SCALE_Y = LOGO_HEIGHT / SPLASH_VIEWBOX.height;

type Props = {
  onDone: () => void;
};

/**
 * Creates the ribbon the way the logo is drawn: each filled piece grows
 * inside its own viewBox window. The window is the same coordinate system
 * as the login logo, so Android paints every step (no mask, no opacity 0).
 */
export function SplashBrandIntro({ onDone }: Props) {
  const [elapsed, setElapsed] = useState(0);
  const [wordWidth, setWordWidth] = useState(0);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const next = now - start;
      if (next >= SPLASH_FORM_DONE_MS) {
        setElapsed(SPLASH_FORM_DONE_MS);
        return;
      }
      setElapsed(next);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const done = setTimeout(() => onDoneRef.current(), SPLASH_FORM_DONE_MS);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(done);
    };
  }, []);

  const word = splashReveal(elapsed, SPLASH_WORD_DELAY, SPLASH_WORD_MS);

  return (
    <View style={styles.stage} accessibilityRole="image" accessibilityLabel="OncoSmart">
      <View style={styles.mark} collapsable={false}>
        {SPLASH_PIECES.map((piece) => (
          <FormingPiece key={piece.id} piece={piece} elapsed={elapsed} />
        ))}
      </View>
      <View style={styles.wordSlot}>
        <Text
          accessible={false}
          style={[styles.wordmark, styles.wordMeasure]}
          onLayout={(event) => {
            const next = event.nativeEvent.layout.width;
            setWordWidth((current) => (Math.abs(current - next) < 0.5 ? current : next));
          }}
        >
          ONCOSMART
        </Text>
        <View style={[styles.wordClip, { width: Math.max(1, wordWidth * word) }]}>
          <Text style={[styles.wordmark, { width: Math.max(wordWidth, 1) }]}>ONCOSMART</Text>
        </View>
      </View>
    </View>
  );
}

function FormingPiece({ piece, elapsed }: { piece: SplashPiece; elapsed: number }) {
  const progress = splashReveal(elapsed, piece.delay, piece.duration);
  if (progress <= 0.008) return null;

  // The runner is a thin stroke. A moving window cuts through the body,
  // so the figure eases in whole once the ribbon is in place.
  const drawOn = piece.id !== 'runner';
  const shownW = drawOn && piece.axis === 'x' ? piece.frame.w * progress : piece.frame.w;
  const shownH = drawOn && piece.axis === 'y' ? piece.frame.h * progress : piece.frame.h;
  const width = Math.max(1, shownW * SCALE_X);
  const height = Math.max(1, shownH * SCALE_Y);
  const gradient = piece.gradient;
  const runnerScale = 0.88 + 0.12 * progress;

  return (
    <View
      pointerEvents="none"
      collapsable={false}
      style={{
        position: 'absolute',
        left: piece.frame.x * SCALE_X,
        top: piece.frame.y * SCALE_Y,
        width,
        height,
        opacity: drawOn ? 1 : progress,
        transform: drawOn ? undefined : [{ scale: runnerScale }],
      }}
    >
      <Svg
        width={width}
        height={height}
        viewBox={`${piece.frame.x} ${piece.frame.y} ${shownW} ${shownH}`}
        preserveAspectRatio="xMinYMin meet"
      >
        {gradient ? (
          <Defs>
            <LinearGradient
              id={gradient.id}
              x1={gradient.x1}
              y1={gradient.y1}
              x2={gradient.x2}
              y2={gradient.y2}
              gradientUnits="userSpaceOnUse"
            >
              {gradient.stops.map((stop) => (
                <Stop key={`${gradient.id}-${stop.offset}`} offset={stop.offset} stopColor={stop.color} />
              ))}
            </LinearGradient>
          </Defs>
        ) : null}
        <Path
          d={piece.d}
          fill={gradient ? `url(#${gradient.id})` : piece.fill}
          stroke={piece.stroke}
          strokeMiterlimit={10}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  mark: {
    width: LOGO_WIDTH,
    height: LOGO_HEIGHT,
    position: 'relative',
  },
  wordSlot: {
    marginTop: 11,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordClip: {
    overflow: 'hidden',
    height: 20,
    alignSelf: 'center',
  },
  wordmark: {
    height: 20,
    color: WORDMARK_COLOR,
    fontSize: 16,
    textAlign: 'center',
    textTransform: 'uppercase',
    includeFontPadding: false,
    ...font('bold'),
  },
  wordMeasure: {
    position: 'absolute',
    opacity: 0,
  },
});
