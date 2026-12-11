import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../theme/colors';
import typography from '../theme/typography';
import shadows from '../theme/shadows';
import { radii, spacing } from '../theme/spacing';
import { ALARM_SOUNDS, SNOOZE_OPTIONS } from '../constants/alarms';
import DaySelector from './DaySelector';
import MissionSelector from './MissionSelector';
import Button from './Button';
import useHaptics from '../hooks/useHaptics';
import useReducedMotion from '../hooks/useReducedMotion';
import {
  startTestAlarmSound,
  stopTestAlarmSound,
} from '../services/testAlarmAudioService';

function EditorSheet({ visible, title, onClose, children }) {
  const reducedMotion = useReducedMotion();

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reducedMotion ? 'none' : 'fade'}
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFillObject}
          onPress={onClose}
          accessibilityLabel={`Close ${title}`}
        />
        <View style={[styles.sheet, shadows.card]}>
          <View style={styles.sheetHeader}>
            <Text style={typography.cardTitle}>{title}</Text>
            <Pressable
              onPress={onClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={`Close ${title}`}
            >
              <Ionicons name="close" size={22} color={colors.secondaryText} />
            </Pressable>
          </View>
          {children}
        </View>
      </View>
    </Modal>
  );
}

export function LabelEditorModal({ visible, value, onClose, onSave }) {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    if (visible) {
      setDraft(value || '');
    }
  }, [visible, value]);

  return (
    <EditorSheet visible={visible} title="Alarm label" onClose={onClose}>
      <TextInput
        testID="alarm-label-input"
        value={draft}
        onChangeText={setDraft}
        placeholder="Weekday Wake-up"
        placeholderTextColor={colors.mutedText}
        maxLength={48}
        autoFocus
        style={styles.textInput}
      />
      <Button
        testID="save-label-btn"
        title="Done"
        onPress={() => {
          onSave?.(draft);
          onClose?.();
        }}
      />
    </EditorSheet>
  );
}

export function RepeatDaysModal({ visible, selectedDays, onClose, onSave }) {
  const [draftDays, setDraftDays] = useState(selectedDays);

  useEffect(() => {
    if (visible) {
      setDraftDays(Array.isArray(selectedDays) ? [...selectedDays] : []);
    }
  }, [visible, selectedDays]);

  const toggleDay = (dayIndex) => {
    setDraftDays((prev) =>
      prev.includes(dayIndex)
        ? prev.filter((d) => d !== dayIndex)
        : [...prev, dayIndex].sort((a, b) => a - b)
    );
  };

  return (
    <EditorSheet visible={visible} title="Repeat days" onClose={onClose}>
      <View style={styles.sheetSection}>
        <DaySelector selectedDays={draftDays} onToggleDay={toggleDay} />
      </View>
      <Button
        testID="save-repeat-btn"
        title="Apply repeat days"
        onPress={() => {
          onSave?.(draftDays);
          onClose?.();
        }}
      />
    </EditorSheet>
  );
}

export function MissionPickerModal({ visible, selectedMission, onClose, onSelect }) {
  return (
    <EditorSheet visible={visible} title="Choose mission" onClose={onClose}>
      <View style={styles.sheetSection}>
        <MissionSelector
          selectedMission={selectedMission}
          onSelectMission={(missionId) => {
            onSelect?.(missionId);
            onClose?.();
          }}
        />
      </View>
    </EditorSheet>
  );
}

export function SoundPickerModal({ visible, selectedSound, onClose, onSelect }) {
  const { triggerSelection } = useHaptics();
  const [previewingId, setPreviewingId] = useState(null);

  useEffect(() => {
    if (!visible) {
      setPreviewingId(null);
      stopTestAlarmSound();
    }
    return () => {
      stopTestAlarmSound();
    };
  }, [visible]);

  const handlePickSound = async (soundId) => {
    triggerSelection();
    onSelect?.(soundId);
    setPreviewingId(soundId);
    await startTestAlarmSound();
  };

  return (
    <EditorSheet visible={visible} title="Alarm sound" onClose={onClose}>
      <View style={styles.optionList}>
        {ALARM_SOUNDS.map((sound) => {
          const active = selectedSound === sound.id;
          return (
            <Pressable
              key={sound.id}
              testID={`sound-option-${sound.id}`}
              onPress={() => handlePickSound(sound.id)}
              style={[styles.optionRow, active && styles.optionRowActive]}
            >
              <View style={styles.optionCopy}>
                <Text style={styles.optionTitle}>{sound.title}</Text>
                <Text style={styles.optionSubtitle}>
                  {previewingId === sound.id ? 'Playing preview…' : sound.subtitle}
                </Text>
              </View>
              <Ionicons
                name={active ? 'checkmark-circle' : 'musical-note-outline'}
                size={20}
                color={active ? colors.primaryBlue : colors.mutedText}
              />
            </Pressable>
          );
        })}
      </View>
      <Button title="Done" onPress={onClose} />
    </EditorSheet>
  );
}

export function SnoozePickerModal({ visible, selectedSnooze, onClose, onSelect }) {
  const { triggerSelection } = useHaptics();

  return (
    <EditorSheet visible={visible} title="Snooze duration" onClose={onClose}>
      <View style={styles.optionList}>
        {SNOOZE_OPTIONS.map((option) => {
          const active = selectedSnooze === option.minutes;
          return (
            <Pressable
              key={option.minutes}
              testID={`snooze-option-${option.minutes}`}
              onPress={() => {
                triggerSelection();
                onSelect?.(option.minutes);
                onClose?.();
              }}
              style={[styles.optionRow, active && styles.optionRowActive]}
            >
              <Text style={styles.optionTitle}>{option.label}</Text>
              {active ? (
                <Ionicons name="checkmark-circle" size={20} color={colors.primaryBlue} />
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </EditorSheet>
  );
}

export function DeleteAlarmConfirmModal({ visible, alarmLabel, onCancel, onConfirm, loading }) {
  return (
    <EditorSheet visible={visible} title="Delete this alarm?" onClose={onCancel}>
      <Text style={[typography.bodySmall, styles.confirmCopy]}>
        "{alarmLabel}" will be removed from your scheduled alarms. This does not affect your streak history.
      </Text>
      <View style={styles.confirmActions}>
        <Button
          testID="confirm-delete-alarm"
          title="Delete alarm"
          variant="dangerOutline"
          loading={loading}
          onPress={onConfirm}
        />
        <Button
          testID="cancel-delete-alarm"
          title="Keep alarm"
          variant="secondary"
          onPress={onCancel}
        />
      </View>
    </EditorSheet>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(20, 33, 61, 0.38)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sheetSection: {
    marginBottom: spacing.md,
  },
  textInput: {
    height: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chipSurface,
    paddingHorizontal: spacing.md,
    fontFamily: typography.optionLabel.fontFamily,
    fontSize: 15,
    color: colors.primaryText,
    marginBottom: spacing.md,
  },
  optionList: {
    gap: 8,
    marginBottom: spacing.md,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: 13,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.subtleBorder,
    backgroundColor: colors.chipSurface,
  },
  optionRowActive: {
    backgroundColor: colors.primaryBlueSoft,
    borderColor: colors.primaryBlue,
  },
  optionCopy: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    fontFamily: typography.sectionLabel.fontFamily,
    fontSize: 14.5,
    color: colors.primaryText,
  },
  optionSubtitle: {
    fontFamily: typography.bodySmall.fontFamily,
    fontSize: 12.5,
    color: colors.secondaryText,
  },
  confirmCopy: {
    marginBottom: spacing.md,
  },
  confirmActions: {
    gap: 10,
  },
});

