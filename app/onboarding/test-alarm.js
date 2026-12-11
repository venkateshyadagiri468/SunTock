import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import ScreenContainer from '../../src/components/ScreenContainer';
import BackButton from '../../src/components/BackButton';
import Button from '../../src/components/Button';
import colors from '../../src/theme/colors';
import typography from '../../src/theme/typography';
import { radii, spacing } from '../../src/theme/spacing';
import { ALARM_PERMISSION_STATES } from '../../src/constants/onboarding';
import { TEST_ALARM_STATES } from '../../src/constants/alarms';
import { useOnboardingStore } from '../../src/stores/onboardingStore';
import { useAlarmReadinessStore } from '../../src/stores/alarmReadinessStore';
import {
  openBackupAlarmSettings,
  triggerTestAlarmNotification,
} from '../../src/services/alarmPermissionsService';
import {
  startTestAlarmSound,
  stopTestAlarmSound,
} from '../../src/services/testAlarmAudioService';
import {
  formatTimeDisplay,
  getMissionById,
} from '../../src/utils/onboardingValidation';
import useHaptics from '../../src/hooks/useHaptics';
import useReducedMotion from '../../src/hooks/useReducedMotion';

const INITIAL_COUNTDOWN_SECONDS = 3;

export default function TestAlarmScreen() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const { triggerLight, triggerSelection, triggerSuccess } = useHaptics();

  const wakeHour = useOnboardingStore((state) => state.wakeHour);
  const wakeMinute = useOnboardingStore((state) => state.wakeMinute);
  const wakePeriod = useOnboardingStore((state) => state.wakePeriod);
  const preferredMission = useOnboardingStore((state) => state.preferredMission);
  const onboardingCompleted = useOnboardingStore(
    (state) => state.onboardingCompleted
  );
  const completeOnboarding = useOnboardingStore(
    (state) => state.completeOnboarding
  );

  const notificationsStatus = useAlarmReadinessStore(
    (state) => state.notificationsStatus
  );

  const [selectedState, setSelectedState] = useState('countdown');
  const [countdownSeconds, setCountdownSeconds] = useState(INITIAL_COUNTDOWN_SECONDS);
  const [countdownRunning, setCountdownRunning] = useState(true);
  const activeRef = useRef(true);

  const runLiveRing = useCallback(async () => {
    const wakeTimeLabel = `${formatTimeDisplay(wakeHour, wakeMinute)} ${wakePeriod}`;
    const missionMeta = getMissionById(preferredMission);

    if (notificationsStatus === ALARM_PERMISSION_STATES.DENIED) {
      if (activeRef.current) {
        setSelectedState('denied');
      }
      return;
    }

    const [notifResult, soundStarted] = await Promise.all([
      triggerTestAlarmNotification({
        wakeTimeLabel,
        missionTitle: missionMeta.title,
        reminderOnly:
          notificationsStatus !== ALARM_PERMISSION_STATES.GRANTED,
      }),
      startTestAlarmSound(),
    ]);

    if (!activeRef.current) {
      await stopTestAlarmSound();
      return;
    }

    if (!notifResult?.delivered && !soundStarted) {
      setSelectedState('failed');
    } else {
      triggerSuccess();
    }
  }, [
    notificationsStatus,
    preferredMission,
    triggerSuccess,
    wakeHour,
    wakeMinute,
    wakePeriod,
  ]);

  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
      stopTestAlarmSound();
    };
  }, []);

  useEffect(() => {
    if (selectedState !== 'countdown' || !countdownRunning) {
      return undefined;
    }

    const timer = setInterval(() => {
      setCountdownSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setCountdownRunning(false);
          setSelectedState('ringing');
          runLiveRing();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [selectedState, countdownRunning, runLiveRing]);

  const handleSelectState = async (stateId) => {
    triggerSelection();
    setSelectedState(stateId);

    if (stateId === 'countdown') {
      await stopTestAlarmSound();
      setCountdownSeconds(INITIAL_COUNTDOWN_SECONDS);
      setCountdownRunning(true);
      return;
    }

    setCountdownRunning(false);

    if (stateId === 'ringing') {
      await runLiveRing();
    } else {
      await stopTestAlarmSound();
    }
  };

  const handleStopRinging = async () => {
    triggerSuccess();
    await stopTestAlarmSound();
    setSelectedState('success');
  };

  const handleBack = async () => {
    await stopTestAlarmSound();
    router.back();
  };

  const handleGoDashboard = async () => {
    triggerLight();
    await stopTestAlarmSound();
    if (!onboardingCompleted) {
      await completeOnboarding();
    }
    router.replace('/(tabs)/alarms');
  };

  const stateConfig =
    TEST_ALARM_STATES.find((item) => item.id === selectedState) ||
    TEST_ALARM_STATES[0];

  const displayTitle =
    selectedState === 'countdown'
      ? `Test alarm in 0:0${Math.max(1, countdownSeconds)}`
      : stateConfig.title;

  return (
    <ScreenContainer
      backgroundColor={colors.white}
      header={
        <View style={styles.headerRow}>
          <BackButton onPress={handleBack} />
          <View style={styles.historyBadge}>
            <Text style={styles.historyBadgeText}>
              Does not affect wake history
            </Text>
          </View>
        </View>
      }
      footer={
        <Button
          testID="a07-go-dashboard"
          title="Go to Alarms Dashboard"
          onPress={handleGoDashboard}
          accessibilityHint="Finishes test alarm and opens your Alarms Dashboard"
        />
      }
      contentStyle={styles.screenBg}
    >
      <View style={styles.content}>
        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.duration(320)}
          style={styles.heroBlock}
        >
          <Text style={[typography.headingLarge, styles.heading]}>
            Test your alarm
          </Text>
          <Text style={[typography.body, styles.subtitle]}>
            Switch states below to preview countdown, ringing, success, failure,
            permission denied, and canceled.
          </Text>
        </Animated.View>

        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.delay(70).duration(320)}
          style={styles.chipsWrap}
        >
          {TEST_ALARM_STATES.map((item) => {
            const isSelected = selectedState === item.id;
            return (
              <Pressable
                key={item.id}
                testID={`test-state-chip-${item.id}`}
                onPress={() => handleSelectState(item.id)}
                accessibilityRole="button"
                accessibilityLabel={`Preview ${item.chipLabel} state`}
                accessibilityState={{ selected: isSelected }}
                style={({ pressed }) => [
                  styles.chip,
                  isSelected ? styles.chipActive : styles.chipInactive,
                  pressed && styles.chipPressed,
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    isSelected ? styles.chipTextActive : styles.chipTextInactive,
                  ]}
                >
                  {item.chipLabel}
                </Text>
              </Pressable>
            );
          })}
        </Animated.View>

        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.delay(130).duration(320)}
          testID="test-alarm-preview-card"
          style={styles.previewCard}
        >
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: stateConfig.iconBg },
            ]}
          >
            <Ionicons
              name={stateConfig.iconName}
              size={28}
              color={stateConfig.iconColor}
            />
          </View>

          <Text style={styles.previewTitle}>{displayTitle}</Text>
          <Text style={[typography.bodySmall, styles.previewBody]}>
            {stateConfig.body}
          </Text>

          {selectedState === 'ringing' ? (
            <Pressable
              testID="a07-stop-ringing"
              onPress={handleStopRinging}
              style={({ pressed }) => [
                styles.inlineActionBtn,
                pressed && styles.inlineActionPressed,
              ]}
            >
              <Text style={styles.inlineActionText}>Stop & verify alarm</Text>
            </Pressable>
          ) : null}

          {selectedState === 'failed' ? (
            <Pressable
              testID="a07-retry-test"
              onPress={() => handleSelectState('countdown')}
              style={({ pressed }) => [
                styles.inlineActionBtn,
                pressed && styles.inlineActionPressed,
              ]}
            >
              <Text style={styles.inlineActionText}>Retry test</Text>
            </Pressable>
          ) : null}

          {selectedState === 'denied' ? (
            <Pressable
              testID="a07-open-settings"
              onPress={openBackupAlarmSettings}
              style={({ pressed }) => [
                styles.inlineActionBtn,
                pressed && styles.inlineActionPressed,
              ]}
            >
              <Text style={styles.inlineActionText}>Open alarm settings</Text>
            </Pressable>
          ) : null}
        </Animated.View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screenBg: {
    flexGrow: 1,
  },
  headerRow: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  historyBadge: {
    backgroundColor: colors.softYellow,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  historyBadgeText: {
    fontFamily: typography.badge.fontFamily,
    fontSize: 12,
    lineHeight: 16,
    color: colors.warmGoldText,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.lg,
  },
  heroBlock: {
    gap: spacing.xs,
  },
  heading: {
    marginBottom: 0,
  },
  subtitle: {
    maxWidth: 340,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
  },
  chipActive: {
    backgroundColor: colors.primaryBlue,
    borderColor: colors.primaryBlue,
  },
  chipInactive: {
    backgroundColor: colors.white,
    borderColor: colors.border,
  },
  chipPressed: {
    opacity: 0.85,
  },
  chipText: {
    fontFamily: typography.chipLabel.fontFamily,
    fontSize: 13,
    lineHeight: 17,
  },
  chipTextActive: {
    color: colors.white,
  },
  chipTextInactive: {
    color: colors.primaryText,
  },
  previewCard: {
    backgroundColor: colors.coolSurface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E5ECF6',
    paddingVertical: spacing.xl + 4,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  previewTitle: {
    fontFamily: typography.heroTitle.fontFamily,
    fontSize: 20,
    lineHeight: 26,
    color: colors.primaryText,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  previewBody: {
    textAlign: 'center',
    maxWidth: 280,
  },
  inlineActionBtn: {
    marginTop: spacing.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.pill,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  inlineActionPressed: {
    backgroundColor: colors.primaryBlueSoft,
  },
  inlineActionText: {
    fontFamily: typography.chipLabel.fontFamily,
    fontSize: 13,
    color: colors.primaryBlue,
  },
});
