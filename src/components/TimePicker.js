import React, { useEffect, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import colors from '../theme/colors';
import typography from '../theme/typography';
import shadows from '../theme/shadows';
import { radii, spacing } from '../theme/spacing';
import SunriseTimePickerModal from './SunriseTimePickerModal';
import useHaptics from '../hooks/useHaptics';
import useReducedMotion from '../hooks/useReducedMotion';

export function TimePicker({ hour, minute, period, onChange }) {
  const [modalVisible, setModalVisible] = useState(false);

  const reducedMotion = useReducedMotion();
  const { triggerSelection, triggerLight } = useHaptics();
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (reducedMotion) return;
    pulse.value = withSequence(
      withTiming(0.95, { duration: 75 }),
      withSpring(1, { damping: 14, stiffness: 280 })
    );
  }, [hour, minute, period, reducedMotion, pulse]);

  const timeScaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const stepHour = (delta) => {
    triggerSelection();
    const nextHour = ((hour - 1 + delta + 12) % 12) + 1;
    onChange?.({ hour: nextHour, minute, period });
  };

  const stepMinute = (delta) => {
    triggerSelection();
    const nextMinute = (minute + delta + 60) % 60;
    onChange?.({ hour, minute: nextMinute, period });
  };

  const selectPeriod = (nextPeriod) => {
    if (nextPeriod === period) return;
    triggerSelection();
    onChange?.({ hour, minute, period: nextPeriod });
  };

  const openModal = () => {
    triggerLight();
    setModalVisible(true);
  };

  const formattedMinute = String(minute).padStart(2, '0');

  return (
    <>
      <LinearGradient
        colors={['#FFF0B3', '#FFF8DD', '#FFFFFF']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={[styles.card, shadows.card]}
      >
        <View style={styles.timeRow}>
          <Animated.View style={[styles.digitsCluster, timeScaleStyle]}>
            {/* Hour Unit */}
            <View style={styles.unitColumn}>
              <Pressable
                testID="hour-increment"
                onPress={() => stepHour(1)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Increase wake-up hour"
                style={({ pressed }) => [styles.stepperBtn, pressed && styles.stepperPressed]}
              >
                <Ionicons name="chevron-up" size={16} color={colors.secondaryText} />
              </Pressable>

              <Pressable
                testID="hour-display"
                onPress={openModal}
                accessibilityRole="adjustable"
                accessibilityLabel={`Wake-up hour ${hour}. Tap to choose hour`}
                style={({ pressed }) => [styles.digitTap, pressed && styles.digitPressed]}
              >
                <Text style={typography.displayTime}>{hour}</Text>
              </Pressable>

              <Pressable
                testID="hour-decrement"
                onPress={() => stepHour(-1)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Decrease wake-up hour"
                style={({ pressed }) => [styles.stepperBtn, pressed && styles.stepperPressed]}
              >
                <Ionicons name="chevron-down" size={16} color={colors.secondaryText} />
              </Pressable>
            </View>

            <Text style={[typography.displayTime, styles.colon]}>:</Text>

            {/* Minute Unit */}
            <View style={styles.unitColumn}>
              <Pressable
                testID="minute-increment"
                onPress={() => stepMinute(1)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Increase wake-up minute"
                style={({ pressed }) => [styles.stepperBtn, pressed && styles.stepperPressed]}
              >
                <Ionicons name="chevron-up" size={16} color={colors.secondaryText} />
              </Pressable>

              <Pressable
                testID="minute-display"
                onPress={openModal}
                accessibilityRole="adjustable"
                accessibilityLabel={`Wake-up minute ${formattedMinute}. Tap to choose minute`}
                style={({ pressed }) => [styles.digitTap, pressed && styles.digitPressed]}
              >
                <Text style={typography.displayTime}>{formattedMinute}</Text>
              </Pressable>

              <Pressable
                testID="minute-decrement"
                onPress={() => stepMinute(-1)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Decrease wake-up minute"
                style={({ pressed }) => [styles.stepperBtn, pressed && styles.stepperPressed]}
              >
                <Ionicons name="chevron-down" size={16} color={colors.secondaryText} />
              </Pressable>
            </View>

            <Text style={[typography.displayPeriod, styles.inlinePeriod]}>
              {period}
            </Text>
          </Animated.View>

          {/* Stacked AM / PM Selector */}
          <View style={styles.periodColumn}>
            {['AM', 'PM'].map((item) => {
              const isSelected = period === item;
              return (
                <Pressable
                  key={item}
                  testID={`period-${item}`}
                  onPress={() => selectPeriod(item)}
                  hitSlop={4}
                  accessibilityRole="radio"
                  accessibilityLabel={`Select ${item}`}
                  accessibilityState={{ selected: isSelected }}
                  style={({ pressed }) => [
                    styles.periodPill,
                    isSelected ? styles.periodPillActive : styles.periodPillInactive,
                    pressed && styles.periodPressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.periodPillText,
                      isSelected ? styles.periodTextActive : styles.periodTextInactive,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </LinearGradient>

      <SunriseTimePickerModal
        visible={modalVisible}
        hour={hour}
        minute={minute}
        period={period}
        onClose={() => setModalVisible(false)}
        onConfirm={(nextTime) => onChange?.(nextTime)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#EFE4BF',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  digitsCluster: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingRight: spacing.sm,
  },
  unitColumn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperBtn: {
    paddingVertical: 2,
    paddingHorizontal: 10,
    opacity: 0.48,
  },
  stepperPressed: {
    opacity: 1,
  },
  digitTap: {
    borderRadius: radii.sm,
    paddingHorizontal: 3,
  },
  digitPressed: {
    backgroundColor: 'rgba(255, 200, 61, 0.25)',
  },
  colon: {
    marginHorizontal: 2,
    marginBottom: 4,
  },
  inlinePeriod: {
    marginLeft: 6,
    marginTop: 18,
  },
  periodColumn: {
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodPill: {
    width: 44,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodPillActive: {
    backgroundColor: colors.primaryBlue,
  },
  periodPillInactive: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.subtleBorder,
  },
  periodPressed: {
    opacity: 0.85,
  },
  periodPillText: {
    fontFamily: typography.badge.fontFamily,
    fontSize: 12.5,
  },
  periodTextActive: {
    color: colors.white,
  },
  periodTextInactive: {
    color: colors.secondaryText,
  },
});

export default TimePicker;

