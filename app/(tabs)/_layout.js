import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import colors from '../../src/theme/colors';
import typography from '../../src/theme/typography';
import { radii } from '../../src/theme/spacing';
import useHaptics from '../../src/hooks/useHaptics';

const TAB_ICONS = {
  alarms: { active: 'alarm', inactive: 'alarm-outline' },
  missions: { active: 'compass', inactive: 'compass-outline' },
  progress: { active: 'trending-up', inactive: 'trending-up' },
};

function SunTockTabBar({ state, descriptors, navigation }) {
  const insets = useSafeAreaInsets();
  const { triggerSelection } = useHaptics();

  return (
    <View
      style={[
        styles.tabBar,
        { paddingBottom: Math.max(insets.bottom, 8) },
      ]}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label = options.title ?? route.name;
        const isFocused = state.index === index;
        const iconSet = TAB_ICONS[route.name] || {
          active: 'ellipse',
          inactive: 'ellipse-outline',
        };

        const onPress = () => {
          triggerSelection();
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <Pressable
            key={route.key}
            testID={`tab-${route.name}`}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: isFocused }}
            accessibilityLabel={label}
            style={styles.tabSlot}
          >
            <View
              style={[
                styles.tabPill,
                isFocused && styles.tabPillActive,
              ]}
            >
              <Ionicons
                name={isFocused ? iconSet.active : iconSet.inactive}
                size={21}
                color={isFocused ? colors.primaryBlue : colors.secondaryText}
              />
              <Text
                style={[
                  styles.tabLabel,
                  isFocused ? styles.tabLabelActive : styles.tabLabelInactive,
                ]}
              >
                {label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <SunTockTabBar {...props} />}
    >
      <Tabs.Screen name="alarms" options={{ title: 'Alarms' }} />
      <Tabs.Screen name="missions" options={{ title: 'Missions' }} />
      <Tabs.Screen name="progress" options={{ title: 'Progress' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.tabBarBg,
    borderTopWidth: 1,
    borderTopColor: colors.subtleBorder,
    paddingTop: 6,
    paddingHorizontal: 14,
    justifyContent: 'space-between',
  },
  tabSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabPill: {
    minWidth: 88,
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabPillActive: {
    backgroundColor: colors.tabActivePill,
  },
  tabLabel: {
    fontFamily: typography.badge.fontFamily,
    fontSize: 11.5,
    lineHeight: 14,
  },
  tabLabelActive: {
    color: colors.primaryBlue,
  },
  tabLabelInactive: {
    color: colors.secondaryText,
  },
});

