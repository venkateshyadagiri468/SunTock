import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/inter';
import colors from '../src/theme/colors';
import { initializeDatabase } from '../src/database/database';
import { useOnboardingStore } from '../src/stores/onboardingStore';
import { useAlarmsStore } from '../src/stores/alarmsStore';

try {
  SplashScreen.preventAutoHideAsync();
} catch {
  // Ignore if called in a test or non-native environment
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  const [dbReady, setDbReady] = useState(false);
  const hydrateFromDatabase = useOnboardingStore((state) => state.hydrateFromDatabase);
  const hydrateAlarms = useAlarmsStore((state) => state.hydrateAlarms);

  useEffect(() => {
    let active = true;
    const timeoutId = setTimeout(() => {
      if (active) {
        setDbReady(true);
      }
    }, 3500);

    async function bootstrap() {
      try {
        await initializeDatabase();
        await hydrateFromDatabase();
        await hydrateAlarms();
      } catch (error) {
        console.warn('SunTock database bootstrap warning:', error);
      } finally {
        clearTimeout(timeoutId);
        if (active) {
          setDbReady(true);
        }
      }
    }
    bootstrap();
    return () => {
      active = false;
      clearTimeout(timeoutId);
    };
  }, [hydrateFromDatabase, hydrateAlarms]);

  const appReady = (fontsLoaded || Boolean(fontError)) && dbReady;

  useEffect(() => {
    if (appReady) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [appReady]);

  if (!appReady) {
    return null;
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'slide_from_right',
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen
            name="onboarding/welcome"
            options={{ animation: 'fade' }}
          />
          <Stack.Screen name="onboarding/how-it-works" />
          <Stack.Screen name="onboarding/personalization" />
          <Stack.Screen name="onboarding/wake-preferences" />
          <Stack.Screen name="onboarding/alarm-permissions" />
          <Stack.Screen name="onboarding/test-alarm" />
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          <Stack.Screen
            name="alarms/edit"
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});

