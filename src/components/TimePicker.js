import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Modal,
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
import useHaptics from '../hooks/useHaptics';
import useReducedMotion from '../hooks/useReducedMotion';

const HOURS = Array.from({ length: 12 }, (_, idx) => idx + 1);
const MINUTES = Array.from({ length: 60 }, (_, idx) => idx);
const QUICK_MINUTES = [0, 15, 30, 45];

export function TimePicker({ hour, minute, period, onChange }) {
  const [modalVisible, setModalVisible] = useState(false);
  const [draftHour, setDraftHour] = useState(hour);
  const [draftMinute, setDraftMinute] = useState(minute);
  const [draftPeriod, setDraftPeriod] = useState(period);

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
    setDraftHour(hour);
    setDraftMinute(minute);
    setDraftPeriod(period);
    setModalVisible(true);
  };

  const applyDraft = () => {
    triggerSelection();
    onChange?.({ hour: draftHour, minute: draftMinute, period: draftPeriod });
    setModalVisible(false);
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

      {/* Sunrise Time Picker Sheet Modal for fast direct Hour & Minute selection */}
      <Modal
        visible={modalVisible}
        transparent
        animationType={reducedMotion ? 'none' : 'fade'}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFillObject}
            onPress={() => setModalVisible(false)}
            accessibilityLabel="Close time picker"
          />
          <View style={[styles.modalSheet, shadows.card]}>
            <View style={styles.modalHeader}>
              <Text style={typography.cardTitle}>Choose wake-up time</Text>
              <Pressable
                onPress={() => setModalVisible(false)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Cancel time selection"
              >
                <Ionicons name="close" size={22} color={colors.secondaryText} />
              </Pressable>
            </View>

            <View style={styles.quickPresetsRow}>
              {QUICK_MINUTES.map((preset) => {
                const isPresetActive = draftMinute === preset;
                return (
                  <Pressable
                    key={preset}
                    onPress={() => {
                      triggerSelection();
                      setDraftMinute(preset);
                    }}
                    style={[
                      styles.presetChip,
                      isPresetActive && styles.presetChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.presetText,
                        isPresetActive && styles.presetTextActive,
                      ]}
                    >
                      :{String(preset).padStart(2, '0')}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.columnsRow}>
              <View style={styles.pickerCol}>
                <Text style={styles.colTitle}>Hour</Text>
                <FlatList
                  data={HOURS}
                  keyExtractor={(item) => `h-${item}`}
                  style={styles.wheelList}
                  showsVerticalScrollIndicator={false}
                  renderItem={({ item }) => {
                    const active = draftHour === item;
                    return (
                      <Pressable
                        onPress={() => {
                          triggerSelection();
                          setDraftHour(item);
                        }}
                        style={[styles.wheelItem, active && styles.wheelItemActive]}
                      >
                        <Text
                          style={[
                            styles.wheelItemText,
                            active && styles.wheelItemTextActive,
                          ]}
                        >
                          {item}
                        </Text>
                      </Pressable>
                    );
                  }}
                />
              </View>

              <View style={styles.pickerCol}>
                <Text style={styles.colTitle}>Minute</Text>
                <FlatList
                  data={MINUTES}
                  keyExtractor={(item) => `m-${item}`}
                  style={styles.wheelList}
                  showsVerticalScrollIndicator={false}
                  renderItem={({ item }) => {
                    const active = draftMinute === item;
                    return (
                      <Pressable
                        onPress={() => {
                          triggerSelection();
                          setDraftMinute(item);
                        }}
                        style={[styles.wheelItem, active && styles.wheelItemActive]}
                      >
                        <Text
                          style={[
                            styles.wheelItemText,
                            active && styles.wheelItemTextActive,
                          ]}
                        >
                          {String(item).padStart(2, '0')}
                        </Text>
                      </Pressable>
                    );
                  }}
                />
              </View>

              <View style={styles.modalPeriodCol}>
                <Text style={styles.colTitle}>Period</Text>
                <View style={styles.modalPeriodStack}>
                  {['AM', 'PM'].map((p) => {
                    const active = draftPeriod === p;
                    return (
                      <Pressable
                        key={p}
                        onPress={() => {
                          triggerSelection();
                          setDraftPeriod(p);
                        }}
                        style={[
                          styles.modalPeriodBtn,
                          active && styles.modalPeriodBtnActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.modalPeriodText,
                            active && styles.modalPeriodTextActive,
                          ]}
                        >
                          {p}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </View>

            <Pressable
              testID="confirm-time-modal"
              onPress={applyDraft}
              style={({ pressed }) => [
                styles.confirmModalBtn,
                pressed && { backgroundColor: colors.primaryBluePressed },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Apply selected wake-up time"
            >
              <Text style={typography.button}>
                Set {draftHour}:{String(draftMinute).padStart(2, '0')} {draftPeriod}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(20, 33, 61, 0.35)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  quickPresetsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: spacing.md,
  },
  presetChip: {
    flex: 1,
    height: 34,
    borderRadius: radii.pill,
    backgroundColor: colors.chipSurface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetChipActive: {
    backgroundColor: colors.softYellow,
    borderColor: colors.missionSelectedBorder,
  },
  presetText: {
    fontFamily: typography.badge.fontFamily,
    fontSize: 13,
    color: colors.secondaryText,
  },
  presetTextActive: {
    color: colors.primaryText,
  },
  columnsRow: {
    flexDirection: 'row',
    gap: 12,
    height: 196,
    marginBottom: spacing.md,
  },
  pickerCol: {
    flex: 1,
    alignItems: 'center',
  },
  modalPeriodCol: {
    width: 76,
    alignItems: 'center',
  },
  colTitle: {
    fontFamily: typography.badge.fontFamily,
    fontSize: 12,
    color: colors.secondaryText,
    marginBottom: 8,
  },
  wheelList: {
    width: '100%',
  },
  wheelItem: {
    height: 40,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  wheelItemActive: {
    backgroundColor: colors.primaryBlueSoft,
  },
  wheelItemText: {
    fontFamily: typography.optionLabel.fontFamily,
    fontSize: 18,
    color: colors.secondaryText,
    fontVariant: ['tabular-nums'],
  },
  wheelItemTextActive: {
    fontFamily: typography.cardTitle.fontFamily,
    color: colors.primaryBlue,
  },
  modalPeriodStack: {
    width: '100%',
    gap: 8,
    marginTop: 8,
  },
  modalPeriodBtn: {
    height: 44,
    borderRadius: radii.sm,
    backgroundColor: colors.chipSurface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalPeriodBtnActive: {
    backgroundColor: colors.primaryBlue,
    borderColor: colors.primaryBlue,
  },
  modalPeriodText: {
    fontFamily: typography.chipLabel.fontFamily,
    fontSize: 14,
    color: colors.secondaryText,
  },
  modalPeriodTextActive: {
    color: colors.white,
  },
  confirmModalBtn: {
    height: 50,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default TimePicker;

