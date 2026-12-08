import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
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
import { radii, spacing } from '../theme/spacing';
import useHaptics from '../hooks/useHaptics';
import useReducedMotion from '../hooks/useReducedMotion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function SelectionCard({
  label,
  iconName,
  selected = false,
  onPress,
  testID,
}) {
  const selectionProgress = useSharedValue(selected ? 1 : 0);
  const pressScale = useSharedValue(1);
  const reducedMotion = useReducedMotion();
  const { triggerSelection } = useHaptics();

  useEffect(() => {
    if (reducedMotion) {
      selectionProgress.value = selected ? 1 : 0;
      return;
    }
    selectionProgress.value = withSpring(selected ? 1 : 0, {
      damping: 18,
      stiffness: 240,
    });
  }, [selected, reducedMotion, selectionProgress]);

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value }],
    backgroundColor: interpolateColor(
      selectionProgress.value,
      [0, 1],
      [colors.cardBackground, colors.primaryBlueSoft]
    ),
    borderColor: interpolateColor(
      selectionProgress.value,
      [0, 1],
      [colors.subtleBorder, colors.primaryBlue]
    ),
  }));

  const checkAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 0.75 + selectionProgress.value * 0.25 }],
    opacity: selectionProgress.value,
  }));

  const handlePressIn = () => {
    if (!reducedMotion) {
      pressScale.value = withSpring(0.98, { damping: 16, stiffness: 320 });
    }
  };

  const handlePressOut = () => {
    if (!reducedMotion) {
      pressScale.value = withSpring(1, { damping: 14, stiffness: 260 });
    }
  };

  const handlePress = () => {
    triggerSelection();
    onPress?.();
  };

  return (
    <AnimatedPressable
      testID={testID}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      style={[
        styles.card,
        shadows.card,
        selected ? styles.cardSelectedBorder : styles.cardUnselectedBorder,
        cardAnimatedStyle,
      ]}
    >
      <View style={styles.leftRow}>
        <View style={styles.iconBox}>
          <Ionicons
            name={iconName}
            size={20}
            color={selected ? colors.primaryBlue : colors.secondaryText}
          />
        </View>
        <Text style={[typography.optionLabel, selected && styles.selectedLabel]}>
          {label}
        </Text>
      </View>

      <View
        style={[
          styles.indicatorCircle,
          selected ? styles.indicatorSelected : styles.indicatorUnselected,
        ]}
      >
        <Animated.View style={checkAnimatedStyle}>
          <Ionicons name="checkmark" size={14} color={colors.primaryBlue} />
        </Animated.View>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 62,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardUnselectedBorder: {
    borderWidth: 1,
  },
  cardSelectedBorder: {
    borderWidth: 1.5,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
    paddingRight: spacing.sm,
  },
  iconBox: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedLabel: {
    fontFamily: typography.cardTitle.fontFamily,
    color: colors.primaryText,
  },
  indicatorCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicatorUnselected: {
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    backgroundColor: colors.white,
  },
  indicatorSelected: {
    borderWidth: 1.5,
    borderColor: colors.primaryBlue,
    backgroundColor: colors.skyBlueSurface,
  },
});

export default SelectionCard;

