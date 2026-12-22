import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { useRoleT } from '../../lib/useRoleT';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomTabBar } from '../../components/BottomTabBar';
import { ChatFab } from '../../components/ChatFab';
import { PulseOximeterCoachSheet } from '../../components/exercise/PulseOximeterCoachSheet';
import { ScreenHeader } from '../../components/ScreenHeader';
import { AttenderModeRow } from '../../components/settings/AttenderModeRow';
import {
  CancerTypeBottomSheet,
  selectedCancerSlugFromStore,
} from '../../components/settings/CancerTypeBottomSheet';
import { LanguageBottomSheet } from '../../components/settings/LanguageBottomSheet';
import { ProfileBottomSheet } from '../../components/settings/ProfileBottomSheet';
import { ResetPathwayProgressModal } from '../../components/settings/ResetPathwayProgressModal';
import { applyCancerTypeChange } from '../../lib/applyCancerTypeChange';
import { formatCancerTypeForDisplay, resolveMediaGender } from '../../lib/cancerPathway';
import type { CancerTypeSlug } from '../../lib/cancerPathway';
import { getCompletedSessionCount } from '../../lib/programProgress';
import { SettingsRow } from '../../components/settings/SettingsRow';
import { RecoveryEmailCard } from '../../components/settings/RecoveryEmailCard';
import { AdminTestingTools } from '../../components/admin/AdminTestingTools';
import { useAndroidBack } from '../../hooks/useAndroidBack';
import { usePullToRefresh } from '../../hooks/usePullToRefresh';
import { signOut } from '../../lib/auth';
import { goBackOr } from '../../lib/navBack';
import { cancelNextExerciseNotification, syncNextExerciseNotification } from '../../lib/nextExerciseNotification';
import { openWhatsAppSupport } from '../../lib/openWhatsAppSupport';
import { setPreferredLanguage } from '../../lib/preferredLanguage';
import { useIsAdmin } from '../../lib/useIsAdmin';
import { probeOnline, setOnline } from '../../lib/networkStatus';
import { saveAttenderMode, saveCloudProfileFromStore } from '../../lib/userCloudSync';
import { CloudSyncIssueNote } from '../../components/CloudSyncIssueNote';
import { AppLanguage, useAppStore } from '../../store/useAppStore';
import { colors } from '../../theme/colors';

export default function SettingsScreen() {
  const { t, i18n } = useRoleT();
  const router = useRouter();
  const isAdmin = useIsAdmin();
  const language = useAppStore((state) => state.language);
  const setLanguage = useAppStore((state) => state.setLanguage);
  const cancerType = useAppStore((state) => state.cancerType);
  const dayCompletedAt = useAppStore((state) => state.dayCompletedAt);
  const username = useAppStore((state) => state.username);
  const setUsername = useAppStore((state) => state.setUsername);
  const setAttenderMode = useAppStore((state) => state.setAttenderMode);
  const resetApp = useAppStore((state) => state.resetApp);
  const restartCoachTour = useAppStore((state) => state.restartCoachTour);
  const gender = useAppStore((state) => state.gender);
  const avatar = useAppStore((state) => state.avatar);
  const [languageSheetOpen, setLanguageSheetOpen] = useState(false);
  const [profileSheetOpen, setProfileSheetOpen] = useState(false);
  const [cancerSheetOpen, setCancerSheetOpen] = useState(false);
  const [resetPathwayModalOpen, setResetPathwayModalOpen] = useState(false);
  const [pendingCancerSlug, setPendingCancerSlug] = useState<CancerTypeSlug | null>(null);
  const [pathwayChangeBusy, setPathwayChangeBusy] = useState(false);
  const [oximeterTipsOpen, setOximeterTipsOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [attenderModeBusy, setAttenderModeBusy] = useState(false);
  const [attenderModeFailed, setAttenderModeFailed] = useState(false);
  const { refreshing, onRefresh } = usePullToRefresh();

  const selectedLanguage: AppLanguage = language === 'ta' ? 'ta' : 'en';
  const languageLabel =
    selectedLanguage === 'ta' ? t('language.tamil') : t('language.english');
  const profileLabel = username.trim() || t('settings.myProfileDescription');
  const cancerPathwayLabel = formatCancerTypeForDisplay(cancerType, t);
  const selectedCancerSlug = selectedCancerSlugFromStore(cancerType);
  const appVersion =
    Constants.expoConfig?.version ??
    Constants.nativeAppVersion ??
    '1.0.0';

  const handleLanguageSelect = (next: AppLanguage) => {
    setLanguage(next);
    void setPreferredLanguage(next);
    void i18n.changeLanguage(next);
    setLanguageSheetOpen(false);
  };

  const handleProfileSave = (nextUsername: string) => {
    setUsername(nextUsername);
    setProfileSheetOpen(false);
  };

  const handleAttenderModeChange = (enabled: boolean) => {
    const userId = useAppStore.getState().activeAuthUserId;
    if (!userId || attenderModeBusy) return;
    setAttenderMode(enabled);
    setAttenderModeFailed(false);
    setAttenderModeBusy(true);
    void saveAttenderMode(userId, enabled)
      .catch(() => false)
      .then((saved) => {
        setAttenderModeBusy(false);
        const current = useAppStore.getState();
        if (current.activeAuthUserId !== userId) return;
        if (saved) {
          // The pending reminder was scheduled with the previous wording.
          void syncNextExerciseNotification(current.dayCompletedAt, {
            paused: current.progressPaused,
          });
          return;
        }
        setAttenderMode(!enabled);
        setAttenderModeFailed(true);
      });
  };

  const commitCancerPathwayChange = (slug: CancerTypeSlug) => {
    setPathwayChangeBusy(true);
    setActionError(null);
    void (async () => {
      try {
        const saved = await applyCancerTypeChange(slug);
        if (!saved) {
          const online = await probeOnline();
          if (!online) setOnline(false);
          else setActionError(t('errors.loadFailed'));
        }
      } catch (error) {
        console.warn('[Settings] cancer pathway change failed', error);
        const online = await probeOnline();
        if (!online) setOnline(false);
        else setActionError(t('errors.generic'));
      } finally {
        setPathwayChangeBusy(false);
        setResetPathwayModalOpen(false);
        setPendingCancerSlug(null);
      }
    })();
  };

  const handleCancerPathwaySelect = (slug: CancerTypeSlug) => {
    setCancerSheetOpen(false);
    if (selectedCancerSlug === slug) return;

    const hasProgress = getCompletedSessionCount(dayCompletedAt) > 0;
    if (hasProgress) {
      setPendingCancerSlug(slug);
      setResetPathwayModalOpen(true);
      return;
    }

    commitCancerPathwayChange(slug);
  };

  const handleTabPress = (tab: 'home' | 'growth' | 'settings') => {
    if (tab === 'home') router.replace('/home');
    if (tab === 'growth') router.push('/growth');
  };

  const handleBack = useCallback(() => {
    goBackOr(() => router.replace('/home'));
  }, [router]);

  useAndroidBack(
    useCallback(() => {
      handleBack();
      return true;
    }, [handleBack]),
  );

  const handleLogout = () => {
    const state = useAppStore.getState();
    const keptLanguage = state.language;
    const userId = state.activeAuthUserId;
    void (async () => {
      if (userId) {
        await saveCloudProfileFromStore(userId);
      }
      await cancelNextExerciseNotification();
      await signOut();
      resetApp();
      if (keptLanguage) useAppStore.getState().setLanguage(keptLanguage);
      // Clear stacked Home/Settings so Android back can't open "Welcome, Guest".
      try {
        if (typeof router.dismissAll === 'function') {
          router.dismissAll();
        }
      } catch {
        // ignore
      }
      router.replace('/language');
    })();
  };

  return (
    <View style={styles.screen}>
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader
        title={t('settings.title')}
        showBack
        onBack={handleBack}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void onRefresh()}
            tintColor={colors.buttonPrimary}
            colors={[colors.buttonPrimary]}
          />
        }
      >
        <CloudSyncIssueNote />
        {actionError ? <Text style={styles.actionError}>{actionError}</Text> : null}
        <View style={styles.menuAnchor}>
          <AttenderModeRow
            busy={attenderModeBusy}
            failed={attenderModeFailed}
            onChange={handleAttenderModeChange}
          />
          <RecoveryEmailCard />
          <View collapsable={false}>
            <SettingsRow
              title={t('settings.myProfile')}
              description={profileLabel}
              showChevron
              onPress={() => setProfileSheetOpen(true)}
            />
          </View>
          <SettingsRow
            title={t('settings.changeAvatar')}
            description={t('settings.changeAvatarDescription')}
            showChevron
            onPress={() => router.push('/onboarding/avatar?from=settings')}
          />
          <SettingsRow
            title={t('settings.cancerPathway')}
            description={cancerPathwayLabel}
            showChevron
            onPress={() => setCancerSheetOpen(true)}
          />
          <SettingsRow
            title={t('settings.language')}
            description={languageLabel}
            showChevron
            onPress={() => setLanguageSheetOpen(true)}
          />
          <SettingsRow
            title={t('settings.changePassword')}
            description={t('settings.changePasswordDescription')}
            showChevron
            onPress={() => router.push('/settings/change-password')}
          />
          <SettingsRow
            title={t('settings.helpSupport')}
            description={t('settings.helpSupportDescription')}
            showChevron
            onPress={openWhatsAppSupport}
          />
          <SettingsRow
            title={t('settings.replayTips')}
            description={t('settings.replayTipsDescription')}
            showChevron
            onPress={() => {
              // Go Home first, then start tips so anchors are laid out before measure.
              router.replace('/home');
              setTimeout(() => {
                restartCoachTour();
              }, 350);
            }}
          />
          <SettingsRow
            title={t('settings.replayOximeter')}
            description={t('settings.replayOximeterDescription')}
            showChevron
            onPress={() => setOximeterTipsOpen(true)}
          />
          <SettingsRow
            title={t('guidelines.title')}
            description={t('guidelines.settingsDescription')}
            showChevron
            onPress={() => router.push('/settings/guidelines')}
          />
          {isAdmin ? (
            <>
              <SettingsRow
                title={t('settings.onboardingAnswers')}
                description={t('settings.onboardingAnswersDescription')}
                showChevron
                onPress={() => router.push('/onboarding/username?from=review')}
              />
              <SettingsRow
                title={t('settings.adminDashboard')}
                description={t('settings.adminDashboardDescription')}
                showChevron
                onPress={() => router.push('/admin')}
              />
              <AdminTestingTools title={t('settings.adminTestingTitle')} />
            </>
          ) : null}
          <SettingsRow
            title={t('settings.about')}
            description={t('settings.aboutDescription', { version: appVersion })}
          />
          <SettingsRow
            title={t('settings.logout')}
            description={t('settings.logoutDescription')}
            onPress={handleLogout}
          />
        </View>
      </ScrollView>

      <ProfileBottomSheet
        visible={profileSheetOpen}
        username={username}
        onClose={() => setProfileSheetOpen(false)}
        onSave={handleProfileSave}
      />

      <LanguageBottomSheet
        visible={languageSheetOpen}
        selected={selectedLanguage}
        onClose={() => setLanguageSheetOpen(false)}
        onSelect={handleLanguageSelect}
      />

      <CancerTypeBottomSheet
        visible={cancerSheetOpen}
        selected={selectedCancerSlug}
        onClose={() => setCancerSheetOpen(false)}
        onSelect={handleCancerPathwaySelect}
      />

      <PulseOximeterCoachSheet
        visible={oximeterTipsOpen}
        mediaGender={resolveMediaGender(gender, avatar)}
        onDismiss={() => setOximeterTipsOpen(false)}
        onSkip={() => setOximeterTipsOpen(false)}
        onDone={() => setOximeterTipsOpen(false)}
      />

      <ResetPathwayProgressModal
        visible={resetPathwayModalOpen}
        busy={pathwayChangeBusy}
        onCancel={() => {
          if (pathwayChangeBusy) return;
          setResetPathwayModalOpen(false);
          setPendingCancerSlug(null);
        }}
        onConfirm={() => {
          if (!pendingCancerSlug || pathwayChangeBusy) return;
          commitCancerPathwayChange(pendingCancerSlug);
        }}
      />

      <ChatFab bottom={96} />

      <BottomTabBar
        activeTab="settings"
        onTabPress={handleTabPress}
        labels={{
          home: t('home.tabHome'),
          growth: t('home.tabGrowth'),
          settings: t('home.tabSettings'),
        }}
      />

    </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    paddingTop: 0,
    paddingBottom: 100,
    alignItems: 'stretch',
    width: '100%',
  },
  menuAnchor: {
    width: '100%',
    alignSelf: 'stretch',
  },
  actionError: {
    color: '#B91C1C',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginHorizontal: 16,
    marginBottom: 8,
  },
});
