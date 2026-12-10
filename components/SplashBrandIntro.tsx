import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text } from 'react-native';

import { OncosmartLogo } from './OncosmartLogo';
import { font } from '../theme/fonts';

const LOGO_WIDTH = 132;
const WORDMARK_COLOR = '#273573';

/** Full logo is on screen the whole time. Scale runs on the UI thread. */
const MARK_FROM = 0.82;
const MARK_PEAK = 1.045;
const SETTLE_MS = 1480;

type Props = {
  onDone: () => void;
};

/**
 * The splash used by the apps in the trending set: one centered lockup
 * that scales into place and settles, then the name comes up under it.
 * The ribbon is the same graphic as login, drawn once, so it stays smooth.
 */
export function SplashBrandIntro({ onDone }: Props) {
  const markScale = useRef(new Animated.Value(MARK_FROM)).current;
  const word = useRef(new Animated.Value(0)).current;
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const motion = Animated.parallel([
      Animated.sequence([
        Animated.timing(markScale, {
          toValue: MARK_PEAK,
          duration: 460,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
          isInteraction: false,
        }),
        Animated.spring(markScale, {
          toValue: 1,
          friction: 6,
          tension: 120,
          useNativeDriver: true,
          isInteraction: false,
        }),
      ]),
      Animated.timing(word, {
        toValue: 1,
        duration: 420,
        delay: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
        isInteraction: false,
      }),
    ]);
    motion.start();
    const done = setTimeout(() => onDoneRef.current(), SETTLE_MS);
    return () => {
      motion.stop();
      clearTimeout(done);
    };
  }, [markScale, word]);

  return (
    <Animated.View style={styles.stage}>
      <Animated.View
        collapsable={false}
        renderToHardwareTextureAndroid
        style={{ width: LOGO_WIDTH, alignItems: 'center', transform: [{ scale: markScale }] }}
      >
        <OncosmartLogo width={LOGO_WIDTH} showWordmark={false} />
      </Animated.View>
      <Animated.Text
        style={[
          styles.wordmark,
          {
            opacity: word,
            transform: [
              {
                translateY: word.interpolate({
                  inputRange: [0, 1],
                  outputRange: [10, 0],
                }),
              },
            ],
          },
        ]}
      >
        ONCOSMART
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: {
    marginTop: 11,
    height: 20,
    color: WORDMARK_COLOR,
    fontSize: 16,
    textAlign: 'center',
    textTransform: 'uppercase',
    includeFontPadding: false,
    ...font('bold'),
  },
});
