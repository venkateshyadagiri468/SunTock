import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import colors from '../theme/colors';
import typography from '../theme/typography';
import shadows from '../theme/shadows';
import { radii } from '../theme/spacing';
import useHaptics from '../hooks/useHaptics';
import useReducedMotion from '../hooks/useReducedMotion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({
  title,
  onPress,
  disabled = false,
  loading = false,
  compact = false,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}) {
  const scale = useSharedValue(1);
  const pressedProgress = useSharedValue(0);
  const reducedMotion = useReducedMotion();
  const { triggerLight } = useHaptics();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    backgroundColor: interpolateColor(
      pressedProgress.value,
      [0, 1],
      [colors.primaryBlue, colors.primaryBluePressed]
    ),
  }));

  const handlePressIn = () => {
    if (disabled || loading) return;
    pressedProgress.value = reducedMotion ? 1 : withSpring(1, { damping: 18, stiffness: 320 });
    if (!reducedMotion) {
      scale.value = withSpring(0.972, { damping: 16, stiffness: 320 });
    }
  };

  const handlePressOut = () => {
    pressedProgress.value = reducedMotion ? 0 : withSpring(0, { damping: 16, stiffness: 280 });
    if (!reducedMotion) {
      scale.value = withSpring(1, { damping: 14, stiffness: 260 });
    }
  };

  const handlePress = () => {
    if (disabled || loading) return;
    triggerLight();
    onPress?.();
  };

  return (
    <AnimatedPressable
      testID={testID}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={[
        styles.button,
        compact && styles.compactButton,
        shadows.primaryCta,
        disabled && styles.disabled,
        animatedStyle,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={colors.white} />
      ) : (
        <Text style={[typography.button, compact && styles.compactText]}>{title}</Text>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 54,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  compactButton: {
    alignSelf: 'center',
    height: 48,
    paddingHorizontal: 32,
  },
  compactText: {
    fontSize: 15,
  },
  disabled: {
    opacity: 0.6,
  },
});

export default Button;

