import { StyleSheet, Switch, Text, View } from 'react-native';

import { useRoleT } from '../../lib/useRoleT';
import { colors } from '../../theme/colors';
import { uiText } from '../../theme/typography';

type Props = {
  disabled: boolean;
  onChange: (enabled: boolean) => void;
};

/** Compact labelled switch beside the Home avatar. */
export function AttenderSwitch({ disabled, onChange }: Props) {
  const { t, attenderMode } = useRoleT();

  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, attenderMode && styles.labelOn]} numberOfLines={1}>
        {t('home.attenderSwitch')}
      </Text>
      <Switch
        value={attenderMode}
        onValueChange={onChange}
        disabled={disabled}
        trackColor={{ false: '#D1D5DB', true: '#8EC8E8' }}
        thumbColor={attenderMode ? colors.buttonPrimary : '#F3F4F6'}
        ios_backgroundColor="#D1D5DB"
        accessibilityLabel={t('settings.attenderMode')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: 2,
  },
  label: {
    ...uiText(11, 'semiBold'),
    color: colors.textSecondary,
  },
  labelOn: {
    color: colors.buttonPrimary,
  },
});
