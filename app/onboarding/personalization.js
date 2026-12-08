import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import ScreenContainer from '../../src/components/ScreenContainer';
import OnboardingHeader from '../../src/components/OnboardingHeader';
import SelectionCard from '../../src/components/SelectionCard';
import Button from '../../src/components/Button';
import typography from '../../src/theme/typography';
import { spacing } from '../../src/theme/spacing';
import {
  MORNING_GOALS,
  ONBOARDING_TOTAL_STEPS,
} from '../../src/constants/onboarding';
import { useOnboardingStore } from '../../src/stores/onboardingStore';
import useReducedMotion from '../../src/hooks/useReducedMotion';

export default function PersonalizationScreen() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();

  const selectedGoals = useOnboardingStore((state) => state.selectedGoals);
  const toggleGoal = useOnboardingStore((state) => state.toggleGoal);
  const persistGoals = useOnboardingStore((state) => state.persistGoals);
  const skipPersonalization = useOnboardingStore((state) => state.skipPersonalization);

  const handleBack = () => {
    router.back();
  };

  const handleContinue = async () => {
    await persistGoals();
    router.push('/onboarding/wake-preferences');
  };

  const handleSkip = async () => {
    await skipPersonalization();
    router.push('/onboarding/wake-preferences');
  };

  return (
    <ScreenContainer
      header={
        <OnboardingHeader
          currentStep={2}
          totalSteps={ONBOARDING_TOTAL_STEPS}
          showBack
          onBack={handleBack}
          onSkip={handleSkip}
        />
      }
      footer={
        <Button
          testID="personalization-continue"
          title="Continue"
          onPress={handleContinue}
          accessibilityHint="Saves your selected morning goals and continues to wake-up preferences"
        />
      }
    >
      <View style={styles.content}>
        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.duration(340)}
          style={styles.headerTextBlock}
        >
          <Text style={[typography.headingLarge, styles.heading]}>
            {'What brings\nyou to SunTock?'}
          </Text>
          <Text style={typography.body}>
            Select any goals that fit your mornings, or skip for now.
          </Text>
        </Animated.View>

        <View style={styles.goalsList}>
          {MORNING_GOALS.map((goal, idx) => (
            <Animated.View
              key={goal.id}
              entering={
                reducedMotion
                  ? undefined
                  : FadeInDown.delay(90 + idx * 65).duration(320)
              }
            >
              <SelectionCard
                testID={`goal-card-${goal.id}`}
                label={goal.label}
                iconName={goal.iconName}
                selected={selectedGoals.includes(goal.id)}
                onPress={() => toggleGoal(goal.id)}
              />
            </Animated.View>
          ))}
        </View>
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
  },
  headerTextBlock: {
    marginBottom: spacing.xl,
  },
  heading: {
    marginBottom: spacing.xs,
  },
  goalsList: {
    gap: spacing.sm,
  },
});

