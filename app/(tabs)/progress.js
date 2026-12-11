import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import colors from '../../src/theme/colors';
import typography from '../../src/theme/typography';
import shadows from '../../src/theme/shadows';
import { radii, spacing } from '../../src/theme/spacing';
import { useAlarmsStore } from '../../src/stores/alarmsStore';
import { useAlarmReadinessStore } from '../../src/stores/alarmReadinessStore';

export default function ProgressPreviewScreen() {
  const alarms = useAlarmsStore((state) => state.alarms);
  const notificationsStatus = useAlarmReadinessStore(
    (state) => state.notificationsStatus
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" backgroundColor={colors.white} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Sunrise Streak</Text>
        </View>
        <Text style={typography.headingMedium}>Your Morning Progress</Text>
        <Text style={typography.body}>
          Complete your sunrise alarms to grow a 7-day wake consistency streak. Test alarms never affect your streak.
        </Text>

        <View style={[styles.summaryCard, shadows.card]}>
          <View style={styles.statRow}>
            <Ionicons name="flame-outline" size={22} color="#D98200" />
            <View style={styles.statCopy}>
              <Text style={styles.statValue}>0 days</Text>
              <Text style={styles.statLabel}>Current sunrise streak</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.statRow}>
            <Ionicons name="alarm-outline" size={22} color={colors.primaryBlue} />
            <View style={styles.statCopy}>
              <Text style={styles.statValue}>{alarms.length}</Text>
              <Text style={styles.statLabel}>Scheduled alarms configured</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.statRow}>
            <Ionicons name="shield-checkmark-outline" size={22} color={colors.success} />
            <View style={styles.statCopy}>
              <Text style={styles.statValue}>
                {notificationsStatus === 'granted' ? 'Ready' : 'Needs setup'}
              </Text>
              <Text style={styles.statLabel}>Notification & alarm readiness</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.softMint,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  badgeText: {
    fontFamily: typography.badge.fontFamily,
    fontSize: 12,
    color: colors.success,
  },
  summaryCard: {
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.subtleBorder,
    padding: spacing.md,
    gap: spacing.sm,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
  },
  statCopy: {
    flex: 1,
  },
  statValue: {
    fontFamily: typography.cardTitle.fontFamily,
    fontSize: 16,
    color: colors.primaryText,
  },
  statLabel: {
    fontFamily: typography.bodySmall.fontFamily,
    fontSize: 13,
    color: colors.secondaryText,
  },
  divider: {
    height: 1,
    backgroundColor: colors.subtleBorder,
  },
});

