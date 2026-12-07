import { Image, StyleSheet, View } from 'react-native';

const ART = {
  complete: require('../../assets/level-moments/level-complete.jpg'),
  start: require('../../assets/level-moments/level-start.jpg'),
} as const;

type Props = {
  kind: keyof typeof ART;
  height?: number;
};

/** Illustrated patient + caretaker used on level complete and fresh level start. */
export function LevelMomentArt({ kind, height = 240 }: Props) {
  return (
    <View style={[styles.frame, { height }]}>
      <Image source={ART[kind]} style={styles.image} resizeMode="contain" accessibilityIgnoresInvertColors />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    height: 240,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
