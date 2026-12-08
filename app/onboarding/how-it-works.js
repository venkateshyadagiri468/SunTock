import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import ScreenContainer from '../../src/components/ScreenContainer';
import OnboardingHeader from '../../src/components/OnboardingHeader';
import SunClockEmblem from '../../src/components/SunClockEmblem';
import Button from '../../src/components/Button';
import colors from '../../src/theme/colors';
import typography from '../../src/theme/typography';
import shadows from '../../src/theme/shadows';
import { radii, spacing } from '../../src/theme/spacing';
import {
  HOW_IT_WORKS_STEPS,
  ONBOARDING_TOTAL_STEPS,
} from '../../src/constants/onboarding';
import useReducedMotion from '../../src/hooks/useReducedMotion';

function StepCard({ step, index, reducedMotion }) {
  const bob = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      bob.value = 0;
      return;
    }
    bob.value = withRepeat(
      withSequence(
        withTiming(-2, { duration: 1800 + index * 250, easing: Easing.inOut(Easing.sin) }),
        withTiming(2, { duration: 1800 + index * 250, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
  }, [reducedMotion, index, bob]);

  const iconAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bob.value }],
  }));

  return (
    <Animated.View
      entering={
        reducedMotion
          ? undefined
          : FadeInDown.delay(100 + index * 85).duration(340)
      }
      style={[styles.stepCard, shadows.card]}
      accessible
      accessibilityLabel={`Step ${step.number}: ${step.title}. ${step.description}`}
    >
      <Animated.View
        style={[
          styles.stepIconCircle,
          { backgroundColor: step.circleBg },
          iconAnimatedStyle,
        ]}
      >
        <Ionicons name={step.iconName} size={20} color={step.iconColor} />
      </Animated.View>

      <View style={styles.stepBody}>
        <View style={styles.stepTitleRow}>
          <View style={[styles.stepNumPill, { backgroundColor: step.badgeBg }]}>
            <Text style={[styles.stepNumText, { color: step.badgeText }]}>
              {step.number}
            </Text>
          </View>
          <Text style={typography.cardTitle}>{step.title}</Text>
        </View>
        <Text style={typography.bodySmall}>{step.description}</Text>
      </View>
    </Animated.View>
  );
}

export default function HowItWorksScreen() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();

  const handleBack = () => {
    router.back();
  };

  const handleContinue = () => {
    router.push('/onboarding/personalization');
  };

  const handleSkip = () => {
    router.push('/onboarding/wake-preferences');
  };

  return (
    <ScreenContainer
      header={
        <OnboardingHeader
          currentStep={1}
          totalSteps={ONBOARDING_TOTAL_STEPS}
          showBack
          onBack={handleBack}
          onSkip={handleSkip}
        />
      }
      footer={
        <Button
          testID="how-it-works-continue"
          title="Personalize my mornings"
          onPress={handleContinue}
          accessibilityHint="Continues to morning goal personalization"
        />
      }
    >
      <View style={styles.content}>
        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.duration(340)}
        >
          <LinearGradient
            colors={[colors.skyHeroStart, '#FFF6D6', colors.white]}
            locations={[0, 0.58, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.heroCard, shadows.card]}
          >
            <View style={styles.heroLeft}>
              <View style={styles.loopBadge}>
                <Text style={styles.loopBadgeText}>Morning loop</Text>
              </View>
              <Text style={[typography.heroTitle, styles.heroHeading]}>
                {'How SunTock\nworks'}
              </Text>
              <Text style={typography.bodySmall}>
                Three bright steps to intentional mornings.
              </Text>
            </View>

            <View style={styles.heroRight}>
              <SunClockEmblem size={64} />
            </View>
          </LinearGradient>
        </Animated.View>

        <View style={styles.cardsList}>
          {HOW_IT_WORKS_STEPS.map((step, index) => (
            <StepCard
              key={step.id}
              step={step}
              index={index}
              reducedMotion={reducedMotion}
            />
          ))}
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  heroCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.subtleBorder,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroLeft: {
    flex: 1,
    paddingRight: spacing.sm,
    alignItems: 'flex-start',
  },
  loopBadge: {
    backgroundColor: colors.badgeWhite,
    borderWidth: 1,
    borderColor: colors.subtleBorder,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: spacing.sm,
  },
  loopBadgeText: {
    fontFamily: typography.badge.fontFamily,
    fontSize: 11.5,
    color: colors.primaryText,
  },
  heroHeading: {
    marginBottom: 6,
  },
  heroRight: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardsList: {
    gap: spacing.sm,
  },
  stepCard: {
    backgroundColor: colors.cardBackground,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.subtleBorder,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  stepIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBody: {
    flex: 1,
    gap: 4,
  },
  stepTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepNumPill: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: {
    fontFamily: typography.badge.fontFamily,
    fontSize: 11.5,
  },
});
