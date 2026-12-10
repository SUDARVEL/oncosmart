import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { SPLASH_RIBBON_STEPS, splashMarkXml } from '../lib/brand/splashRibbonDraw';
import { font } from '../theme/fonts';

const LOGO_WIDTH = 132;
const LOGO_HEIGHT = Math.round((LOGO_WIDTH * 159) / 82);
const WORDMARK_COLOR = '#273573';

const STEP_MS = 380;
const WORD_AT_MS = SPLASH_RIBBON_STEPS * STEP_MS + 280;
const DONE_MS = WORD_AT_MS + 720;

type Props = {
  onDone: () => void;
};

/**
 * Builds the ribbon by swapping one fully visible logo graphic.
 * A fade that starts at opacity 0 stays blank on Android, so every step is opaque.
 */
export function SplashBrandIntro({ onDone }: Props) {
  const [ribbonSteps, setRibbonSteps] = useState(1);
  const [withRunner, setWithRunner] = useState(false);
  const [showWord, setShowWord] = useState(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const timers = [
      ...Array.from({ length: SPLASH_RIBBON_STEPS - 1 }, (_, index) =>
        setTimeout(() => setRibbonSteps(index + 2), STEP_MS * (index + 1)),
      ),
      setTimeout(() => setWithRunner(true), SPLASH_RIBBON_STEPS * STEP_MS),
      setTimeout(() => setShowWord(true), WORD_AT_MS),
      setTimeout(() => onDoneRef.current(), DONE_MS),
    ];
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, []);

  return (
    <View style={styles.stage} accessibilityRole="image" accessibilityLabel="OncoSmart">
      <View style={styles.mark} collapsable={false}>
        <SvgXml
          xml={splashMarkXml(ribbonSteps, withRunner)}
          width={LOGO_WIDTH}
          height={LOGO_HEIGHT}
        />
      </View>
      <Text style={[styles.wordmark, showWord ? styles.wordOn : styles.wordOff]}>ONCOSMART</Text>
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
  wordOn: {
    opacity: 1,
  },
  wordOff: {
    opacity: 0,
  },
});
