import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRoleT } from "../lib/useRoleT";
import {
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AdminTestingTools } from "../components/admin/AdminTestingTools";
import { BottomTabBar } from "../components/BottomTabBar";
import { ChatFab } from "../components/ChatFab";
import { ExerciseVideoBanner } from "../components/ExerciseVideoBanner";
import { ResumeProgressModal } from "../components/growth/ResumeProgressModal";
import { CloudSyncIssueNote } from "../components/CloudSyncIssueNote";
import { AttenderSwitch } from "../components/home/AttenderSwitch";
import { HomeAvatarButton } from "../components/home/HomeAvatarButton";
import { ProgressLogo } from "../components/home/ProgressLogo";
import { SkeletonBlock } from "../components/ui/SkeletonBlock";
import { PressableScale } from "../components/PressableScale";
import { useAndroidBack } from "../hooks/useAndroidBack";
import { useAttenderModeSwitch } from "../hooks/useAttenderModeSwitch";
import { useCoachTour } from "../hooks/useCoachTour";
import { useExercisePauseGuard } from "../hooks/useExercisePauseGuard";
import { usePullToRefresh } from "../hooks/usePullToRefresh";
import { getCurrentSession } from "../lib/auth";
import { exitApp } from "../lib/navBack";
import { QUOTE_CHARACTER_FEMALE } from "../lib/homePageCardImage";
import {
  ensureNotificationPermissions,
  syncNextExerciseNotification,
} from "../lib/nextExerciseNotification";
import { getHomePagePlaceholderVideo } from "../lib/placeholderVideo";
import { HOME_DAY_CARD_PREVIEW_ASPECT } from "../lib/exerciseVideoFrame";
import {
  DAYS_PER_LEVEL,
  UNLOCK_ADMIN_BACKDATE_MS,
  UNLOCK_DELAY_HOURS,
  formatCountdown,
  getActiveLevel,
  getOverallSessionNumber,
  getSessionState,
  sessionKey,
  type SessionState,
} from "../lib/programProgress";
import { useIsAdmin } from "../lib/useIsAdmin";
import { useAppStore } from "../store/useAppStore";
import { colors } from "../theme/colors";
import { font } from "../theme/fonts";

const SCREEN_WIDTH = Dimensions.get("window").width;
const QUOTE_SIDE_INSET = 16;
const QUOTE_GAP = 8;
const QUOTE_CARD_WIDTH = SCREEN_WIDTH - QUOTE_SIDE_INSET * 2;
const QUOTE_SNAP_INTERVAL = QUOTE_CARD_WIDTH + QUOTE_GAP;
const DAY_CARD_WIDTH = SCREEN_WIDTH - 32;
const DAY_CARD_MEDIA_HEIGHT = Math.round(DAY_CARD_WIDTH * (9 / 16));
const DAY_CARD_PREVIEW_ASPECT = HOME_DAY_CARD_PREVIEW_ASPECT;

const WALKING_CHARACTER = require("../assets/home/walking-character.png");

const QUOTES = ["quote1", "quote4", "quote2", "quote3"] as const;

function getPrimarySessionState(states: SessionState[]): SessionState {
  const available = states.find((state) => state.status === "available");
  if (available) return available;

  const countdownLocked = states.find(
    (state) =>
      state.status === "locked" &&
      !state.blockedByLevel &&
      !state.blockedByPrevious,
  );
  if (countdownLocked) return countdownLocked;

  const levelLocked = states.find((state) => state.status === "locked");
  if (levelLocked) return levelLocked;

  return states[states.length - 1];
}

export default function HomeScreen() {
  const { t, i18n } = useRoleT();
  const router = useRouter();
  const isAdmin = useIsAdmin();
  const username = useAppStore((state) => state.username);
  const attenderMode = useAppStore((state) => state.attenderMode);
  const avatar = useAppStore((state) => state.avatar);
  const gender = useAppStore((state) => state.gender);
  const isFemaleUser = avatar === "female" || (!avatar && gender === "female");
  const dayCompletedAt = useAppStore((state) => state.dayCompletedAt);
  const cloudProfileReady = useAppStore((state) => state.cloudProfileReady);
  const progressPaused = useAppStore((state) => state.progressPaused);
  const devUnlockOverride = useAppStore((state) => state.devUnlockOverride);

  const [activeQuote, setActiveQuote] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const scrollRef = useRef<ScrollView>(null);
  const { registerHost, registerTarget } = useCoachTour("home");
  const { refreshing, onRefresh } = usePullToRefresh();
  const attenderSwitch = useAttenderModeSwitch();

  // After logout, never keep showing a guest Home if the stack wasn't cleared.
  useEffect(() => {
    let alive = true;
    void getCurrentSession()
      .then((session) => {
        if (!alive) return;
        if (!session?.user?.id) {
          router.replace("/language");
        }
      })
      .catch(() => {
        // Ignore auth probe failures — do not crash Home.
      });
    return () => {
      alive = false;
    };
  }, [router]);

  const activeLevel = getActiveLevel(dayCompletedAt);
  const sessionStates = Array.from({ length: DAYS_PER_LEVEL }, (_, index) =>
    getSessionState(
      activeLevel,
      index + 1,
      dayCompletedAt,
      now,
      devUnlockOverride,
    ),
  );
  const levelDaysCompleted = sessionStates.filter(
    (state) => state.status === "completed",
  ).length;
  const primarySession = getPrimarySessionState(sessionStates);
  const hasActiveCountdown = sessionStates.some(
    (state) => state.status === "locked" && state.remainingMs > 0,
  );

  useEffect(() => {
    if (!hasActiveCountdown) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [hasActiveCountdown]);

  // Keep the local “next exercise ready” reminder aligned with device unlock time.
  useEffect(() => {
    void (async () => {
      // Ask once on Home so the next-day unlock reminder can fire when the app is closed.
      await ensureNotificationPermissions();
      await syncNextExerciseNotification(dayCompletedAt, { paused: progressPaused });
    })();
  }, [dayCompletedAt, progressPaused]);

  const handleQuoteScroll = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const offset = event.nativeEvent.contentOffset.x;
    const index = Math.round(offset / QUOTE_SNAP_INTERVAL);
    setActiveQuote(Math.max(0, Math.min(QUOTES.length - 1, index)));
  };

  const handleTabPress = (tab: "home" | "growth" | "settings") => {
    if (tab === "growth") router.push("/growth");
    if (tab === "settings") router.push("/settings");
  };

  // Home is the app root — system back exits (Android), like other apps.
  useAndroidBack(
    useCallback(() => {
      exitApp();
      return true;
    }, []),
  );

  const handleAvatarPress = () => {
    router.push("/onboarding/avatar?from=home");
  };

  const {
    showResumeModal,
    dismissResumeModal,
    runIfProgressActive,
  } = useExercisePauseGuard();
  const setProgressPaused = useAppStore((state) => state.setProgressPaused);

  const handleStartSession = () => {
    runIfProgressActive(() => {
      router.push(
        `/exercise/pain-score?level=${primarySession.level}&day=${primarySession.dayInLevel}`,
      );
    });
  };

  return (
    <View
      style={styles.screen}
      ref={(node) => registerHost(node)}
      collapsable={false}
    >
    <SafeAreaView style={styles.screen} edges={["top"]}>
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
        <View style={styles.headerRow}>
          {attenderMode ? (
            <Text style={styles.attenderNote}>{t("home.attenderNote")}</Text>
          ) : (
            <Text style={[styles.welcome, i18n.language === "ta" && styles.welcomeTamil]}>
              {t("home.welcome", { name: username || "Guest" })}
            </Text>
          )}
          <AttenderSwitch
            disabled={attenderSwitch.busy || !cloudProfileReady}
            onChange={attenderSwitch.change}
          />
          <View
            ref={(node) => registerTarget("home.avatar", node)}
            collapsable={false}
          >
            <HomeAvatarButton
              avatar={avatar}
              onPress={handleAvatarPress}
              accessibilityLabel={t("home.changeAvatar")}
            />
          </View>
        </View>
        {attenderSwitch.failed ? (
          <Text style={styles.attenderError}>{t("settings.attenderModeFailed")}</Text>
        ) : null}

        <CloudSyncIssueNote />

        {!cloudProfileReady ? (
          <HomeLoadingSkeleton />
        ) : (
          <>
        <View
          ref={(node) => registerTarget("home.progress", node)}
          collapsable={false}
          style={styles.progressSection}
        >
          <ProgressLogo completed={levelDaysCompleted} total={DAYS_PER_LEVEL} />
          <Text style={styles.daysCompleted}>
            {t("home.daysCompleted", {
              completed: levelDaysCompleted,
              total: DAYS_PER_LEVEL,
            })}
          </Text>
        </View>

        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleQuoteScroll}
          onScrollEndDrag={handleQuoteScroll}
          contentContainerStyle={styles.quoteScroll}
          decelerationRate="fast"
          snapToInterval={QUOTE_SNAP_INTERVAL}
          snapToAlignment="start"
          disableIntervalMomentum
          bounces
        >
          {QUOTES.map((key) => (
            <View
              key={key}
              style={[styles.quoteCard, { width: QUOTE_CARD_WIDTH }]}
            >
              <View style={styles.quoteIllustration}>
                <Image
                  source={isFemaleUser ? QUOTE_CHARACTER_FEMALE : WALKING_CHARACTER}
                  style={styles.quoteCharacter}
                  contentFit="contain"
                />
              </View>
              <Text style={styles.quoteText}>{t(`home.${key}`)}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.dots}>
          {QUOTES.map((_, index) => (
            <View
              key={index}
              style={[styles.dot, activeQuote === index && styles.dotActive]}
            />
          ))}
        </View>

        <View
          ref={(node) => registerTarget("home.session", node)}
          collapsable={false}
          style={styles.sessionSection}
        >
          <Text style={styles.sessionTitle}>{t("home.sessionTitle")}</Text>

          <DayCard
            key={`${primarySession.level}-${primarySession.dayInLevel}-${avatar ?? gender ?? "male"}`}
            sessionState={primarySession}
            avatar={avatar}
            gender={gender}
            onStart={handleStartSession}
          />
        </View>
          </>
        )}

        {__DEV__ || isAdmin ? (
          <>
            {isAdmin ? <AdminTestingTools title={t('settings.adminTestingTitle')} /> : null}
            {__DEV__ ? <DevPanel /> : null}
          </>
        ) : null}
      </ScrollView>

      <ChatFab bottom={88} />

      <BottomTabBar
        activeTab="home"
        onTabPress={handleTabPress}
        labels={{
          home: t("home.tabHome"),
          growth: t("home.tabGrowth"),
          settings: t("home.tabSettings"),
        }}
        tabAnchorRefs={{
          growth: (node) => registerTarget("home.growthTab", node),
          settings: (node) => registerTarget("home.settingsTab", node),
        }}
      />

      <ResumeProgressModal
        visible={showResumeModal}
        onClose={dismissResumeModal}
        onResume={() => {
          setProgressPaused(false);
          dismissResumeModal();
          void syncNextExerciseNotification(dayCompletedAt);
          router.push("/growth");
        }}
      />

    </SafeAreaView>
    </View>
  );
}

function HomeLoadingSkeleton() {
  return (
    <View>
      <View style={styles.progressSection}>
        <SkeletonBlock width={92} height={93} radius={46} />
        <SkeletonBlock width={96} height={18} radius={6} />
      </View>
      <View style={styles.quoteScroll}>
        <SkeletonBlock width={QUOTE_CARD_WIDTH} height={96} radius={10} />
      </View>
      <View style={styles.sessionSection}>
        <SkeletonBlock width={160} height={22} radius={6} style={styles.skeletonTitle} />
        <SkeletonBlock
          width={DAY_CARD_WIDTH}
          height={DAY_CARD_MEDIA_HEIGHT + 128}
          radius={16}
        />
      </View>
    </View>
  );
}

function DayCard({
  sessionState,
  onStart,
  avatar,
  gender,
}: {
  sessionState: SessionState;
  onStart: () => void;
  avatar: "male" | "female" | null;
  gender: "male" | "female" | "prefer_not_to_say" | null;
}) {
  const { t } = useRoleT();
  const {
    status,
    remainingMs,
    blockedByPrevious,
    blockedByLevel,
    dayInLevel,
    level,
  } = sessionState;
  const isLocked = status === "locked";
  const placeholderVideo = getHomePagePlaceholderVideo(avatar, gender);

  const overallDay = getOverallSessionNumber(level, dayInLevel);

  return (
    <View style={[styles.dayCard, isLocked && styles.dayCardLocked]}>
      <View style={styles.exerciseBannerWrap}>
        <ExerciseVideoBanner
          key={placeholderVideo}
          source={placeholderVideo}
          aspectRatio={DAY_CARD_PREVIEW_ASPECT}
          previewContentFit="cover"
          fillContainer
        />
        {isLocked ? (
          <View style={styles.lockOverlay} pointerEvents="none">
            <Ionicons name="lock-closed" size={28} color="#FFFFFF" />
          </View>
        ) : null}
      </View>

      <View style={styles.dayCardBody}>
        <Text style={styles.dayLabel}>
          {t("home.dayLabel", { day: overallDay })}
        </Text>
        <Text style={styles.daySubtitle}>
          {t("home.daySubtitleWithLevel", { level, day: dayInLevel })}
        </Text>

        {status === "completed" ? (
          <View style={styles.completedButton}>
            <Ionicons name="checkmark" size={16} color="#16A34A" />
            <Text style={styles.completedButtonText}>
              {t("home.completed")}
            </Text>
          </View>
        ) : status === "available" ? (
          <PressableScale
            style={styles.startButton}
            accessibilityRole="button"
            onPress={onStart}
          >
            <Text style={styles.startButtonText}>{t("home.start")}</Text>
          </PressableScale>
        ) : (
          <View style={styles.lockedButton}>
            <Ionicons name="lock-closed" size={15} color={colors.textMuted} />
            <Text style={styles.lockedButtonText}>
              {blockedByLevel
                ? t("home.finishLevelToUnlock", { level: level - 1 })
                : blockedByPrevious
                  ? t("home.finishPrevToUnlock", { day: dayInLevel - 1 })
                  : t("home.unlocksIn", { time: formatCountdown(remainingMs) })}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

function DevPanel() {
  const markSessionCompleted = useAppStore(
    (state) => state.markSessionCompleted,
  );
  const setDevUnlockOverride = useAppStore(
    (state) => state.setDevUnlockOverride,
  );
  const devResetProgress = useAppStore((state) => state.devResetProgress);
  const devUnlockOverride = useAppStore((state) => state.devUnlockOverride);
  const dayCompletedAt = useAppStore((state) => state.dayCompletedAt);
  const activeLevel = getActiveLevel(useAppStore.getState().dayCompletedAt);

  const nextDayToSkip = (() => {
    for (let day = 1; day <= DAYS_PER_LEVEL; day += 1) {
      if (!dayCompletedAt[sessionKey(activeLevel, day)]) return day;
    }
    return null;
  })();

  return (
    <View style={styles.devPanel}>
      <Text style={styles.devTitle}>DEV TOOLS</Text>
      <View style={styles.devRow}>
        <Pressable
          style={styles.devButton}
          accessibilityRole="button"
          onPress={() =>
            markSessionCompleted(
              activeLevel,
              1,
              Date.now() - UNLOCK_ADMIN_BACKDATE_MS,
            )
          }
        >
          <Text style={styles.devButtonText}>
            Complete L{activeLevel}D1 (-{UNLOCK_DELAY_HOURS + 1}h)
          </Text>
        </Pressable>
        <Pressable
          style={styles.devButton}
          accessibilityRole="button"
          onPress={() => markSessionCompleted(activeLevel, 1)}
        >
          <Text style={styles.devButtonText}>
            Complete L{activeLevel}D1 (now)
          </Text>
        </Pressable>
      </View>
      <View style={styles.devRow}>
        <Pressable
          style={styles.devButton}
          accessibilityRole="button"
          disabled={!nextDayToSkip}
          onPress={() => {
            if (!nextDayToSkip) return;
            // Backdate completion so the following day is already unlocked (12h rule).
            markSessionCompleted(
              activeLevel,
              nextDayToSkip,
              Date.now() - UNLOCK_ADMIN_BACKDATE_MS,
            );
          }}
        >
          <Text style={styles.devButtonText}>Skip next day</Text>
        </Pressable>
      </View>
      <View style={styles.devRow}>
        <Pressable
          style={styles.devButton}
          accessibilityRole="button"
          onPress={() => {
            for (let day = 1; day <= DAYS_PER_LEVEL; day += 1) {
              markSessionCompleted(
                activeLevel,
                day,
                Date.now() - (DAYS_PER_LEVEL - day + 1) * UNLOCK_ADMIN_BACKDATE_MS,
              );
            }
          }}
        >
          <Text style={styles.devButtonText}>Complete all L{activeLevel}</Text>
        </Pressable>
        <Pressable
          style={[
            styles.devButton,
            devUnlockOverride && styles.devButtonActive,
          ]}
          accessibilityRole="button"
          onPress={() => setDevUnlockOverride(!devUnlockOverride)}
        >
          <Text style={styles.devButtonText}>
            Bypass 12h: {devUnlockOverride ? "ON" : "OFF"}
          </Text>
        </Pressable>
      </View>
      <Pressable
        style={styles.devButton}
        accessibilityRole="button"
        onPress={devResetProgress}
      >
        <Text style={styles.devButtonText}>Reset progress</Text>
      </Pressable>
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
  },
  scrollContent: {
    paddingBottom: 16,
  },
  headerRow: {
    marginTop: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  welcome: {
    flex: 1,
    minWidth: 0,
    fontSize: 21,
    ...font("semiBold"),
    color: colors.textPrimary,
    letterSpacing: 0,
    lineHeight: 32,
    includeFontPadding: true,
  },
  // One long word: at full size it splits mid-word beside the switch on 360px phones.
  welcomeTamil: {
    fontSize: 18,
  },
  attenderError: {
    marginTop: 8,
    marginHorizontal: 16,
    fontSize: 12,
    lineHeight: 18,
    color: "#B91C1C",
    ...font("regular"),
  },
  attenderNote: {
    flex: 1,
    minWidth: 0,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
    ...font("regular"),
  },
  progressSection: {
    marginTop: 16,
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
  },
  skeletonTitle: {
    alignSelf: "flex-start",
    marginBottom: 8,
    marginLeft: 13,
  },
  daysCompleted: {
    fontSize: 20,
    ...font("semiBold"),
    color: colors.progressText,
    textAlign: "center",
    letterSpacing: 0,
    // Must be taller than fontSize or Tamil glyphs clip.
    lineHeight: 30,
    includeFontPadding: true,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 7,
    marginTop: 16,
    marginBottom: 16,
  },
  dot: {
    width: 8,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.dotInactive,
  },
  dotActive: {
    width: 9,
    backgroundColor: colors.dotActive,
  },
  quoteScroll: {
    paddingHorizontal: QUOTE_SIDE_INSET,
    marginTop: 16,
    gap: QUOTE_GAP,
  },
  quoteCard: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 10,
    padding: 7,
    gap: 8,
    height: 106,
    backgroundColor: colors.background,
  },
  quoteIllustration: {
    width: 64,
    height: 92,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  quoteCharacter: {
    width: 64,
    height: 92,
  },
  quoteText: {
    flex: 1,
    fontSize: 18,
    ...font("semiBold"),
    color: colors.textPrimary,
    lineHeight: 28,
    letterSpacing: 0,
    includeFontPadding: true,
  },
  sessionSection: {
    marginTop: 8,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  sessionTitle: {
    fontSize: 20,
    ...font("medium"),
    color: colors.textPrimary,
    letterSpacing: -0.26,
    lineHeight: 28,
    paddingLeft: 13,
    marginBottom: 8,
    alignSelf: "stretch",
  },
  dayCard: {
    width: DAY_CARD_WIDTH,
    alignSelf: "center",
    flexDirection: "column",
    flexShrink: 0,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },
  dayCardLocked: {
    opacity: 0.92,
  },
  exerciseBannerWrap: {
    width: "100%",
    height: DAY_CARD_MEDIA_HEIGHT,
    flexShrink: 0,
    position: "relative",
    overflow: "hidden",
    backgroundColor: "#F3F4F6",
  },
  lockOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(17, 24, 39, 0.45)",
  },
  dayCardBody: {
    width: "100%",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    gap: 8,
  },
  dayLabel: {
    fontSize: 16,
    ...font("semiBold"),
    color: colors.textPrimary,
    letterSpacing: -0.26,
    lineHeight: 22,
    textTransform: "uppercase",
    alignSelf: "stretch",
  },
  daySubtitle: {
    fontSize: 14,
    ...font("regular"),
    color: colors.textMuted,
    lineHeight: 20,
    letterSpacing: -0.26,
    alignSelf: "stretch",
  },
  startButton: {
    height: 44,
    alignSelf: "stretch",
    borderRadius: 8,
    backgroundColor: colors.buttonPrimary,
    borderWidth: 1,
    borderColor: "#92A9B8",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  startButtonText: {
    fontSize: 14,
    ...font("medium"),
    color: "#F9FAFB",
    letterSpacing: 0,
    textTransform: "capitalize",
  },
  completedButton: {
    height: 44,
    alignSelf: "stretch",
    borderRadius: 8,
    backgroundColor: "rgba(22, 163, 74, 0.08)",
    borderWidth: 1,
    borderColor: "#16A34A",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  completedButtonText: {
    fontSize: 14,
    ...font("medium"),
    color: "#16A34A",
  },
  lockedButton: {
    height: 44,
    alignSelf: "stretch",
    borderRadius: 8,
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: colors.cardBorder,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  lockedButtonText: {
    fontSize: 14,
    ...font("medium"),
    color: colors.textMuted,
  },
  devPanel: {
    marginTop: 20,
    marginHorizontal: 17,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#C084FC",
    backgroundColor: "rgba(192, 132, 252, 0.06)",
    gap: 8,
  },
  devTitle: {
    fontSize: 11,
    ...font("semiBold"),
    color: "#7C3AED",
    letterSpacing: 1,
  },
  devRow: {
    flexDirection: "row",
    gap: 8,
  },
  devButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: "#EDE9FE",
    alignItems: "center",
    justifyContent: "center",
  },
  devButtonActive: {
    backgroundColor: "#C4B5FD",
  },
  devButtonText: {
    fontSize: 11,
    ...font("medium"),
    color: "#5B21B6",
    textAlign: "center",
  },
});
