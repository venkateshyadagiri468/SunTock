import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import colors from '../theme/colors';
import typography from '../theme/typography';
import shadows from '../theme/shadows';
import { radii } from '../theme/spacing';
import useHaptics from '../hooks/useHaptics';
import useReducedMotion from '../hooks/useReducedMotion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const BUTTON_VARIANTS = {
  primary: {
    bg: colors.primaryBlue,
    bgPressed: colors.primaryBluePressed,
    textColor: colors.white,
    borderWidth: 0,
    borderColor: 'transparent',
    useShadow: true,
  },
  secondary: {
    bg: colors.white,
    bgPressed: '#F1F5FA',
    textColor: colors.primaryText,
    borderWidth: 1,
    borderColor: colors.border,
    useShadow: false,
  },
  dangerOutline: {
    bg: colors.white,
    bgPressed: colors.dangerSurface,
    textColor: colors.error,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    useShadow: false,
  },
};

export function Button({
  title,
  onPress,
  disabled = false,
  loading = false,
  compact = false,
  variant = 'primary',
  iconName,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}) {
  const scale = useSharedValue(1);
  const pressedProgress = useSharedValue(0);
  const reducedMotion = useReducedMotion();
  const { triggerLight } = useHaptics();
  const variantStyle = BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary;
  const idleBg = variantStyle.bg;
  const activeBg = variantStyle.bgPressed;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    backgroundColor: interpolateColor(
      pressedProgress.value,
      [0, 1],
      [idleBg, activeBg]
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
        variantStyle.useShadow && shadows.primaryCta,
        {
          borderWidth: variantStyle.borderWidth,
          borderColor: variantStyle.borderColor,
        },
        disabled && styles.disabled,
        animatedStyle,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variantStyle.textColor} />
      ) : (
        <View style={styles.contentRow}>
          {iconName ? (
            <Ionicons
              name={iconName}
              size={18}
              color={variantStyle.textColor}
            />
          ) : null}
          <Text
            style={[
              typography.button,
              { color: variantStyle.textColor },
              compact && styles.compactText,
            ]}
          >
            {title}
          </Text>
        </View>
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
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  compactText: {
    fontSize: 15,
  },
  disabled: {
    opacity: 0.6,
  },
});

export default Button;

