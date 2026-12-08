import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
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
import { PREFERRED_MISSIONS } from '../constants/onboarding';
import useHaptics from '../hooks/useHaptics';
import useReducedMotion from '../hooks/useReducedMotion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function MissionChip({ mission, selected, onSelect }) {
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

  const chipAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors.chipSurface, colors.softYellow]
    ),
    borderColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors.subtleBorder, colors.missionSelectedBorder]
    ),
  }));

  const handlePressIn = () => {
    if (!reducedMotion) {
      scale.value = withSpring(0.97, { damping: 16, stiffness: 320 });
    }
  };

  const handlePressOut = () => {
    if (!reducedMotion) {
      scale.value = withSpring(1, { damping: 14, stiffness: 260 });
    }
  };

  const handlePress = () => {
    triggerSelection();
    onSelect(mission.id);
  };

  return (
    <AnimatedPressable
      testID={`mission-chip-${mission.id}`}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="radio"
      accessibilityLabel={mission.title}
      accessibilityHint={mission.purpose}
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        selected ? styles.chipBorderActive : styles.chipBorderInactive,
        chipAnimatedStyle,
      ]}
    >
      <Text
        numberOfLines={1}
        style={[
          styles.chipText,
          selected ? styles.chipTextActive : styles.chipTextInactive,
        ]}
      >
        {mission.title}
      </Text>
    </AnimatedPressable>
  );
}

export function MissionSelector({ selectedMission, onSelectMission }) {
  return (
    <View style={[styles.card, shadows.card]}>
      <Text style={typography.sectionLabel}>Preferred mission</Text>
      <View style={styles.grid}>
        {PREFERRED_MISSIONS.map((mission) => (
          <MissionChip
            key={mission.id}
            mission={mission}
            selected={selectedMission === mission.id}
            onSelect={onSelectMission}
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    width: '48%',
    flexGrow: 1,
    minHeight: 44,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  chipBorderInactive: {
    borderWidth: 1,
  },
  chipBorderActive: {
    borderWidth: 1.5,
  },
  chipText: {
    fontSize: 13.5,
  },
  chipTextActive: {
    fontFamily: typography.chipLabel.fontFamily,
    color: colors.primaryText,
  },
  chipTextInactive: {
    fontFamily: typography.optionLabel.fontFamily,
    color: colors.primaryText,
  },
});

export default MissionSelector;

