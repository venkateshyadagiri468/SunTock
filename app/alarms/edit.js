import React, { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Button from '../../src/components/Button';
import SunriseTimePickerModal from '../../src/components/SunriseTimePickerModal';
import {
  DeleteAlarmConfirmModal,
  LabelEditorModal,
  MissionPickerModal,
  RepeatDaysModal,
  SnoozePickerModal,
  SoundPickerModal,
} from '../../src/components/AlarmEditorModals';
import colors from '../../src/theme/colors';
import typography from '../../src/theme/typography';
import shadows from '../../src/theme/shadows';
import { radii, spacing } from '../../src/theme/spacing';
import { DEFAULT_ALARM_VALUES } from '../../src/constants/alarms';
import { useAlarmsStore } from '../../src/stores/alarmsStore';
import { useOnboardingStore } from '../../src/stores/onboardingStore';
import {
  computeNextOccurrenceLabel,
  formatShortRepeatPattern,
  formatSnoozeLabel,
  getAlarmSoundById,
} from '../../src/utils/alarmUtils';
import {
  formatTimeDisplay,
  getMissionById,
} from '../../src/utils/onboardingValidation';
import useHaptics from '../../src/hooks/useHaptics';

export default function EditAlarmScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { triggerLight, triggerSelection, triggerSuccess } = useHaptics();

  const existingAlarm = useAlarmsStore((state) =>
    params?.id ? state.getAlarmById(params.id) : null
  );
  const isSaving = useAlarmsStore((state) => state.isSaving);
  const saveError = useAlarmsStore((state) => state.saveError);
  const addAlarm = useAlarmsStore((state) => state.addAlarm);
  const updateAlarm = useAlarmsStore((state) => state.updateAlarm);
  const removeAlarm = useAlarmsStore((state) => state.removeAlarm);

  const prefHour = useOnboardingStore((state) => state.wakeHour);
  const prefMinute = useOnboardingStore((state) => state.wakeMinute);
  const prefPeriod = useOnboardingStore((state) => state.wakePeriod);
  const prefDays = useOnboardingStore((state) => state.repeatDays);
  const prefMission = useOnboardingStore((state) => state.preferredMission);

  const isCreateMode = params?.mode === 'create' || !existingAlarm;

  const [enabled, setEnabled] = useState(
    existingAlarm ? existingAlarm.enabled : DEFAULT_ALARM_VALUES.enabled
  );
  const [wakeHour, setWakeHour] = useState(
    existingAlarm ? existingAlarm.wakeHour : prefHour || DEFAULT_ALARM_VALUES.wakeHour
  );
  const [wakeMinute, setWakeMinute] = useState(
    existingAlarm
      ? existingAlarm.wakeMinute
      : typeof prefMinute === 'number'
      ? prefMinute
      : DEFAULT_ALARM_VALUES.wakeMinute
  );
  const [wakePeriod, setWakePeriod] = useState(
    existingAlarm ? existingAlarm.wakePeriod : prefPeriod || DEFAULT_ALARM_VALUES.wakePeriod
  );
  const [label, setLabel] = useState(
    existingAlarm ? existingAlarm.label : DEFAULT_ALARM_VALUES.label
  );
  const [repeatDays, setRepeatDays] = useState(
    existingAlarm
      ? [...existingAlarm.repeatDays]
      : [...(prefDays?.length ? prefDays : DEFAULT_ALARM_VALUES.repeatDays)]
  );
  const [missionId, setMissionId] = useState(
    existingAlarm
      ? existingAlarm.missionId
      : prefMission || DEFAULT_ALARM_VALUES.missionId
  );
  const [soundId, setSoundId] = useState(
    existingAlarm ? existingAlarm.soundId : DEFAULT_ALARM_VALUES.soundId
  );
  const [snoozeMinutes, setSnoozeMinutes] = useState(
    existingAlarm
      ? existingAlarm.snoozeMinutes
      : DEFAULT_ALARM_VALUES.snoozeMinutes
  );
  const [activeModal, setActiveModal] = useState(null);

  useEffect(() => {
    if (existingAlarm) {
      setEnabled(existingAlarm.enabled);
      setWakeHour(existingAlarm.wakeHour);
      setWakeMinute(existingAlarm.wakeMinute);
      setWakePeriod(existingAlarm.wakePeriod);
      setLabel(existingAlarm.label);
      setRepeatDays([...existingAlarm.repeatDays]);
      setMissionId(existingAlarm.missionId);
      setSoundId(existingAlarm.soundId);
      setSnoozeMinutes(existingAlarm.snoozeMinutes);
    }
  }, [existingAlarm?.id]);

  const handleSave = async () => {
    const payload = {
      label,
      wakeHour,
      wakeMinute,
      wakePeriod,
      repeatDays,
      missionId,
      soundId,
      snoozeMinutes,
      enabled,
    };

    const result = isCreateMode
      ? await addAlarm(payload)
      : await updateAlarm(existingAlarm.id, payload);

    if (result?.ok) {
      triggerSuccess();
      router.back();
    }
  };

  const handleConfirmDelete = async () => {
    if (!existingAlarm) {
      setActiveModal(null);
      router.back();
      return;
    }
    const result = await removeAlarm(existingAlarm.id);
    if (result?.ok) {
      triggerLight();
      setActiveModal(null);
      router.back();
    }
  };

  const missionMeta = getMissionById(missionId);
  const soundMeta = getAlarmSoundById(soundId);
  const nextOccurrenceText = computeNextOccurrenceLabel(
    wakeHour,
    wakeMinute,
    wakePeriod,
    repeatDays,
    enabled
  );

  const settingsRows = [
    {
      key: 'label',
      title: 'Label',
      value: label,
      accent: false,
      onPress: () => setActiveModal('label'),
    },
    {
      key: 'repeat',
      title: 'Repeat',
      value: formatShortRepeatPattern(repeatDays),
      accent: false,
      onPress: () => setActiveModal('repeat'),
    },
    {
      key: 'mission',
      title: 'Mission',
      value: missionMeta.title,
      accent: true,
      onPress: () => setActiveModal('mission'),
    },
    {
      key: 'sound',
      title: 'Sound',
      value: soundMeta.title,
      accent: true,
      onPress: () => setActiveModal('sound'),
    },
    {
      key: 'snooze',
      title: 'Snooze',
      value: formatSnoozeLabel(snoozeMinutes),
      accent: false,
      onPress: () => setActiveModal('snooze'),
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" backgroundColor={colors.white} />

      {/* Header */}
      <View style={styles.headerRow}>
        <Pressable
          testID="edit-alarm-cancel"
          onPress={() => {
            triggerLight();
            router.back();
          }}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Cancel editing alarm"
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>

        <Text style={styles.headerTitle}>
          {isCreateMode ? 'New alarm' : 'Edit alarm'}
        </Text>

        {isCreateMode ? (
          <View style={styles.headerSpacer} />
        ) : (
          <Pressable
            testID="edit-alarm-trash"
            onPress={() => {
              triggerLight();
              setActiveModal('delete');
            }}
            accessibilityRole="button"
            accessibilityLabel="Delete alarm"
            style={({ pressed }) => [
              styles.trashCircle,
              pressed && { backgroundColor: '#FAD7D7' },
            ]}
          >
            <Ionicons name="trash-outline" size={17} color={colors.error} />
          </Pressable>
        )}
      </View>

      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Alarm Enabled Card */}
        <View style={[styles.enabledCard, shadows.card]}>
          <View style={styles.enabledCopy}>
            <Text style={styles.enabledTitle}>Alarm enabled</Text>
            <Text
              style={[
                styles.enabledSubtitle,
                enabled ? styles.armedText : styles.pausedText,
              ]}
            >
              {enabled ? 'Armed · Native AlarmKit' : 'Paused · Alarm off'}
            </Text>
          </View>
          <Switch
            testID="edit-alarm-enabled-switch"
            value={enabled}
            onValueChange={(nextVal) => {
              triggerSelection();
              setEnabled(nextVal);
            }}
            trackColor={{ false: '#CBD5E1', true: colors.primaryBlue }}
            thumbColor={colors.white}
          />
        </View>

        {/* Sunrise Time Display Card */}
        <Pressable
          testID="edit-alarm-time-card"
          onPress={() => {
            triggerLight();
            setActiveModal('time');
          }}
          accessibilityRole="button"
          accessibilityLabel={`Wake time ${formatTimeDisplay(
            wakeHour,
            wakeMinute
          )} ${wakePeriod}. Tap to change time`}
        >
          <LinearGradient
            colors={['#FFF0B3', '#FFF9E2', '#FFFFFF']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={[styles.timeCard, shadows.card]}
          >
            <View style={styles.timeValueRow}>
              <Text style={styles.timeDigits}>
                {formatTimeDisplay(wakeHour, wakeMinute)}
              </Text>
              <Text style={styles.timePeriod}>{wakePeriod}</Text>
            </View>
            <Text style={styles.nextOccSubtitle}>{nextOccurrenceText}</Text>
          </LinearGradient>
        </Pressable>

        {/* Grouped Settings Card */}
        <View style={[styles.settingsCard, shadows.card]}>
          {settingsRows.map((row, idx) => (
            <React.Fragment key={row.key}>
              {idx > 0 ? <View style={styles.rowDivider} /> : null}
              <Pressable
                testID={`edit-row-${row.key}`}
                onPress={() => {
                  triggerLight();
                  row.onPress();
                }}
                accessibilityRole="button"
                accessibilityLabel={`${row.title}: ${row.value}`}
                style={({ pressed }) => [
                  styles.settingRow,
                  pressed && styles.settingRowPressed,
                ]}
              >
                <Text style={styles.settingLabel}>{row.title}</Text>
                <Text
                  numberOfLines={1}
                  style={[
                    styles.settingValue,
                    row.accent ? styles.settingValueAccent : styles.settingValueDefault,
                  ]}
                >
                  {row.value}
                </Text>
              </Pressable>
            </React.Fragment>
          ))}
        </View>

        {saveError ? (
          <View style={styles.errorBanner} accessibilityRole="alert">
            <Ionicons name="alert-circle" size={18} color={colors.error} />
            <Text style={styles.errorText}>{saveError}</Text>
          </View>
        ) : null}
      </ScrollView>

      {/* Footer CTAs */}
      <View style={styles.footer}>
        <Button
          testID="edit-alarm-save"
          title={isCreateMode ? 'Save alarm' : 'Update alarm'}
          loading={isSaving}
          onPress={handleSave}
        />
        {!isCreateMode ? (
          <Button
            testID="edit-alarm-delete"
            title="Delete alarm"
            variant="dangerOutline"
            onPress={() => setActiveModal('delete')}
          />
        ) : null}
      </View>

      {/* Editor Modals */}
      <SunriseTimePickerModal
        visible={activeModal === 'time'}
        hour={wakeHour}
        minute={wakeMinute}
        period={wakePeriod}
        onClose={() => setActiveModal(null)}
        onConfirm={({ hour, minute, period }) => {
          setWakeHour(hour);
          setWakeMinute(minute);
          setWakePeriod(period);
        }}
      />

      <LabelEditorModal
        visible={activeModal === 'label'}
        value={label}
        onClose={() => setActiveModal(null)}
        onSave={setLabel}
      />

      <RepeatDaysModal
        visible={activeModal === 'repeat'}
        selectedDays={repeatDays}
        onClose={() => setActiveModal(null)}
        onSave={setRepeatDays}
      />

      <MissionPickerModal
        visible={activeModal === 'mission'}
        selectedMission={missionId}
        onClose={() => setActiveModal(null)}
        onSelect={setMissionId}
      />

      <SoundPickerModal
        visible={activeModal === 'sound'}
        selectedSound={soundId}
        onClose={() => setActiveModal(null)}
        onSelect={setSoundId}
      />

      <SnoozePickerModal
        visible={activeModal === 'snooze'}
        selectedSnooze={snoozeMinutes}
        onClose={() => setActiveModal(null)}
        onSelect={setSnoozeMinutes}
      />

      <DeleteAlarmConfirmModal
        visible={activeModal === 'delete'}
        alarmLabel={label}
        loading={isSaving}
        onCancel={() => setActiveModal(null)}
        onConfirm={handleConfirmDelete}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  flex: {
    flex: 1,
  },
  headerRow: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  cancelText: {
    fontFamily: typography.skipAction.fontFamily,
    fontSize: 15,
    color: colors.secondaryText,
  },
  headerTitle: {
    fontFamily: typography.cardTitle.fontFamily,
    fontSize: 17,
    color: colors.primaryText,
  },
  headerSpacer: {
    width: 36,
  },
  trashCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.dangerSurface,
    borderWidth: 1,
    borderColor: '#FAD4D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  enabledCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.subtleBorder,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  enabledCopy: {
    flex: 1,
    gap: 2,
  },
  enabledTitle: {
    fontFamily: typography.sectionLabel.fontFamily,
    fontSize: 15,
    color: colors.primaryText,
  },
  enabledSubtitle: {
    fontFamily: typography.badge.fontFamily,
    fontSize: 12.5,
  },
  armedText: {
    color: colors.success,
  },
  pausedText: {
    color: colors.secondaryText,
  },
  timeCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#EFE4BF',
    paddingVertical: 22,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  timeValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  timeDigits: {
    fontFamily: typography.displayTime.fontFamily,
    fontSize: 44,
    lineHeight: 50,
    letterSpacing: -1.2,
    color: colors.primaryText,
    fontVariant: ['tabular-nums'],
  },
  timePeriod: {
    fontFamily: typography.sectionLabel.fontFamily,
    fontSize: 17,
    color: colors.secondaryText,
  },
  nextOccSubtitle: {
    fontFamily: typography.bodySmall.fontFamily,
    fontSize: 12.5,
    color: colors.secondaryText,
    marginTop: 6,
  },
  settingsCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.subtleBorder,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: 15,
    gap: 12,
  },
  settingRowPressed: {
    backgroundColor: colors.chipSurface,
  },
  rowDivider: {
    height: 1,
    backgroundColor: colors.subtleBorder,
  },
  settingLabel: {
    fontFamily: typography.optionLabel.fontFamily,
    fontSize: 14.5,
    color: colors.secondaryText,
  },
  settingValue: {
    flex: 1,
    textAlign: 'right',
    fontFamily: typography.sectionLabel.fontFamily,
    fontSize: 14.5,
  },
  settingValueDefault: {
    color: colors.primaryText,
  },
  settingValueAccent: {
    color: colors.primaryBlue,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.dangerSurface,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  errorText: {
    flex: 1,
    fontFamily: typography.bodySmall.fontFamily,
    fontSize: 13,
    color: colors.error,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.md,
    gap: 10,
    backgroundColor: colors.white,
  },
});

