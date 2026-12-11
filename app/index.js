import React, { useEffect, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import SplashSunEmblem from '../src/components/SplashSunEmblem';
import Button from '../src/components/Button';
import colors from '../src/theme/colors';
import { fontFamilies } from '../src/theme/typography';
import { spacing } from '../src/theme/spacing';
import { getEnterGreetingLabel } from '../src/utils/timeOfDay';
import { useOnboardingStore } from '../src/stores/onboardingStore';
import useReducedMotion from '../src/hooks/useReducedMotion';

export default function AnimatedSplashScreen() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const onboardingCompleted = useOnboardingStore(
    (state) => state.onboardingCompleted
  );
  const [enterLabel, setEnterLabel] = useState(() => getEnterGreetingLabel());

  useEffect(() => {
    const syncGreeting = () => {
      setEnterLabel(getEnterGreetingLabel());
    };

    const interval = setInterval(syncGreeting, 30000);
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        syncGreeting();
      }
    });

    return () => {
      clearInterval(interval);
      subscription?.remove?.();
    };
  }, []);

  const handleEnter = () => {
    if (onboardingCompleted) {
      router.replace('/(tabs)/alarms');
    } else {
      router.replace('/onboarding/welcome');
    }
  };

  return (
    <LinearGradient
      colors={['#EDF3FF', '#FAF9F4', '#FFF1BC']}
      locations={[0, 0.54, 1]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.gradient}
    >
      <StatusBar style="dark" backgroundColor="transparent" translucent />
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.centerContent}>
          <Animated.View
            entering={reducedMotion ? undefined : FadeInUp.duration(440)}
            style={styles.emblemWrap}
          >
            <SplashSunEmblem cardSize={108} />
          </Animated.View>

          <Animated.Text
            entering={reducedMotion ? undefined : FadeInDown.delay(110).duration(360)}
            style={styles.brandTitle}
          >
            SunTock
          </Animated.Text>

          <Animated.Text
            entering={reducedMotion ? undefined : FadeInDown.delay(180).duration(360)}
            style={styles.tagline}
          >
            Wake up. Shine on.
          </Animated.Text>
        </View>

        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.delay(240).duration(360)}
          style={styles.footer}
        >
          <Button
            testID="splash-enter-morning"
            compact
            title={enterLabel}
            onPress={handleEnter}
            accessibilityHint="Enters the SunTock onboarding flow"
          />
        </Animated.View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: spacing.xl,
  },
  emblemWrap: {
    marginBottom: spacing.lg,
  },
  brandTitle: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.6,
    color: colors.primaryText,
    textAlign: 'center',
    marginBottom: 6,
  },
  tagline: {
    fontFamily: fontFamilies.regular,
    fontSize: 15,
    lineHeight: 22,
    color: colors.secondaryText,
    textAlign: 'center',
  },
  footer: {
    paddingBottom: spacing.xxl,
    alignItems: 'center',
  },
});
