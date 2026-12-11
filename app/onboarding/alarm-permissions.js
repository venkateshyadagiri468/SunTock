import React, { useEffect } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import ScreenContainer from '../../src/components/ScreenContainer';
import OnboardingHeader from '../../src/components/OnboardingHeader';
import PermissionReadinessCard from '../../src/components/PermissionReadinessCard';
import GuidanceBanner from '../../src/components/GuidanceBanner';
import Button from '../../src/components/Button';
import colors from '../../src/theme/colors';
import typography from '../../src/theme/typography';
import { radii, spacing } from '../../src/theme/spacing';
import {
  ALARM_READINESS_COPY,
  ONBOARDING_TOTAL_STEPS,
} from '../../src/constants/onboarding';
import { useAlarmReadinessStore } from '../../src/stores/alarmReadinessStore';
import useHaptics from '../../src/hooks/useHaptics';
import useReducedMotion from '../../src/hooks/useReducedMotion';

export default function AlarmPermissionsScreen() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const { triggerLight } = useHaptics();

  const exactAlarmStatus = useAlarmReadinessStore((state) => state.exactAlarmStatus);
  const notificationsStatus = useAlarmReadinessStore(
    (state) => state.notificationsStatus
  );
  const fallbackModeActive = useAlarmReadinessStore(
    (state) => state.fallbackModeActive
  );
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

  useEffect(() => {
    hydrateAndCheckPermissions();

    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        refreshLivePermissions();
      }
    });

    return () => {
      subscription?.remove?.();
    };
  }, [hydrateAndCheckPermissions, refreshLivePermissions]);

  const handleBack = () => {
    router.back();
  };

  const handleRunTestAlarm = () => {
    triggerLight();
    router.push('/onboarding/test-alarm');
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
          onPress={handleRunTestAlarm}
          accessibilityHint="Opens the live test alarm countdown and state preview screen"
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

