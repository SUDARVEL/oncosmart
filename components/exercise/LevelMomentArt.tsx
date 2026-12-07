import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { useAppStore } from '../../store/useAppStore';
import { colors } from '../../theme/colors';

const MALE_AVATAR = require('../../assets/avatars/male-avatar.png');
const FEMALE_AVATAR = require('../../assets/avatars/female-avatar.png');

type Props = {
  height?: number;
};

/** The person's chosen app avatar, shown when a level ends and when the next one opens. */
export function LevelMomentArt({ height = 240 }: Props) {
  const avatar = useAppStore((state) => state.avatar);
  const source = avatar === 'female' ? FEMALE_AVATAR : MALE_AVATAR;

  return (
    <View style={[styles.frame, { height }]}>
      <View
        style={[
          styles.halo,
          {
            width: height * 0.92,
            height: height * 0.92,
            borderRadius: height,
          },
        ]}
      />
      <Image source={source} style={styles.image} contentFit="contain" contentPosition="bottom center" />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  halo: {
    position: 'absolute',
    backgroundColor: colors.cardSelectedBg,
  },
  image: {
    width: '46%',
    height: '100%',
  },
});
