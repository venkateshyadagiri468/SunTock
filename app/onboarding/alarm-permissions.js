import React, { useEffect } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import ScreenContainer from '../../src/components/ScreenContainer';
import OnboardingHeader from '../../src/components/OnboardingHeader';
import PermissionReadinessCard from '../../src/components/PermissionReadinessCard';
import GuidanceBanner from '../../src/components/GuidanceBanner';
import TestAlarmModal from '../../src/components/TestAlarmModal';
import Button from '../../src/components/Button';
import colors from '../../src/theme/colors';
import typography from '../../src/theme/typography';
import { radii, spacing } from '../../src/theme/spacing';
import {
  ALARM_READINESS_COPY,
  ONBOARDING_TOTAL_STEPS,
} from '../../src/constants/onboarding';
import { useAlarmReadinessStore } from '../../src/stores/alarmReadinessStore';
import { useOnboardingStore } from '../../src/stores/onboardingStore';
import {
  formatTimeDisplay,
  getMissionById,
} from '../../src/utils/onboardingValidation';
import useHaptics from '../../src/hooks/useHaptics';
import useReducedMotion from '../../src/hooks/useReducedMotion';

export default function AlarmPermissionsScreen() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const { triggerSuccess } = useHaptics();

  const wakeHour = useOnboardingStore((state) => state.wakeHour);
  const wakeMinute = useOnboardingStore((state) => state.wakeMinute);
  const wakePeriod = useOnboardingStore((state) => state.wakePeriod);
  const preferredMission = useOnboardingStore((state) => state.preferredMission);

  const exactAlarmStatus = useAlarmReadinessStore((state) => state.exactAlarmStatus);
  const notificationsStatus = useAlarmReadinessStore(
    (state) => state.notificationsStatus
  );
  const fallbackModeActive = useAlarmReadinessStore(
    (state) => state.fallbackModeActive
  );
  const isTestingAlarm = useAlarmReadinessStore((state) => state.isTestingAlarm);
  const testAlarmActive = useAlarmReadinessStore((state) => state.testAlarmActive);
  const testAlarmResult = useAlarmReadinessStore((state) => state.testAlarmResult);
  const testAlarmError = useAlarmReadinessStore((state) => state.testAlarmError);

  const hydrateAndCheckPermissions = useAlarmReadinessStore(
    (state) => state.hydrateAndCheckPermissions
  );
  const refreshLivePermissions = useAlarmReadinessStore(
    (state) => state.refreshLivePermissions
  );
  const authorizeExactAlarm = useAlarmReadinessStore(
    (state) => state.authorizeExactAlarm
  );
  const requestNotifications = useAlarmReadinessStore(
    (state) => state.requestNotifications
  );
  const openGuidanceSettings = useAlarmReadinessStore(
    (state) => state.openGuidanceSettings
  );
  const runTestAlarm = useAlarmReadinessStore((state) => state.runTestAlarm);
  const dismissTestAlarm = useAlarmReadinessStore(
    (state) => state.dismissTestAlarm
  );

  useEffect(() => {
    hydrateAndCheckPermissions();

    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        refreshLivePermissions();
      }
    });

    return () => {
      subscription?.remove?.();
      dismissTestAlarm();
    };
  }, [hydrateAndCheckPermissions, refreshLivePermissions, dismissTestAlarm]);

  const handleBack = () => {
    dismissTestAlarm();
    router.back();
  };

  const handleRunTestAlarm = async () => {
    const wakeTimeLabel = `${formatTimeDisplay(wakeHour, wakeMinute)} ${wakePeriod}`;
    const missionMeta = getMissionById(preferredMission);
    const ok = await runTestAlarm({
      wakeTimeLabel,
      missionTitle: missionMeta.title,
    });
    if (ok) {
      triggerSuccess();
    }
  };

  return (
    <ScreenContainer
      header={
        <OnboardingHeader
          currentStep={4}
          totalSteps={ONBOARDING_TOTAL_STEPS}
          showBack
          onBack={handleBack}
        />
      }
      footer={
        <Button
          testID="alarm-permissions-run-test"
          title="Run test alarm"
          loading={isTestingAlarm}
          onPress={handleRunTestAlarm}
          accessibilityHint="Tests notification permissions, alarm sound, and wake screen readiness"
        />
      }
    >
      <View style={styles.content}>
        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.duration(340)}
          style={styles.headerBlock}
        >
          <Text style={[typography.headingLarge, styles.heading]}>
            {ALARM_READINESS_COPY.heading}
          </Text>
          <Text style={typography.body}>
            {ALARM_READINESS_COPY.subtitle}
          </Text>
        </Animated.View>

        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.delay(90).duration(340)}
        >
          <PermissionReadinessCard
            exactAlarmStatus={exactAlarmStatus}
            notificationsStatus={notificationsStatus}
            fallbackModeActive={fallbackModeActive}
            onPressExactAlarm={authorizeExactAlarm}
            onPressNotifications={requestNotifications}
          />
        </Animated.View>

        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.delay(160).duration(340)}
        >
          <GuidanceBanner onPress={openGuidanceSettings} />
        </Animated.View>

        {testAlarmError ? (
          <View
            testID="test-alarm-error"
            style={styles.errorBanner}
            accessibilityRole="alert"
          >
            <Ionicons name="alert-circle" size={18} color={colors.error} />
            <Text style={styles.errorText}>{testAlarmError}</Text>
          </View>
        ) : null}
      </View>

      <TestAlarmModal
        visible={testAlarmActive}
        result={testAlarmResult}
        onDismiss={dismissTestAlarm}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  headerBlock: {
    marginBottom: spacing.xxs,
    gap: spacing.xs,
  },
  heading: {
    marginBottom: 0,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FDECEC',
    borderWidth: 1,
    borderColor: '#F8C5C7',
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  errorText: {
    flex: 1,
    fontFamily: typography.bodySmall.fontFamily,
    fontSize: 13,
    color: colors.error,
  },
});

