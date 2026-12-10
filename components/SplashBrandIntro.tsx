import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { SvgXml } from 'react-native-svg';

import {
  SPLASH_RIBBON_BLUE,
  SPLASH_RIBBON_LOOP,
  SPLASH_RIBBON_PINKLEFT,
  SPLASH_RIBBON_PINKTAIL,
  SPLASH_RIBBON_RUNNER,
} from '../lib/brand/splashRibbonLayers';
import { font } from '../theme/fonts';

const LOGO_WIDTH = 88;
const LOGO_ASPECT = 82 / 159;
const WORDMARK_COLOR = '#273573';

const MAN_FRAMES = [
  require('../assets/splash-intro/man-1.jpg'),
  require('../assets/splash-intro/man-2.jpg'),
  require('../assets/splash-intro/man-3.jpg'),
  require('../assets/splash-intro/man-4.jpg'),
] as const;

const WOMAN_FRAMES = [
  require('../assets/splash-intro/woman-1.jpg'),
  require('../assets/splash-intro/woman-2.jpg'),
  require('../assets/splash-intro/woman-3.jpg'),
  require('../assets/splash-intro/woman-4.jpg'),
] as const;

const WOMAN_STAND = require('../assets/splash-intro/woman-stand.jpg');

const FRAME_MS = 170;
const RUN_STEPS = 8;

const RIBBON_LAYERS = [
  { xml: SPLASH_RIBBON_PINKTAIL, delay: 0 },
  { xml: SPLASH_RIBBON_BLUE, delay: 90 },
  { xml: SPLASH_RIBBON_PINKLEFT, delay: 180 },
  { xml: SPLASH_RIBBON_LOOP, delay: 320 },
] as const;

type Props = {
  onDone: () => void;
};

function fade(value: Animated.Value, to: number, duration: number) {
  return new Promise<void>((resolve) => {
    Animated.timing(value, {
      toValue: to,
      duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => resolve());
  });
}

/**
 * Opening splash: the man runs, changes into the woman, she finishes,
 * the ribbon draws, then the logo eases in.
 */
export function SplashBrandIntro({ onDone }: Props) {
  const [manFrame, setManFrame] = useState(0);
  const [womanFrame, setWomanFrame] = useState(0);
  const manOpacity = useRef(new Animated.Value(1)).current;
  const womanOpacity = useRef(new Animated.Value(0)).current;
  const standOpacity = useRef(new Animated.Value(0)).current;
  const ribbonOpacity = useRef(RIBBON_LAYERS.map(() => new Animated.Value(0))).current;
  const runnerOpacity = useRef(new Animated.Value(0)).current;
  const wordOpacity = useRef(new Animated.Value(0)).current;
  const markScale = useRef(new Animated.Value(0.9)).current;
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    let cancelled = false;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const sleep = (ms: number) =>
      new Promise<void>((resolve) => {
        const timer = setTimeout(() => {
          timers.delete(timer);
          resolve();
        }, ms);
        timers.add(timer);
      });

    const play = async () => {
      for (let step = 0; step < RUN_STEPS; step += 1) {
        if (cancelled) return;
        setManFrame(step % MAN_FRAMES.length);
        await sleep(FRAME_MS);
      }
      if (cancelled) return;
      setWomanFrame(0);
      void fade(manOpacity, 0, 460);
      await fade(womanOpacity, 1, 460);
      for (let step = 0; step < RUN_STEPS; step += 1) {
        if (cancelled) return;
        setWomanFrame(step % WOMAN_FRAMES.length);
        await sleep(FRAME_MS);
      }
      if (cancelled) return;
      void fade(womanOpacity, 0, 520);
      await fade(standOpacity, 1, 520);
      await sleep(620);
      if (cancelled) return;
      void fade(standOpacity, 0, 380);
      void fade(markScale, 1, 900);
      await Promise.all(
        ribbonOpacity.map((value, index) =>
          sleep(RIBBON_LAYERS[index].delay).then(() => {
            if (cancelled) return;
            return fade(value, 1, 460);
          }),
        ),
      );
      if (cancelled) return;
      await fade(runnerOpacity, 1, 520);
      await fade(wordOpacity, 1, 420);
      await sleep(520);
      if (!cancelled) onDoneRef.current();
    };

    void play();
    return () => {
      cancelled = true;
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, [manOpacity, markScale, ribbonOpacity, runnerOpacity, standOpacity, womanOpacity, wordOpacity]);

  const logoHeight = Math.round(LOGO_WIDTH / LOGO_ASPECT);

  return (
    <View style={styles.stage} accessibilityRole="image" accessibilityLabel="OncoSmart">
      <View style={styles.figureSlot} pointerEvents="none">
        <Animated.View style={[styles.fill, { opacity: manOpacity }]}>
          <Image source={MAN_FRAMES[manFrame]} style={styles.figure} contentFit="contain" />
        </Animated.View>
        <Animated.View style={[styles.fill, { opacity: womanOpacity }]}>
          <Image source={WOMAN_FRAMES[womanFrame]} style={styles.figure} contentFit="contain" />
        </Animated.View>
        <Animated.View style={[styles.fill, { opacity: standOpacity }]}>
          <Image source={WOMAN_STAND} style={styles.figure} contentFit="contain" />
        </Animated.View>
      </View>

      <Animated.View style={[styles.mark, { height: logoHeight + 28, transform: [{ scale: markScale }] }]}>
        <View style={{ width: LOGO_WIDTH, height: logoHeight }}>
          {RIBBON_LAYERS.map((layer, index) => (
            <Animated.View key={layer.delay} style={[styles.fill, { opacity: ribbonOpacity[index] }]}>
              <SvgXml xml={layer.xml} width={LOGO_WIDTH} height={logoHeight} />
            </Animated.View>
          ))}
          <Animated.View style={[styles.fill, { opacity: runnerOpacity }]}>
            <SvgXml xml={SPLASH_RIBBON_RUNNER} width={LOGO_WIDTH} height={logoHeight} />
          </Animated.View>
        </View>
        <Animated.Text style={[styles.wordmark, { opacity: wordOpacity }]}>ONCOSMART</Animated.Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    width: 280,
    height: 340,
    alignItems: 'center',
    justifyContent: 'center',
  },
  figureSlot: {
    ...StyleSheet.absoluteFillObject,
  },
  fill: {
    ...StyleSheet.absoluteFillObject,
  },
  figure: {
    width: '100%',
    height: '100%',
  },
  mark: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  wordmark: {
    marginTop: 11,
    color: WORDMARK_COLOR,
    fontSize: 16,
    textAlign: 'center',
    textTransform: 'uppercase',
    includeFontPadding: false,
    ...font('bold'),
  },
});
