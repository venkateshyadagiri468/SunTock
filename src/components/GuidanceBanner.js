import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../theme/colors';
import typography from '../theme/typography';
import { radii, spacing } from '../theme/spacing';
import { ALARM_READINESS_COPY } from '../constants/onboarding';
import useHaptics from '../hooks/useHaptics';

export function GuidanceBanner({ onPress, testID = 'backup-guidance-banner' }) {
  const { triggerLight } = useHaptics();

  const inner = (
    <View style={styles.inner}>
      <View style={styles.titleRow}>
        <Ionicons
          name="information-circle-outline"
          size={18}
          color={colors.primaryText}
        />
        <Text style={styles.title}>{ALARM_READINESS_COPY.guidanceTitle}</Text>
      </View>
      <Text style={styles.body}>{ALARM_READINESS_COPY.guidanceBody}</Text>
    </View>
  );

  if (!onPress) {
    return (
      <View testID={testID} style={styles.card}>
        {inner}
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
      accessibilityLabel={`${ALARM_READINESS_COPY.guidanceTitle}. ${ALARM_READINESS_COPY.guidanceBody}`}
      accessibilityHint="Opens system settings to check battery or Do Not Disturb alarm exceptions"
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {inner}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.softYellow,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EFE0A0',
    padding: spacing.md,
  },
  pressed: {
    opacity: 0.9,
  },
  inner: {
    gap: 5,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontFamily: typography.sectionLabel.fontFamily,
    fontSize: 14,
    lineHeight: 20,
    color: colors.primaryText,
  },
  body: {
    fontFamily: typography.bodySmall.fontFamily,
    fontSize: 13,
    lineHeight: 19,
    color: '#4B3E1E',
    marginLeft: 26,
  },
});

export default GuidanceBanner;

