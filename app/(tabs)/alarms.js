import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import SunCloudIllustration from '../../src/components/SunCloudIllustration';
import SunClockEmblem from '../../src/components/SunClockEmblem';
import Button from '../../src/components/Button';
import colors from '../../src/theme/colors';
import typography from '../../src/theme/typography';
import shadows from '../../src/theme/shadows';
import { radii, spacing } from '../../src/theme/spacing';
import { useAlarmsStore } from '../../src/stores/alarmsStore';
import {
  computeNextOccurrenceLabel,
  formatShortRepeatPattern,
  formatSnoozeLabel,
} from '../../src/utils/alarmUtils';
import {
  formatTimeDisplay,
  getMissionById,
} from '../../src/utils/onboardingValidation';
import useHaptics from '../../src/hooks/useHaptics';
import useReducedMotion from '../../src/hooks/useReducedMotion';

export default function AlarmsDashboardScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const { triggerLight, triggerSelection } = useHaptics();

  const alarms = useAlarmsStore((state) => state.alarms);
  const toggleAlarmEnabled = useAlarmsStore((state) => state.toggleAlarmEnabled);

  const [prefsModalVisible, setPrefsModalVisible] = useState(false);

  const illustrationWidth = Math.min(width - 48, 340);

  const handleCreateAlarm = () => {
    router.push({ pathname: '/alarms/edit', params: { mode: 'create' } });
  };

  const handleEditAlarm = (alarmId) => {
    triggerLight();
    router.push({ pathname: '/alarms/edit', params: { id: String(alarmId) } });
  };

  const handleTryMissionDemo = () => {
    router.push('/(tabs)/missions');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" backgroundColor={colors.white} />

      {/* Top Navigation Bar */}
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <SunClockEmblem size={22} />
          </View>
          <Text style={styles.brandText}>SunTock</Text>
        </View>

        <Pressable
          testID="b02-preferences-btn"
          onPress={() => {
            triggerLight();
            setPrefsModalVisible(true);
          }}
          accessibilityRole="button"
          accessibilityLabel="Open quick preferences and onboarding shortcuts"
          style={({ pressed }) => [
            styles.settingsBtn,
            pressed && styles.settingsBtnPressed,
          ]}
        >
          <Ionicons name="options-outline" size={18} color={colors.primaryText} />
        </Pressable>
      </View>

      {alarms.length === 0 ? (
        <ScrollView
          contentContainerStyle={styles.emptyContent}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <Animated.View
            entering={reducedMotion ? undefined : FadeInDown.duration(360)}
            style={styles.illustrationWrap}
          >
            <SunCloudIllustration width={illustrationWidth} />
          </Animated.View>

          <Animated.View
            entering={reducedMotion ? undefined : FadeInDown.delay(90).duration(340)}
            style={styles.emptyCopyBlock}
          >
            <Text style={[typography.headingMedium, styles.emptyHeading]}>
              {"Let's plan your first\nmorning."}
            </Text>
            <Text style={[typography.body, styles.emptySubtitle]}>
              Schedule a sunrise alarm or try a quick mission demo before bed.
            </Text>
          </Animated.View>

          <Animated.View
            entering={reducedMotion ? undefined : FadeInDown.delay(160).duration(340)}
            style={styles.emptyActions}
          >
            <Button
              testID="b02-create-alarm"
              title="Create alarm"
              iconName="alarm-outline"
              onPress={handleCreateAlarm}
              accessibilityHint="Opens the sunrise alarm editor"
            />
            <Button
              testID="b02-mission-demo"
              title="Try a mission demo"
              variant="secondary"
              onPress={handleTryMissionDemo}
              accessibilityHint="Opens quick wake-up mission demos"
            />
          </Animated.View>
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.listHeader}>
            <Text style={[typography.headingMedium, styles.listTitle]}>
              Your alarms
            </Text>
            <Pressable
              testID="alarms-add-btn"
              onPress={handleCreateAlarm}
              style={({ pressed }) => [
                styles.addChip,
                pressed && { opacity: 0.8 },
              ]}
            >
              <Ionicons name="add" size={16} color={colors.white} />
              <Text style={styles.addChipText}>New alarm</Text>
            </Pressable>
          </View>

          {alarms.map((alarm) => {
            const missionMeta = getMissionById(alarm.missionId);
            const nextText = computeNextOccurrenceLabel(
              alarm.wakeHour,
              alarm.wakeMinute,
              alarm.wakePeriod,
              alarm.repeatDays,
              alarm.enabled
            );
            return (
              <Pressable
                key={alarm.id}
                testID={`alarm-card-${alarm.id}`}
                onPress={() => handleEditAlarm(alarm.id)}
                accessibilityRole="button"
                accessibilityLabel={`Edit ${alarm.label} alarm at ${formatTimeDisplay(
                  alarm.wakeHour,
                  alarm.wakeMinute
                )} ${alarm.wakePeriod}`}
                style={({ pressed }) => [
                  styles.alarmCard,
                  shadows.card,
                  !alarm.enabled && styles.alarmCardPaused,
                  pressed && styles.alarmCardPressed,
                ]}
              >
                <View style={styles.alarmCardTop}>
                  <View style={styles.timeBlock}>
                    <Text style={styles.alarmDigits}>
                      {formatTimeDisplay(alarm.wakeHour, alarm.wakeMinute)}
                    </Text>
                    <Text style={styles.alarmPeriod}>{alarm.wakePeriod}</Text>
                  </View>

                  <Switch
                    testID={`alarm-switch-${alarm.id}`}
                    value={alarm.enabled}
                    onValueChange={(nextValue) => {
                      triggerSelection();
                      toggleAlarmEnabled(alarm.id, nextValue);
                    }}
                    trackColor={{ false: '#CBD5E1', true: colors.primaryBlue }}
                    thumbColor={colors.white}
                  />
                </View>

                <Text style={styles.alarmLabelText}>{alarm.label}</Text>
                <Text style={styles.nextOccText}>{nextText}</Text>

                <View style={styles.metaRow}>
                  <View style={styles.metaPill}>
                    <Text style={styles.metaPillText}>
                      {formatShortRepeatPattern(alarm.repeatDays)}
                    </Text>
                  </View>
                  <View style={[styles.metaPill, styles.missionPill]}>
                    <Text style={styles.missionPillText}>
                      {missionMeta.title}
                    </Text>
                  </View>
                  <View style={styles.metaPill}>
                    <Text style={styles.metaPillText}>
                      Snooze: {formatSnoozeLabel(alarm.snoozeMinutes)}
                    </Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {/* Quick Preferences Sheet */}
      <Modal
        visible={prefsModalVisible}
        transparent
        animationType={reducedMotion ? 'none' : 'fade'}
        onRequestClose={() => setPrefsModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFillObject}
            onPress={() => setPrefsModalVisible(false)}
          />
          <View style={[styles.modalSheet, shadows.card]}>
            <View style={styles.modalHeader}>
              <Text style={typography.cardTitle}>SunTock Shortcuts</Text>
              <Pressable onPress={() => setPrefsModalVisible(false)} hitSlop={10}>
                <Ionicons name="close" size={22} color={colors.secondaryText} />
              </Pressable>
            </View>

            <View style={styles.shortcutList}>
              {[
                {
                  title: 'Wake-up Preferences',
                  subtitle: 'Adjust default morning time and mission',
                  route: '/onboarding/wake-preferences',
                  icon: 'sunny-outline',
                },
                {
                  title: 'Alarm Readiness',
                  subtitle: 'Check Exact Alarm & notification permissions',
                  route: '/onboarding/alarm-permissions',
                  icon: 'shield-checkmark-outline',
                },
                {
                  title: 'Test Alarm Preview',
                  subtitle: 'Run 0:03 countdown & chime check',
                  route: '/onboarding/test-alarm',
                  icon: 'notifications-outline',
                },
                {
                  title: 'Replay Onboarding',
                  subtitle: 'Restart from A02 Welcome flow',
                  route: '/onboarding/welcome',
                  icon: 'refresh-outline',
                },
              ].map((item) => (
                <Pressable
                  key={item.title}
                  onPress={() => {
                    setPrefsModalVisible(false);
                    router.push(item.route);
                  }}
                  style={styles.shortcutRow}
                >
                  <View style={styles.shortcutIcon}>
                    <Ionicons name={item.icon} size={18} color={colors.primaryBlue} />
                  </View>
                  <View style={styles.shortcutCopy}>
                    <Text style={styles.shortcutTitle}>{item.title}</Text>
                    <Text style={styles.shortcutSubtitle}>{item.subtitle}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.mutedText} />
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.softYellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    fontFamily: typography.heroTitle.fontFamily,
    fontSize: 19,
    lineHeight: 24,
    color: colors.primaryText,
  },
  settingsBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.subtleBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsBtnPressed: {
    backgroundColor: colors.chipSurface,
  },
  emptyContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  illustrationWrap: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  emptyCopyBlock: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    gap: spacing.xs,
  },
  emptyHeading: {
    textAlign: 'center',
  },
  emptySubtitle: {
    textAlign: 'center',
    maxWidth: 300,
  },
  emptyActions: {
    gap: spacing.sm,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  listTitle: {
    fontSize: 24,
  },
  addChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primaryBlue,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  addChipText: {
    fontFamily: typography.chipLabel.fontFamily,
    fontSize: 13,
    color: colors.white,
  },
  alarmCard: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.subtleBorder,
    padding: spacing.md,
    gap: 6,
  },
  alarmCardPaused: {
    opacity: 0.72,
    backgroundColor: colors.chipSurface,
  },
  alarmCardPressed: {
    borderColor: colors.primaryBlue,
  },
  alarmCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeBlock: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  alarmDigits: {
    fontFamily: typography.displayTime.fontFamily,
    fontSize: 34,
    lineHeight: 40,
    color: colors.primaryText,
    fontVariant: ['tabular-nums'],
  },
  alarmPeriod: {
    fontFamily: typography.sectionLabel.fontFamily,
    fontSize: 15,
    color: colors.secondaryText,
  },
  alarmLabelText: {
    fontFamily: typography.cardTitle.fontFamily,
    fontSize: 15.5,
    color: colors.primaryText,
  },
  nextOccText: {
    fontFamily: typography.bodySmall.fontFamily,
    fontSize: 13,
    color: colors.secondaryText,
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaPill: {
    backgroundColor: colors.chipSurface,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: colors.subtleBorder,
  },
  metaPillText: {
    fontFamily: typography.badge.fontFamily,
    fontSize: 11.5,
    color: colors.secondaryText,
  },
  missionPill: {
    backgroundColor: colors.primaryBlueSoft,
    borderColor: '#D6E2FF',
  },
  missionPillText: {
    fontFamily: typography.badge.fontFamily,
    fontSize: 11.5,
    color: colors.primaryBlue,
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
    marginBottom: spacing.md,
  },
  shortcutList: {
    gap: 10,
  },
  shortcutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.subtleBorder,
    backgroundColor: colors.chipSurface,
  },
  shortcutIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primaryBlueSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcutCopy: {
    flex: 1,
    gap: 2,
  },
  shortcutTitle: {
    fontFamily: typography.sectionLabel.fontFamily,
    fontSize: 14,
    color: colors.primaryText,
  },
  shortcutSubtitle: {
    fontFamily: typography.bodySmall.fontFamily,
    fontSize: 12.5,
    color: colors.secondaryText,
  },
});

