import { useEffect, useRef } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import { SvgXml } from 'react-native-svg';

import {
  SPLASH_BLUE_XML,
  SPLASH_LOOP_XML,
  SPLASH_PINK_XML,
  SPLASH_RUNNER_XML,
  SPLASH_TAIL_XML,
} from '../lib/brand/splashRibbonDraw';
import { font } from '../theme/fonts';

const LOGO_WIDTH = 132;
const LOGO_HEIGHT = Math.round((LOGO_WIDTH * 159) / 82);
const WORDMARK_COLOR = '#273573';
const HOLD_MS = 640;
const NATIVE_DRIVER = Platform.OS !== 'web';

const LAYERS = [
  { xml: SPLASH_BLUE_XML, delay: 0, duration: 680 },
  { xml: SPLASH_PINK_XML, delay: 260, duration: 640 },
  { xml: SPLASH_LOOP_XML, delay: 560, duration: 620 },
  { xml: SPLASH_TAIL_XML, delay: 920, duration: 600 },
  { xml: SPLASH_RUNNER_XML, delay: 1240, duration: 520 },
] as const;

type Props = {
  onDone: () => void;
};

function riseStyle(value: Animated.Value) {
  return {
    opacity: value,
    transform: [
      {
        translateY: value.interpolate({
          inputRange: [0, 1],
          outputRange: [18, 0],
        }),
      },
      {
        scale: value.interpolate({
          inputRange: [0, 1],
          outputRange: [0.92, 1],
        }),
      },
    ],
  };
}

/**
 * Ribbon pieces fade and rise on plain views. SVG masks stay blank on Android.
 */
export function SplashBrandIntro({ onDone }: Props) {
  const layers = useRef(LAYERS.map(() => new Animated.Value(0))).current;
  const word = useRef(new Animated.Value(0)).current;
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    let cancelled = false;
    let hold: ReturnType<typeof setTimeout> | undefined;
    const finish = () => {
      hold = setTimeout(() => {
        if (!cancelled) onDoneRef.current();
      }, HOLD_MS);
    };
    const showAll = () => {
      layers.forEach((value) => value.setValue(1));
      word.setValue(1);
      finish();
    };

    const animation = Animated.parallel([
      ...layers.map((value, index) =>
        Animated.sequence([
          Animated.delay(LAYERS[index].delay),
          Animated.timing(value, {
            toValue: 1,
            duration: LAYERS[index].duration,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: NATIVE_DRIVER,
          }),
        ]),
      ),
      Animated.sequence([
        Animated.delay(1560),
        Animated.timing(word, {
          toValue: 1,
          duration: 460,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: NATIVE_DRIVER,
        }),
      ]),
    ]);

    animation.start(({ finished }) => {
      if (finished) finish();
    });

    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduce) => {
        if (!cancelled && reduce) {
          animation.stop();
          showAll();
        }
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
      animation.stop();
      if (hold) clearTimeout(hold);
    };
  }, [layers, word]);

  return (
    <View style={styles.stage} accessibilityRole="image" accessibilityLabel="OncoSmart">
      <View style={{ width: LOGO_WIDTH, height: LOGO_HEIGHT }}>
        {LAYERS.map((layer, index) => (
          <Animated.View
            key={layer.delay}
            pointerEvents="none"
            style={[styles.layer, riseStyle(layers[index])]}
          >
            <SvgXml xml={layer.xml} width={LOGO_WIDTH} height={LOGO_HEIGHT} />
          </Animated.View>
        ))}
      </View>
      <Animated.Text style={[styles.wordmark, riseStyle(word)]}>ONCOSMART</Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  layer: {
    ...StyleSheet.absoluteFillObject,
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
