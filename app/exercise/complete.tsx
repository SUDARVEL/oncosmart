import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LevelMomentArt } from '../../components/exercise/LevelMomentArt';
import { SessionFeedbackModal } from '../../components/exercise/SessionFeedbackModal';
import { BadgeCelebrationModal } from '../../components/growth/BadgeCelebrationModal';
import { PressableScale } from '../../components/PressableScale';
import {
  DAYS_PER_LEVEL,
  getNextSession,
  sessionKey,
  UNLOCK_DELAY_MS,
} from '../../lib/programProgress';
import type { SessionFeedback } from '../../lib/sessionFeedback';
import { saveSessionFeedback } from '../../lib/userCloudSync';
import { useAppStore } from '../../store/useAppStore';
import { colors } from '../../theme/colors';
import { font } from '../../theme/fonts';

function formatUnlockTime(epochMs: number): string {
  try {
    return new Date(epochMs).toLocaleString(undefined, {
      weekday: 'short',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export default function SessionCompleteScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { level: levelParam, day: dayParam, done: doneParam } = useLocalSearchParams<{
    level?: string;
    day?: string;
    done?: string;
  }>();
  const level = Number(levelParam) || 1;
  const dayInLevel = Number(dayParam) || 1;
  const nextLevelCopy = (nextLevel: number, field: string, fallbackKey: string) => {
    const key = `levelStart.levels.${nextLevel}.${field}`;
    return i18n.exists(key) ? t(key) : t(fallbackKey, { level, nextLevel });
  };

  const sessionId = sessionKey(level, dayInLevel);
  const completedAt = useAppStore((state) => state.dayCompletedAt[sessionId]);
  const setSessionFeedback = useAppStore((state) => state.setSessionFeedback);
  const pendingBadges = useAppStore((state) => state.pendingBadgeCelebrations);
  const dismissBadgeCelebration = useAppStore((state) => state.dismissBadgeCelebration);
  const activeBadge = pendingBadges[0] ?? null;
  // A new `done` value is sent every time a session is finished, so the
  // question shows again even when this day already has feedback saved.
  const visitId = Array.isArray(doneParam) ? doneParam[0] : (doneParam ?? sessionId);
  const [closedFor, setClosedFor] = useState<string | null>(null);
  const askFeedback = closedFor !== visitId;

  const handleCelebrationDismiss = useCallback(() => {
    dismissBadgeCelebration();
  }, [dismissBadgeCelebration]);

  const handleFeedback = useCallback(
    (feedback: SessionFeedback, note?: string) => {
      setSessionFeedback(sessionId, feedback, note);
      setClosedFor(visitId);
      const userId = useAppStore.getState().activeAuthUserId;
      if (userId) {
        void saveSessionFeedback({
          userId,
          level,
          dayInLevel,
          feedback,
          note,
        });
      }
    },
    [dayInLevel, level, sessionId, setSessionFeedback, visitId],
  );

  const next = getNextSession(level, dayInLevel);
  const unlockAt = completedAt ? completedAt + UNLOCK_DELAY_MS : Date.now() + UNLOCK_DELAY_MS;
  const finishedLevel = dayInLevel >= DAYS_PER_LEVEL;
  const hasNext = next != null;

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {finishedLevel ? (
          <LevelMomentArt kind="complete" height={220} />
        ) : (
          <View style={styles.badge}>
            <Ionicons name="checkmark" size={56} color="#FFFFFF" />
          </View>
        )}

        <Text style={styles.title}>
          {finishedLevel
            ? t('complete.levelTitle', { level })
            : t('complete.dayTitle', { level, day: dayInLevel })}
        </Text>
        {finishedLevel && hasNext ? null : (
          <Text style={styles.subtitle}>{t('complete.subtitle')}</Text>
        )}

        {finishedLevel && hasNext ? (
          <View style={styles.levelUpStack}>
            <View style={[styles.infoCard, styles.infoCardTight]}>
              <View style={styles.iconBubble}>
                <Ionicons name="ribbon" size={18} color={colors.buttonPrimary} />
              </View>
              <View style={styles.cardCopy}>
                <Text style={styles.cardTitle}>
                  {nextLevelCopy(next.level, 'achievementTitle', 'complete.levelUpAchievementTitle')}
                </Text>
                <Text style={styles.cardBody}>
                  {nextLevelCopy(next.level, 'achievementBody', 'complete.levelUpAchievementBody')}
                </Text>
              </View>
            </View>
            <View style={[styles.infoCard, styles.infoCardTight]}>
              <View style={styles.iconBubble}>
                <Ionicons name="trending-up" size={18} color={colors.buttonPrimary} />
              </View>
              <View style={styles.cardCopy}>
                <Text style={styles.cardTitle}>
                  {nextLevelCopy(next.level, 'difficultyTitle', 'complete.levelUpDifficultyTitle')}
                </Text>
                <Text style={styles.cardBody}>
                  {nextLevelCopy(next.level, 'difficultyBody', 'complete.levelUpDifficultyBody')}
                </Text>
              </View>
            </View>
            <View style={[styles.infoCard, styles.infoCardTight]}>
              <View style={styles.iconBubble}>
                <Ionicons name="heart" size={18} color={colors.buttonPrimary} />
              </View>
              <View style={styles.cardCopy}>
                <Text style={styles.cardTitle}>
                  {nextLevelCopy(next.level, 'encouragementTitle', 'complete.levelUpEncouragementTitle')}
                </Text>
                <Text style={styles.cardBody}>
                  {nextLevelCopy(next.level, 'encouragementBody', 'complete.levelUpEncouragementBody')}
                </Text>
              </View>
            </View>
            <View style={[styles.infoCard, styles.infoCardTight]}>
              <Ionicons name="time-outline" size={18} color={colors.buttonPrimary} />
              <Text style={styles.infoText}>
                {t('complete.nextLevelUnlock', {
                  level: next.level,
                  when: formatUnlockTime(unlockAt),
                })}
              </Text>
            </View>
          </View>
        ) : hasNext ? (
          <View style={styles.infoCard}>
            <Ionicons name="lock-closed" size={18} color={colors.buttonPrimary} />
            <Text style={styles.infoText}>
              {t('complete.nextDayUnlock', {
                day: next.dayInLevel,
                when: formatUnlockTime(unlockAt),
              })}
            </Text>
          </View>
        ) : (
          <View style={styles.infoCard}>
            <Ionicons name="trophy" size={18} color={colors.buttonPrimary} />
            <Text style={styles.infoText}>{t('complete.allDone')}</Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <PressableScale
          style={styles.primaryButton}
          accessibilityRole="button"
          onPress={() => router.replace('/home')}
        >
          <Text style={styles.primaryButtonText}>{t('complete.goHome')}</Text>
        </PressableScale>
        <PressableScale
          style={styles.secondaryButton}
          accessibilityRole="button"
          onPress={() => router.replace('/growth')}
        >
          <Text style={styles.secondaryButtonText}>{t('complete.viewProgress')}</Text>
        </PressableScale>
      </View>

      <SessionFeedbackModal
        visible={askFeedback}
        onClose={() => setClosedFor(visitId)}
        onSelect={handleFeedback}
      />

      <BadgeCelebrationModal
        badgeKey={activeBadge}
        visible={activeBadge != null && !askFeedback}
        onDismiss={handleCelebrationDismiss}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    gap: 10,
  },
  badge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.buttonPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    ...font('semiBold'),
    color: colors.textPrimary,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 15,
    ...font('regular'),
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  },
  levelUpStack: {
    width: '100%',
    marginTop: 16,
    gap: 10,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.homeCardBg,
  },
  infoCardTight: {
    marginTop: 0,
    alignItems: 'flex-start',
  },
  iconBubble: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.cardSelectedBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardCopy: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    fontSize: 15,
    ...font('semiBold'),
    color: colors.textPrimary,
  },
  cardBody: {
    fontSize: 13,
    lineHeight: 18,
    ...font('regular'),
    color: colors.textSecondary,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    ...font('medium'),
    color: colors.textPrimary,
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    gap: 12,
  },
  primaryButton: {
    height: 48,
    borderRadius: 8,
    backgroundColor: colors.buttonPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: 14,
    ...font('medium'),
    color: '#F9FAFB',
  },
  secondaryButton: {
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.buttonPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 14,
    ...font('medium'),
    color: colors.buttonPrimary,
  },
});
