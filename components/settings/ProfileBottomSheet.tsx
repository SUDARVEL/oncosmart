import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { useRoleT } from '../../lib/useRoleT';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppTextInput } from '../AppTextInput';
import { PrimaryButton } from '../PrimaryButton';
import { colors } from '../../theme/colors';
import { font } from '../../theme/fonts';
import { uiText } from '../../theme/typography';

type Props = {
  visible: boolean;
  username: string;
  attenderMode: boolean;
  attenderModeBusy: boolean;
  attenderModeFailed: boolean;
  onClose: () => void;
  onSave: (username: string) => void;
  onAttenderModeChange: (enabled: boolean) => void;
};

export function ProfileBottomSheet({
  visible,
  username,
  attenderMode,
  attenderModeBusy,
  attenderModeFailed,
  onClose,
  onSave,
  onAttenderModeChange,
}: Props) {
  const { t } = useRoleT();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState(username);

  useEffect(() => {
    if (visible) {
      setName(username);
    }
  }, [username, visible]);

  const trimmedName = name.trim();
  const canSave = trimmedName.length > 0;

  const handleSave = () => {
    if (!canSave) return;
    onSave(trimmedName);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable
          style={styles.scrim}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
        >
          <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}>
            <View style={styles.handleHitArea}>
              <View style={styles.dragHandle} />
            </View>

            <View style={styles.header}>
              <Text style={styles.headerTitle}>{t('settings.myProfile')}</Text>
              <Pressable
                onPress={onClose}
                style={styles.closeButton}
                accessibilityRole="button"
                accessibilityLabel="Close"
              >
                <Ionicons name="close" size={22} color="#374151" />
              </Pressable>
            </View>

            <Text style={styles.subtitle}>{t('settings.myProfileSheetDescription')}</Text>

            <View style={styles.modeRow}>
              <View style={styles.modeCopy}>
                <Text style={styles.label}>{t('settings.attenderMode')}</Text>
                <Text style={styles.modeHint}>{t('settings.attenderModeDescription')}</Text>
                {attenderModeFailed ? (
                  <Text style={styles.modeError}>{t('settings.attenderModeFailed')}</Text>
                ) : null}
              </View>
              <Switch
                value={attenderMode}
                onValueChange={onAttenderModeChange}
                disabled={attenderModeBusy}
                trackColor={{ false: '#D1D5DB', true: '#8EC8E8' }}
                thumbColor={attenderMode ? colors.buttonPrimary : '#F3F4F6'}
                ios_backgroundColor="#D1D5DB"
                accessibilityLabel={t('settings.attenderMode')}
              />
            </View>

            <View style={styles.form}>
              <Text style={styles.label}>{t('username.label')}</Text>
              <AppTextInput
                value={name}
                onChangeText={setName}
                placeholder={t('username.placeholder')}
                autoCapitalize="words"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={handleSave}
                accessibilityLabel={t('username.label')}
              />
              <PrimaryButton
                label={t('settings.saveProfile')}
                onPress={handleSave}
                disabled={!canSave}
                style={styles.saveButton}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(17, 24, 39, 0.45)',
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 12,
  },
  handleHitArea: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5DB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    lineHeight: 30,
    color: colors.textPrimary,
    ...font('semiBold'),
  },
  closeButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
    ...font('regular'),
  },
  modeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
  },
  modeCopy: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  modeHint: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
    ...font('regular'),
  },
  modeError: {
    fontSize: 13,
    lineHeight: 18,
    color: '#B91C1C',
    ...font('regular'),
  },
  form: {
    gap: 10,
    marginTop: 4,
    marginBottom: 8,
  },
  label: {
    ...uiText(14, 'semiBold'),
    color: colors.textPrimary,
  },
  saveButton: {
    height: 48,
    marginTop: 4,
  },
});
