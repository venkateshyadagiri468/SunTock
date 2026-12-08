import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import colors from '../theme/colors';
import typography from '../theme/typography';
import shadows from '../theme/shadows';
import { radii, spacing } from '../theme/spacing';
import {
  ALARM_PERMISSION_STATES,
  ALARM_READINESS_COPY,
} from '../constants/onboarding';
import useHaptics from '../hooks/useHaptics';

function getPillAppearance(state, type) {
  if (type === 'fallback') {
    if (state === ALARM_PERMISSION_STATES.ACTIVE) {
      return {
        label: 'Active',
        bg: colors.softPeach,
        textColor: '#B45309',
      };
    }
    return {
      label: 'Standby',
      bg: colors.skyBlueSurface,
      textColor: colors.primaryBlue,
    };
  }

  if (
    state === ALARM_PERMISSION_STATES.AUTHORIZED ||
    state === ALARM_PERMISSION_STATES.GRANTED
  ) {
    return {
      label: type === 'exact' ? 'Authorized' : 'Granted',
      bg: colors.softMint,
      textColor: '#138457',
    };
  }

  if (state === ALARM_PERMISSION_STATES.DENIED) {
    return {
      label: 'Denied',
      bg: colors.softPeach,
      textColor: '#B45309',
    };
  }

  return {
    label: type === 'exact' ? 'Allow' : 'Enable',
    bg: colors.softYellow,
    textColor: colors.warmGoldText,
  };
}

function ReadinessRow({
  title,
  subtitle,
  pill,
  onPress,
  testID,
  accessibilityHint,
}) {
  const { triggerLight } = useHaptics();

  const content = (
    <View style={styles.rowInner}>
      <View style={styles.textCol}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowSubtitle}>{subtitle}</Text>
      </View>

      <View style={[styles.pill, { backgroundColor: pill.bg }]}>
        <Text style={[styles.pillText, { color: pill.textColor }]}>
          {pill.label}
        </Text>
      </View>
    </View>
  );

  if (!onPress) {
    return (
      <View
        testID={testID}
        style={styles.rowContainer}
        accessible
        accessibilityLabel={`${title}. ${subtitle}. Status: ${pill.label}`}
      >
        {content}
      </View>
    );
  }

  return (
    <Pressable
      testID={testID}
      onPress={() => {
        triggerLight();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}. Status: ${pill.label}`}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => [styles.rowContainer, pressed && styles.rowPressed]}
    >
      {content}
    </Pressable>
  );
}

export function PermissionReadinessCard({
  exactAlarmStatus,
  notificationsStatus,
  fallbackModeActive,
  onPressExactAlarm,
  onPressNotifications,
}) {
  const exactPill = getPillAppearance(exactAlarmStatus, 'exact');
  const notificationsPill = getPillAppearance(notificationsStatus, 'notifications');
  const fallbackPill = getPillAppearance(
    fallbackModeActive
      ? ALARM_PERMISSION_STATES.ACTIVE
      : ALARM_PERMISSION_STATES.STANDBY,
    'fallback'
  );

  return (
    <View style={[styles.card, shadows.card]}>
      <ReadinessRow
        testID="readiness-row-exact-alarm"
        title={ALARM_READINESS_COPY.exactAlarmTitle}
        subtitle={ALARM_READINESS_COPY.exactAlarmSubtitle}
        pill={exactPill}
        onPress={onPressExactAlarm}
        accessibilityHint="Opens exact alarm authorization settings"
      />

      <View style={styles.divider} />

      <ReadinessRow
        testID="readiness-row-notifications"
        title={ALARM_READINESS_COPY.notificationsTitle}
        subtitle={ALARM_READINESS_COPY.notificationsSubtitle}
        pill={notificationsPill}
        onPress={onPressNotifications}
        accessibilityHint="Requests notification permission or opens lock-screen notification settings"
      />

      <View style={styles.divider} />

      <ReadinessRow
        testID="readiness-row-fallback"
        title={ALARM_READINESS_COPY.fallbackTitle}
        subtitle={
          fallbackModeActive
            ? ALARM_READINESS_COPY.fallbackActiveSubtitle
            : ALARM_READINESS_COPY.fallbackSubtitle
        }
        pill={fallbackPill}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cardBackground,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.subtleBorder,
    overflow: 'hidden',
  },
  rowContainer: {
    paddingHorizontal: spacing.md,
    paddingVertical: 15,
  },
  rowPressed: {
    backgroundColor: colors.chipSurface,
  },
  rowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  textCol: {
    flex: 1,
    gap: 3,
  },
  rowTitle: {
    fontFamily: typography.sectionLabel.fontFamily,
    fontSize: 14.5,
    lineHeight: 20,
    color: colors.primaryText,
  },
  rowSubtitle: {
    fontFamily: typography.bodySmall.fontFamily,
    fontSize: 12.5,
    lineHeight: 17,
    color: colors.secondaryText,
  },
  pill: {
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillText: {
    fontFamily: typography.badge.fontFamily,
    fontSize: 12,
    lineHeight: 15,
  },
  divider: {
    height: 1,
    backgroundColor: colors.subtleBorder,
  },
});

export default PermissionReadinessCard;

