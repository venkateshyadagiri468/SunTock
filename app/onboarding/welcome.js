import React from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import ScreenContainer from '../../src/components/ScreenContainer';
import OnboardingHeader from '../../src/components/OnboardingHeader';
import SunriseWindowIllustration from '../../src/components/SunriseWindowIllustration';
import Button from '../../src/components/Button';
import colors from '../../src/theme/colors';
import typography from '../../src/theme/typography';
import { radii, spacing } from '../../src/theme/spacing';
import { ONBOARDING_TOTAL_STEPS } from '../../src/constants/onboarding';
import useReducedMotion from '../../src/hooks/useReducedMotion';

export default function WelcomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const reducedMotion = useReducedMotion();

  const illustrationWidth = Math.min(width - 48, 360);

  const handleGetStarted = () => {
    router.push('/onboarding/how-it-works');
  };

  const handleSkip = () => {
    router.push('/onboarding/wake-preferences');
  };

  return (
    <ScreenContainer
      header={
        <OnboardingHeader
          currentStep={0}
          totalSteps={ONBOARDING_TOTAL_STEPS}
          showBack={false}
          onSkip={handleSkip}
        />
      }
      footer={
        <Button
          testID="welcome-get-started"
          title="Get started"
          onPress={handleGetStarted}
          accessibilityHint="Continues to learn how SunTock works"
        />
      }
    >
      <View style={styles.content}>
        <Animated.View
          entering={reducedMotion ? undefined : FadeInUp.duration(420)}
          style={styles.illustrationWrap}
        >
          <SunriseWindowIllustration width={illustrationWidth} />
        </Animated.View>

        <View style={styles.copySection}>
          <Animated.View
            entering={reducedMotion ? undefined : FadeInDown.delay(90).duration(340)}
            style={styles.badge}
          >
            <Text style={styles.badgeText}>Wake up. Shine on.</Text>
          </Animated.View>

          <Animated.Text
            entering={reducedMotion ? undefined : FadeInDown.delay(160).duration(360)}
            style={[typography.headingLarge, styles.heading]}
          >
            {'Your mornings,\nreimagined.'}
          </Animated.Text>

          <Animated.Text
            entering={reducedMotion ? undefined : FadeInDown.delay(230).duration(360)}
            style={[typography.body, styles.description]}
          >
            Replace groggy snooze loops with a bright, 45-second wake-up mission that
            helps you start every day on purpose.
          </Animated.Text>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  illustrationWrap: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  copySection: {
    alignItems: 'flex-start',
  },
  badge: {
    backgroundColor: colors.softYellow,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radii.pill,
    marginBottom: spacing.md,
  },
  badgeText: {
    fontFamily: typography.badge.fontFamily,
    fontSize: 12,
    lineHeight: 16,
    color: colors.warmGoldText,
  },
  heading: {
    marginBottom: spacing.sm,
  },
  description: {
    maxWidth: 340,
  },
});
