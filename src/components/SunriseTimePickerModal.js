import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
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

/**
 * Shared Sunrise Time Picker bottom sheet modal used by both A05 and B04.
 */
export function SunriseTimePickerModal({
  visible,
  hour,
  minute,
  period,
  title = 'Choose wake-up time',
  onClose,
  onConfirm,
}) {
  const [draftHour, setDraftHour] = useState(hour);
  const [draftMinute, setDraftMinute] = useState(minute);
  const [draftPeriod, setDraftPeriod] = useState(period);

  const reducedMotion = useReducedMotion();
  const { triggerSelection } = useHaptics();

  useEffect(() => {
    if (visible) {
      setDraftHour(hour);
      setDraftMinute(minute);
      setDraftPeriod(period);
    }
  }, [visible, hour, minute, period]);

  const applyDraft = () => {
    triggerSelection();
    onConfirm?.({ hour: draftHour, minute: draftMinute, period: draftPeriod });
    onClose?.();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reducedMotion ? 'none' : 'fade'}
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <Pressable
          style={StyleSheet.absoluteFillObject}
          onPress={onClose}
          accessibilityLabel="Close time picker"
        />
        <View style={[styles.modalSheet, shadows.card]}>
          <View style={styles.modalHeader}>
            <Text style={typography.cardTitle}>{title}</Text>
            <Pressable
              onPress={onClose}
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
  );
}

const styles = StyleSheet.create({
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

export default SunriseTimePickerModal;

