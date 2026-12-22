import { StyleSheet, Switch, Text, View } from 'react-native';

import { useRoleT } from '../../lib/useRoleT';
import { colors } from '../../theme/colors';
import { uiText } from '../../theme/typography';

type Props = {
  busy: boolean;
  failed: boolean;
  onChange: (enabled: boolean) => void;
};

/** Settings switch for the signed-in ID: the attender uses the app for the patient. */
export function AttenderModeRow({ busy, failed, onChange }: Props) {
  const { t, attenderMode } = useRoleT();

  return (
    <View style={styles.row}>
      <View style={styles.textCol}>
        <Text style={styles.title}>{t('settings.attenderMode')}</Text>
        <Text style={styles.description}>{t('settings.attenderModeDescription')}</Text>
        {failed ? <Text style={styles.error}>{t('settings.attenderModeFailed')}</Text> : null}
      </View>
      <Switch
        value={attenderMode}
        onValueChange={onChange}
        disabled={busy}
        trackColor={{ false: '#D1D5DB', true: '#8EC8E8' }}
        thumbColor={attenderMode ? colors.buttonPrimary : '#F3F4F6'}
        ios_backgroundColor="#D1D5DB"
        accessibilityLabel={t('settings.attenderMode')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.cardBorder,
    backgroundColor: colors.background,
  },
  textCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  title: {
    ...uiText(15, 'semiBold'),
    color: '#1E1E1E',
  },
  description: {
    ...uiText(12, 'regular'),
    color: '#757575',
  },
  error: {
    ...uiText(12, 'regular'),
    color: '#B91C1C',
  },
});
