import { useTranslation } from 'react-i18next';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../theme/colors';
import { uiText } from '../../theme/typography';

type Props = {
  visible: boolean;
  onContinue: () => void;
  onClose?: () => void;
};

/**
 * Daily safety notice shown at the start of every exercise session,
 * before fever readiness and heart-rate checks.
 */
export function ExerciseSafetyDisclaimerModal({ visible, onContinue, onClose }: Props) {
  const { t } = useTranslation();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose ?? onContinue}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>{t('safetyDisclaimer.title')}</Text>
            <Text style={styles.body}>{t('safetyDisclaimer.body')}</Text>
          </View>

          <View style={styles.actions}>
            <Pressable
              style={styles.continueButton}
              onPress={onContinue}
              accessibilityRole="button"
            >
              <Text style={styles.continueText}>{t('safetyDisclaimer.continue')}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  card: {
    width: '100%',
    maxWidth: 362,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#0A0D18',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 12,
  },
  header: {
    width: '100%',
    paddingTop: 20,
    paddingHorizontal: 16,
    paddingBottom: 0,
    gap: 12,
    alignItems: 'flex-start',
    alignSelf: 'stretch',
  },
  title: {
    ...uiText(18, 'semiBold'),
    color: '#181D27',
  },
  body: {
    ...uiText(14),
    color: '#535862',
  },
  actions: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 16,
  },
  continueButton: {
    backgroundColor: colors.buttonPrimary,
    borderWidth: 1,
    borderColor: colors.buttonPrimary,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignItems: 'center',
    shadowColor: '#0A0D18',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  continueText: {
    ...uiText(16, 'semiBold'),
    color: '#FFFFFF',
    textAlign: 'center',
  },
});
