import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, G, LinearGradient, Mask, Path, Rect, Stop } from 'react-native-svg';

import {
  SPLASH_LOGO_PATHS,
  SPLASH_RUNNER_PATH,
  SPLASH_SPINE_D,
  SPLASH_SPINE_LENGTH,
  SPLASH_SPINE_WIDTH,
} from '../lib/brand/splashRibbonDraw';
import { font } from '../theme/fonts';

const LOGO_WIDTH = 132;
const LOGO_HEIGHT = Math.round((LOGO_WIDTH * 159) / 82);
const WORDMARK_COLOR = '#273573';

const LEAD_MS = 180;
const DRAW_MS = 2200;
const RUNNER_AT = 1760;
const RUNNER_MS = 520;
const WORD_AT = 2140;
const WORD_MS = 480;
const HOLD_MS = 560;
const TOTAL_MS = LEAD_MS + WORD_AT + WORD_MS + HOLD_MS;

type Props = {
  onDone: () => void;
};

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
}

function easeOut(t: number) {
  return 1 - (1 - t) ** 3;
}

/**
 * The ribbon is drawn as one stroke, then the runner and wordmark settle.
 * A single SVG keeps gradient ids unique — stacked copies paint blank on Android.
 */
export function SplashBrandIntro({ onDone }: Props) {
  const [elapsed, setElapsed] = useState(0);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    let cancelled = false;
    let raf = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const finishLater = (ms: number) => {
      timer = setTimeout(() => {
        if (!cancelled) onDoneRef.current();
      }, ms);
    };

    const play = (reduceMotion: boolean) => {
      if (cancelled) return;
      if (reduceMotion) {
        setElapsed(TOTAL_MS);
        finishLater(720);
        return;
      }
      const start = performance.now();
      const tick = (now: number) => {
        if (cancelled) return;
        setElapsed(Math.min(TOTAL_MS, now - start));
        if (now - start < TOTAL_MS) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      finishLater(TOTAL_MS + 40);
    };

    AccessibilityInfo.isReduceMotionEnabled().then(play).catch(() => play(false));

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      if (timer) clearTimeout(timer);
    };
  }, []);

  const draw = easeInOut(clamp01((elapsed - LEAD_MS) / DRAW_MS));
  const runner = easeOut(clamp01((elapsed - LEAD_MS - RUNNER_AT) / RUNNER_MS));
  const word = easeOut(clamp01((elapsed - LEAD_MS - WORD_AT) / WORD_MS));
  const dashOffset = SPLASH_SPINE_LENGTH * (1 - draw);
  const [blue, pinkLeft, pinkTail, loop] = SPLASH_LOGO_PATHS;

  return (
    <View style={styles.stage} accessibilityRole="image" accessibilityLabel="OncoSmart">
      <View style={{ transform: [{ scale: 0.96 + 0.04 * draw }] }}>
        <Svg width={LOGO_WIDTH} height={LOGO_HEIGHT} viewBox="0 0 82 159">
          <Defs>
            <LinearGradient id="osSplashBlue" x1="-17.7142" y1="119.853" x2="85.8516" y2="51.5708">
              <Stop offset="0" stopColor="#006DA5" />
              <Stop offset="0.3708" stopColor="#006CA4" />
              <Stop offset="0.5044" stopColor="#0067A0" />
              <Stop offset="0.5996" stopColor="#005F99" />
              <Stop offset="0.6766" stopColor="#005490" />
              <Stop offset="0.7418" stopColor="#004584" />
              <Stop offset="0.7992" stopColor="#133376" />
              <Stop offset="0.806" stopColor="#153074" />
            </LinearGradient>
            <LinearGradient id="osSplashPink" x1="7.71386" y1="27.2787" x2="38.5009" y2="81.4266">
              <Stop offset="0" stopColor="#AC0069" />
              <Stop offset="0.5057" stopColor="#EC3990" />
              <Stop offset="0.8139" stopColor="#EF5A9B" />
              <Stop offset="1" stopColor="#F06CA2" />
            </LinearGradient>
            <LinearGradient id="osSplashTail" x1="52.5434" y1="116.31" x2="72.7724" y2="143.024">
              <Stop offset="0" stopColor="#EE478E" />
              <Stop offset="0.9941" stopColor="#F179AB" />
            </LinearGradient>
            <LinearGradient id="osSplashLoop" x1="16.0028" y1="11.1442" x2="57.0965" y2="11.1442">
              <Stop offset="0" stopColor="#D35D83" />
              <Stop offset="0.2092" stopColor="#A14A85" />
              <Stop offset="0.4094" stopColor="#7A3D86" />
              <Stop offset="0.5935" stopColor="#5B3587" />
              <Stop offset="0.7581" stopColor="#433088" />
              <Stop offset="0.8972" stopColor="#322D89" />
              <Stop offset="0.9941" stopColor="#2C2C8A" />
            </LinearGradient>
            <Mask
              id="osSplashForm"
              maskUnits="userSpaceOnUse"
              maskContentUnits="userSpaceOnUse"
              x={-30}
              y={-30}
              width={142}
              height={220}
            >
              <Rect x={-30} y={-30} width={142} height={220} fill="black" />
              <Path
                d={SPLASH_SPINE_D}
                fill="none"
                stroke="white"
                strokeWidth={SPLASH_SPINE_WIDTH}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={`${SPLASH_SPINE_LENGTH} ${SPLASH_SPINE_LENGTH}`}
                strokeDashoffset={dashOffset}
              />
            </Mask>
          </Defs>
          <G mask="url(#osSplashForm)">
            <Path d={blue} fill="url(#osSplashBlue)" />
            <Path d={pinkLeft} fill="url(#osSplashPink)" />
            <Path d={pinkTail} fill="url(#osSplashTail)" />
            <Path d={loop} fill="url(#osSplashLoop)" />
          </G>
          <Path
            d={SPLASH_RUNNER_PATH}
            fill="white"
            stroke="black"
            strokeMiterlimit={10}
            opacity={runner}
          />
        </Svg>
      </View>
      <Text
        style={[
          styles.wordmark,
          { opacity: word, transform: [{ translateY: (1 - word) * 8 }] },
        ]}
      >
        ONCOSMART
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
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
