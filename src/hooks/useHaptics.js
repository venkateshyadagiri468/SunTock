import { useCallback } from 'react';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

export function useHaptics() {
  const triggerSelection = useCallback(async () => {
    if (Platform.OS === 'web') return;
    try {
      await Haptics.selectionAsync();
    } catch {
      // Gracefully ignore on unsupported devices/simulators
    }
  }, []);

  const triggerLight = useCallback(async () => {
    if (Platform.OS === 'web') return;
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // Gracefully ignore on unsupported devices/simulators
    }
  }, []);

  const triggerSuccess = useCallback(async () => {
    if (Platform.OS === 'web') return;
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // Gracefully ignore on unsupported devices/simulators
    }
  }, []);

  return {
    triggerSelection,
    triggerLight,
    triggerSuccess,
  };
}

export default useHaptics;

