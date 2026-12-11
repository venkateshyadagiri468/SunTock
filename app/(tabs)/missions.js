import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import colors from '../../src/theme/colors';
import typography from '../../src/theme/typography';
import shadows from '../../src/theme/shadows';
import { radii, spacing } from '../../src/theme/spacing';
import { PREFERRED_MISSIONS } from '../../src/constants/onboarding';
import Button from '../../src/components/Button';
import useHaptics from '../../src/hooks/useHaptics';

export default function MissionsPreviewScreen() {
  const router = useRouter();
  const { triggerSelection } = useHaptics();
  const [selectedDemoId, setSelectedDemoId] = useState(PREFERRED_MISSIONS[0].id);

  const selectedMission =
    PREFERRED_MISSIONS.find((m) => m.id === selectedDemoId) || PREFERRED_MISSIONS[0];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" backgroundColor={colors.white} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Mission Demo Preview</Text>
        </View>
        <Text style={[typography.headingMedium, styles.heading]}>
          Morning Missions
        </Text>
        <Text style={[typography.body, styles.subtitle]}>
          Preview how each 45-second SunTock mission wakes your focus gently before creating an alarm.
        </Text>

        <View style={styles.grid}>
          {PREFERRED_MISSIONS.map((mission) => {
            const active = mission.id === selectedDemoId;
            return (
              <Pressable
                key={mission.id}
                testID={`demo-mission-${mission.id}`}
                onPress={() => {
                  triggerSelection();
                  setSelectedDemoId(mission.id);
                }}
                style={[
                  styles.missionCard,
                  shadows.card,
                  active && styles.missionCardActive,
                ]}
              >
                <View style={styles.cardHeader}>
                  <Ionicons
                    name={active ? 'sunny' : 'compass-outline'}
                    size={20}
                    color={active ? colors.warmGoldText : colors.primaryBlue}
                  />
                  <Text style={styles.missionTitle}>{mission.title}</Text>
                </View>
                <Text style={styles.missionPurpose}>{mission.purpose}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={[styles.demoBox, shadows.card]}>
          <Text style={styles.demoTitle}>{selectedMission.title}</Text>
          <Text style={typography.bodySmall}>
            {selectedMission.purpose} · Sample prompt preview ready when full C01 mission screens are added.
          </Text>
          <Button
            title="Use in new alarm"
            onPress={() =>
              router.push({ pathname: '/alarms/edit', params: { mode: 'create' } })
            }
          />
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
    backgroundColor: colors.softYellow,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  badgeText: {
    fontFamily: typography.badge.fontFamily,
    fontSize: 12,
    color: colors.warmGoldText,
  },
  heading: {
    marginBottom: 0,
  },
  subtitle: {
    marginBottom: spacing.xs,
  },
  grid: {
    gap: spacing.sm,
  },
  missionCard: {
    backgroundColor: colors.chipSurface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.subtleBorder,
    padding: spacing.md,
    gap: 4,
  },
  missionCardActive: {
    backgroundColor: colors.softYellow,
    borderColor: colors.missionSelectedBorder,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  missionTitle: {
    fontFamily: typography.cardTitle.fontFamily,
    fontSize: 15.5,
    color: colors.primaryText,
  },
  missionPurpose: {
    fontFamily: typography.bodySmall.fontFamily,
    fontSize: 13,
    color: colors.secondaryText,
  },
  demoBox: {
    backgroundColor: colors.coolSurface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: '#E5ECF6',
    padding: spacing.md,
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  demoTitle: {
    fontFamily: typography.cardTitle.fontFamily,
    fontSize: 16,
    color: colors.primaryText,
  },
});

