import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { font } from '../theme/fonts';
import { OncosmartLogo } from './OncosmartLogo';

/** Swiggy's splash: the lockup pops past full size, then settles with one bounce. */
const POP_FROM = 0.18;
const POP_PEAK = 1.14;
const POP_MS = 480;
const HOLD_MS = 1560;
const WORDMARK_COLOR = '#273573';

type Props = {
  onDone: () => void;
};

/**
 * Same entrance as the Swiggy splash: the ribbon and the ONCOSMART name
 * scale up past full size and bounce back. Both stay fully opaque so
 * Android keeps painting them.
 */
export function SplashBrandIntro({ onDone }: Props) {
  const { width: windowWidth } = useWindowDimensions();
  const logoWidth = Math.round(Math.min(Math.max(windowWidth * 0.42, 148), 196));
  // Nine bold capitals need more width than the ribbon. Size the word to itself
  // so the last letters are not clipped by the logo box.
  const wordSize = Math.max(20, Math.round(logoWidth / 6.9));
  const scale = useRef(new Animated.Value(POP_FROM)).current;
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const motion = Animated.sequence([
      Animated.timing(scale, {
        toValue: POP_PEAK,
        duration: POP_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
        isInteraction: false,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 4,
        tension: 120,
        useNativeDriver: true,
        isInteraction: false,
      }),
    ]);
    motion.start();
    const done = setTimeout(() => onDoneRef.current(), HOLD_MS);
    return () => {
      motion.stop();
      clearTimeout(done);
    };
  }, [scale]);

  return (
    <View style={styles.stage}>
      <Animated.View
        collapsable={false}
        renderToHardwareTextureAndroid
        style={[styles.lockup, { transform: [{ scale }] }]}
      >
        <View style={{ width: logoWidth, alignItems: 'center' }}>
          <OncosmartLogo width={logoWidth} showWordmark={false} />
        </View>
        <Text
          style={[
            styles.wordmark,
            {
              fontSize: wordSize,
              lineHeight: Math.round(wordSize * 1.25),
              marginTop: Math.round(wordSize * 0.4),
            },
          ]}
          allowFontScaling={false}
        >
          ONCOSMART
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockup: {
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  wordmark: {
    color: WORDMARK_COLOR,
    textAlign: 'center',
    textTransform: 'uppercase',
    includeFontPadding: false,
    ...font('bold'),
  },
});
