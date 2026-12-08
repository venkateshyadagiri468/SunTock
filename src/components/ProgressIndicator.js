import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import colors from '../theme/colors';
import { ONBOARDING_TOTAL_STEPS } from '../constants/onboarding';
import useReducedMotion from '../hooks/useReducedMotion';

function ProgressSegment({ state, reducedMotion }) {
  // state: 0 = upcoming, 1 = completed, 2 = active
  const progress = useSharedValue(state);
  const segmentWidth = useSharedValue(state === 2 ? 22 : 6);

  useEffect(() => {
    const targetWidth = state === 2 ? 22 : 6;
    if (reducedMotion) {
      progress.value = state;
      segmentWidth.value = targetWidth;
      return;
    }
    segmentWidth.value = withTiming(targetWidth, { duration: 220 });
    progress.value = withSpring(state, {
      damping: 18,
      stiffness: 210,
      mass: 0.7,
    });
  }, [state, reducedMotion, progress, segmentWidth]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: segmentWidth.value,
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1, 2],
      [colors.border, colors.primaryBlue, colors.primaryBlue]
    ),
  }));

  return <Animated.View style={[styles.segment, animatedStyle]} />;
}

export function ProgressIndicator({
  currentStep = 0,
  totalSteps = ONBOARDING_TOTAL_STEPS,
}) {
  const reducedMotion = useReducedMotion();
  const steps = Array.from({ length: totalSteps }, (_, index) => index);

  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Onboarding step ${currentStep + 1} of ${totalSteps}`}
      accessibilityValue={{ min: 1, max: totalSteps, now: currentStep + 1 }}
    >
      {steps.map((index) => {
        const segmentState =
          index === currentStep ? 2 : index < currentStep ? 1 : 0;
        return (
          <ProgressSegment
            key={`step-${index}`}
            state={segmentState}
            reducedMotion={reducedMotion}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  segment: {
    height: 6,
    borderRadius: 999,
  },
});

export default ProgressIndicator;

