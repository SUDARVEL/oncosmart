import { memo, useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import {
  SPLASH_FORM_DONE_MS,
  SPLASH_PIECES,
  SPLASH_VIEWBOX,
  SPLASH_WORD_DELAY,
  SPLASH_WORD_MS,
  type SplashPiece,
} from '../lib/brand/splashRibbonDraw';
import { font } from '../theme/fonts';

const LOGO_WIDTH = 132;
const LOGO_HEIGHT = Math.round((LOGO_WIDTH * SPLASH_VIEWBOX.height) / SPLASH_VIEWBOX.width);
const WORDMARK_COLOR = '#273573';
const SCALE_X = LOGO_WIDTH / SPLASH_VIEWBOX.width;
const SCALE_Y = LOGO_HEIGHT / SPLASH_VIEWBOX.height;

/** Moves immediately and settles, so a new piece does not hesitate in the middle. */
const FORM_EASE = Easing.bezier(0.22, 0.8, 0.2, 1);

type Props = {
  onDone: () => void;
};

/**
 * Each ribbon piece is drawn once and cached. Only a clip window moves,
 * so the middle of the intro does not rebuild the logo on every frame.
 */
export function SplashBrandIntro({ onDone }: Props) {
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const done = setTimeout(() => onDoneRef.current(), SPLASH_FORM_DONE_MS);
    return () => clearTimeout(done);
  }, []);

  return (
    <View style={styles.stage} accessibilityRole="image" accessibilityLabel="OncoSmart">
      <View style={styles.mark} collapsable={false}>
        {SPLASH_PIECES.map((piece) => (
          <FormingPiece key={piece.id} piece={piece} />
        ))}
      </View>
      <FormingWord />
    </View>
  );
}

const PieceGraphic = memo(function PieceGraphic({
  piece,
  width,
  height,
}: {
  piece: SplashPiece;
  width: number;
  height: number;
}) {
  const gradient = piece.gradient;
  return (
    <View
      collapsable={false}
      renderToHardwareTextureAndroid
      style={{ width, height }}
    >
      <Svg
        width={width}
        height={height}
        viewBox={`${piece.frame.x} ${piece.frame.y} ${piece.frame.w} ${piece.frame.h}`}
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
});

function FormingPiece({ piece }: { piece: SplashPiece }) {
  const progress = useRef(new Animated.Value(0)).current;
  const fullW = piece.frame.w * SCALE_X;
  const fullH = piece.frame.h * SCALE_Y;

  useEffect(() => {
    const anim = Animated.timing(progress, {
      toValue: 1,
      delay: piece.delay,
      duration: piece.duration,
      easing: FORM_EASE,
      useNativeDriver: false,
      isInteraction: false,
    });
    anim.start();
    return () => anim.stop();
  }, [piece.delay, piece.duration, progress]);

  const revealed = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, piece.axis === 'x' ? fullW : fullH],
  });

  return (
    <Animated.View
      pointerEvents="none"
      collapsable={false}
      style={{
        position: 'absolute',
        left: piece.frame.x * SCALE_X,
        top: piece.frame.y * SCALE_Y,
        width: piece.axis === 'x' ? revealed : fullW,
        height: piece.axis === 'y' ? revealed : fullH,
        overflow: 'hidden',
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
      }}
    >
      <PieceGraphic piece={piece} width={fullW} height={fullH} />
    </Animated.View>
  );
}

function FormingWord() {
  const progress = useRef(new Animated.Value(0)).current;
  const [wordWidth, setWordWidth] = useState(0);

  useEffect(() => {
    const anim = Animated.timing(progress, {
      toValue: 1,
      delay: SPLASH_WORD_DELAY,
      duration: SPLASH_WORD_MS,
      easing: FORM_EASE,
      useNativeDriver: false,
      isInteraction: false,
    });
    anim.start();
    return () => anim.stop();
  }, [progress]);

  const revealed = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, Math.max(wordWidth, 1)],
  });

  return (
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
      <Animated.View style={[styles.wordClip, { width: revealed }]}>
        <Text style={[styles.wordmark, { width: Math.max(wordWidth, 1) }]}>ONCOSMART</Text>
      </Animated.View>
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
