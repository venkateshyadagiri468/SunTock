import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import colors from '../theme/colors';
import typography from '../theme/typography';
import BackButton from './BackButton';
import ProgressIndicator from './ProgressIndicator';
import useHaptics from '../hooks/useHaptics';

export function OnboardingHeader({
  currentStep,
  totalSteps,
  showBack = true,
  onBack,
  onSkip,
  skipLabel = 'Skip',
}) {
  const { triggerLight } = useHaptics();

  const handleSkip = () => {
    triggerLight();
    onSkip?.();
  };

  if (!showBack) {
    return (
      <View style={styles.rowWelcome}>
        <ProgressIndicator currentStep={currentStep} totalSteps={totalSteps} />
        {onSkip ? (
          <Pressable
            onPress={handleSkip}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Skip onboarding personalization"
            style={({ pressed }) => [styles.skipBtn, pressed && styles.skipPressed]}
          >
            <Text style={typography.skipAction}>{skipLabel}</Text>
          </Pressable>
        ) : (
          <View style={styles.spacer} />
        )}
      </View>
    );
  }

  return (
    <View style={styles.rowCentered}>
      <View style={styles.sideLeft}>
        <BackButton onPress={onBack} />
      </View>
      <View style={styles.center}>
        <ProgressIndicator currentStep={currentStep} totalSteps={totalSteps} />
      </View>
      <View style={styles.sideRight}>
        {onSkip ? (
          <Pressable
            onPress={handleSkip}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Skip to wake-up preferences"
            style={({ pressed }) => [styles.skipBtn, pressed && styles.skipPressed]}
          >
            <Text style={typography.skipAction}>{skipLabel}</Text>
          </Pressable>
        ) : (
          <View style={styles.spacer} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rowWelcome: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowCentered: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sideLeft: {
    width: 60,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideRight: {
    width: 60,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  skipBtn: {
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  skipPressed: {
    opacity: 0.55,
  },
  spacer: {
    width: 40,
  },
});

export default OnboardingHeader;

