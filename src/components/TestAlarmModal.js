import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import colors from '../theme/colors';
import typography from '../theme/typography';
import { radii, spacing } from '../theme/spacing';
import SunClockEmblem from './SunClockEmblem';
import Button from './Button';
import useReducedMotion from '../hooks/useReducedMotion';

export function TestAlarmModal({
  visible,
  result,
  onDismiss,
}) {
  const reducedMotion = useReducedMotion();
  const isReminderOnly = Boolean(result?.reminderOnly);

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reducedMotion ? 'none' : 'fade'}
      onRequestClose={onDismiss}
    >
      <View style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFillObject}
          onPress={onDismiss}
          accessibilityLabel="Stop test alarm"
        />

        <View style={styles.cardShell}>
          <LinearGradient
            colors={['#FFF4C8', '#FFFFFF']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 0.55 }}
            style={styles.card}
          >
            <View style={styles.emblemWrap}>
              <SunClockEmblem size={68} />
            </View>

            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {isReminderOnly ? 'Reminder-only preview' : 'Test alarm ringing'}
              </Text>
            </View>

            <Text style={[typography.headingMedium, styles.timeTitle]}>
              {result?.wakeTimeLabel || '7:00 AM'}
            </Text>
            <Text style={[typography.bodySmall, styles.subtitle]}>
              Mission ready: {result?.missionTitle || 'Brain Spark'}
            </Text>

            <View style={styles.statusList}>
              <View style={styles.statusItem}>
                <Ionicons
                  name={result?.delivered ? 'checkmark-circle' : 'notifications-off-outline'}
                  size={17}
                  color={result?.delivered ? colors.success : colors.warmGoldText}
                />
                <Text style={styles.statusText}>
                  {result?.delivered
                    ? 'Local test alarm notification dispatched'
                    : 'Notifications denied — running in-app reminder preview'}
                </Text>
              </View>

              <View style={styles.statusItem}>
                <Ionicons
                  name={result?.soundStarted ? 'volume-high-outline' : 'phone-portrait-outline'}
                  size={17}
                  color={colors.primaryBlue}
                />
                <Text style={styles.statusText}>
                  {result?.soundStarted
                    ? 'Sunrise chime audio preview playing'
                    : 'Haptic wake alert preview active'}
                </Text>
              </View>
            </View>

            <Button
              testID="dismiss-test-alarm"
              title="Stop test alarm"
              onPress={onDismiss}
              style={styles.stopBtn}
            />
          </LinearGradient>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(20, 33, 61, 0.5)',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  cardShell: {
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: '#EFE4BF',
    backgroundColor: colors.white,
    overflow: 'hidden',
  },
  card: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  emblemWrap: {
    marginBottom: spacing.md,
  },
  badge: {
    backgroundColor: colors.softYellow,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: spacing.sm,
  },
  badgeText: {
    fontFamily: typography.badge.fontFamily,
    fontSize: 12,
    color: colors.warmGoldText,
  },
  timeTitle: {
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  statusList: {
    width: '100%',
    backgroundColor: colors.chipSurface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.subtleBorder,
    padding: spacing.sm,
    gap: 8,
    marginBottom: spacing.lg,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusText: {
    flex: 1,
    fontFamily: typography.bodySmall.fontFamily,
    fontSize: 12.5,
    color: colors.primaryText,
  },
  stopBtn: {
    width: '100%',
  },
});

export default TestAlarmModal;

