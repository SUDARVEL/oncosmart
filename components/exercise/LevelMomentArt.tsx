import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { useAppStore } from '../../store/useAppStore';

const ART = {
  complete: {
    female: require('../../assets/level-moments/level-complete-female.jpg'),
    male: require('../../assets/level-moments/level-complete-male.jpg'),
  },
  start: {
    female: require('../../assets/level-moments/level-start-female.jpg'),
    male: require('../../assets/level-moments/level-start-male.jpg'),
  },
} as const;

type Props = {
  kind: keyof typeof ART;
  height?: number;
};

/** Level art drawn in the same look as the chosen app avatar. */
export function LevelMomentArt({ kind, height = 240 }: Props) {
  const avatar = useAppStore((state) => state.avatar);
  const source = ART[kind][avatar === 'female' ? 'female' : 'male'];

  return (
    <View style={[styles.frame, { height }]}>
      <Image source={source} style={styles.image} contentFit="contain" />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
