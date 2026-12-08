import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import colors from '../theme/colors';
import typography from '../theme/typography';
import shadows from '../theme/shadows';
import { radii, spacing } from '../theme/spacing';
import { WEEK_DAYS } from '../constants/onboarding';
import useHaptics from '../hooks/useHaptics';
import useReducedMotion from '../hooks/useReducedMotion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function DayCircle({ day, selected, size, onToggle }) {
  const progress = useSharedValue(selected ? 1 : 0);
  const scale = useSharedValue(1);
  const reducedMotion = useReducedMotion();
  const { triggerSelection } = useHaptics();

  useEffect(() => {
    if (reducedMotion) {
      progress.value = selected ? 1 : 0;
      return;
    }
    progress.value = withSpring(selected ? 1 : 0, {
      damping: 18,
      stiffness: 240,
    });
  }, [selected, reducedMotion, progress]);

  const circleAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors.white, colors.primaryBlue]
    ),
    borderColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors.border, colors.primaryBlue]
    ),
  }));

  const handlePressIn = () => {
    if (!reducedMotion) {
      scale.value = withSpring(0.9, { damping: 16, stiffness: 320 });
    }
  };

  const handlePressOut = () => {
    if (!reducedMotion) {
      scale.value = withSpring(1, { damping: 14, stiffness: 260 });
    }
  };

  const handlePress = () => {
    triggerSelection();
    onToggle(day.index);
  };

  return (
    <AnimatedPressable
      testID={`day-pill-${day.key}`}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      hitSlop={4}
      accessibilityRole="checkbox"
      accessibilityLabel={day.fullLabel}
      accessibilityState={{ checked: selected }}
      style={[
        styles.dayCircle,
        { width: size, height: size, borderRadius: size / 2 },
        circleAnimatedStyle,
      ]}
    >
      <Text
        style={[
          styles.dayLabel,
          selected ? styles.dayLabelSelected : styles.dayLabelUnselected,
        ]}
      >
        {day.shortLabel}
      </Text>
    </AnimatedPressable>
  );
}

export function DaySelector({ selectedDays, onToggleDay }) {
  const { width } = useWindowDimensions();
  const availableWidth = Math.min(width, 440) - 96;
  const circleSize = Math.max(32, Math.min(40, Math.floor(availableWidth / 7) - 4));

  return (
    <View style={[styles.card, shadows.card]}>
      <Text style={typography.sectionLabel}>Repeat days</Text>
      <View style={styles.daysRow}>
        {WEEK_DAYS.map((day) => (
          <DayCircle
            key={day.key}
            day={day}
            size={circleSize}
            selected={selectedDays.includes(day.index)}
            onToggle={onToggleDay}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cardBackground,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.subtleBorder,
    padding: spacing.md,
    gap: spacing.sm,
  },
  daysRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dayCircle: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayLabel: {
    fontFamily: typography.chipLabel.fontFamily,
    fontSize: 13.5,
  },
  dayLabelSelected: {
    color: colors.white,
  },
  dayLabelUnselected: {
    color: colors.secondaryText,
  },
});

export default DaySelector;

