import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import ScreenContainer from '../../src/components/ScreenContainer';
import OnboardingHeader from '../../src/components/OnboardingHeader';
import TimePicker from '../../src/components/TimePicker';
import DaySelector from '../../src/components/DaySelector';
import MissionSelector from '../../src/components/MissionSelector';
import Button from '../../src/components/Button';
import colors from '../../src/theme/colors';
import typography from '../../src/theme/typography';
import { radii, spacing } from '../../src/theme/spacing';
import { ONBOARDING_TOTAL_STEPS } from '../../src/constants/onboarding';
import { useOnboardingStore } from '../../src/stores/onboardingStore';
import {
  formatRepeatDaysSummary,
  formatTimeDisplay,
  getMissionById,
} from '../../src/utils/onboardingValidation';
import useHaptics from '../../src/hooks/useHaptics';
import useReducedMotion from '../../src/hooks/useReducedMotion';

export default function WakePreferencesScreen() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const { triggerSuccess } = useHaptics();

  const wakeHour = useOnboardingStore((state) => state.wakeHour);
  const wakeMinute = useOnboardingStore((state) => state.wakeMinute);
  const wakePeriod = useOnboardingStore((state) => state.wakePeriod);
  const repeatDays = useOnboardingStore((state) => state.repeatDays);
  const preferredMission = useOnboardingStore((state) => state.preferredMission);
  const selectedGoals = useOnboardingStore((state) => state.selectedGoals);
  const isSaving = useOnboardingStore((state) => state.isSaving);
  const saveError = useOnboardingStore((state) => state.saveError);
  const justSaved = useOnboardingStore((state) => state.justSaved);
  const onboardingCompleted = useOnboardingStore(
    (state) => state.onboardingCompleted
  );

  const setWakeTime = useOnboardingStore((state) => state.setWakeTime);
  const toggleRepeatDay = useOnboardingStore((state) => state.toggleRepeatDay);
  const setPreferredMission = useOnboardingStore(
    (state) => state.setPreferredMission
  );
  const completeOnboarding = useOnboardingStore((state) => state.completeOnboarding);

  const handleBack = () => {
    router.back();
  };

  const handleContinue = async () => {
    const result = await completeOnboarding();
    if (result?.ok) {
      triggerSuccess();
      router.push('/onboarding/alarm-permissions');
    }
  };

  const showConfirmation = justSaved || onboardingCompleted;
  const missionMeta = getMissionById(preferredMission);
  const formattedTime = `${formatTimeDisplay(wakeHour, wakeMinute)} ${wakePeriod}`;
  const daysSummary = formatRepeatDaysSummary(repeatDays);

  return (
    <ScreenContainer
      header={
        <OnboardingHeader
          currentStep={3}
          totalSteps={ONBOARDING_TOTAL_STEPS}
          showBack
          onBack={handleBack}
        />
      }
      footer={
        <Button
          testID="wake-preferences-continue"
          title="Continue"
          loading={isSaving}
          onPress={handleContinue}
          accessibilityHint="Validates and saves your wake-up preferences locally"
        />
      }
    >
      <View style={styles.content}>
        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.duration(320)}
          style={styles.headerBlock}
        >
          <Text style={[typography.headingMedium, styles.heading]}>
            When do you wake up?
          </Text>
          <Text style={typography.bodySmall}>
            We will pre-fill your first sunrise alarm with these preferences.
          </Text>
        </Animated.View>

        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.delay(70).duration(320)}
        >
          <TimePicker
            hour={wakeHour}
            minute={wakeMinute}
            period={wakePeriod}
            onChange={setWakeTime}
          />
        </Animated.View>

        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.delay(130).duration(320)}
        >
          <DaySelector
            selectedDays={repeatDays}
            onToggleDay={toggleRepeatDay}
          />
        </Animated.View>

        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.delay(190).duration(320)}
        >
          <MissionSelector
            selectedMission={preferredMission}
            onSelectMission={setPreferredMission}
          />
        </Animated.View>

        {saveError ? (
          <View
            testID="save-error-banner"
            style={styles.errorBanner}
            accessibilityRole="alert"
            accessibilityLiveRegion="assertive"
          >
            <Ionicons name="alert-circle" size={18} color={colors.error} />
            <Text style={styles.errorText}>{saveError}</Text>
          </View>
        ) : null}

        {showConfirmation ? (
          <Animated.View
            testID="preferences-saved-banner"
            entering={reducedMotion ? undefined : FadeInDown.duration(260)}
            style={styles.confirmationBanner}
            accessibilityLiveRegion="polite"
          >
            <View style={styles.confirmIconWrap}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
            </View>
            <View style={styles.confirmCopy}>
              <Text style={styles.confirmTitle}>
                {justSaved
                  ? 'Morning preferences saved'
                  : 'Saved morning preferences loaded'}
              </Text>
              <Text style={styles.confirmDetails}>
                {formattedTime} · {daysSummary} · {missionMeta.title}
                {selectedGoals.length > 0
                  ? ` · ${selectedGoals.length} goal${selectedGoals.length > 1 ? 's' : ''}`
                  : ''}
              </Text>
            </View>
          </Animated.View>
        ) : null}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  headerBlock: {
    marginBottom: spacing.xs,
  },
  heading: {
    marginBottom: 6,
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
  confirmationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.softMint,
    borderWidth: 1,
    borderColor: '#B5E9D2',
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    marginTop: spacing.xxs,
  },
  confirmIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmCopy: {
    flex: 1,
    gap: 2,
  },
  confirmTitle: {
    fontFamily: typography.badge.fontFamily,
    fontSize: 13.5,
    color: colors.primaryText,
  },
  confirmDetails: {
    fontFamily: typography.bodySmall.fontFamily,
    fontSize: 12.5,
    color: '#1E5B43',
  },
});

