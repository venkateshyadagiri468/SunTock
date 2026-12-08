import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, G, Line, Path } from 'react-native-svg';
import colors from '../theme/colors';
import useReducedMotion from '../hooks/useReducedMotion';

export function SunClockEmblem({ size = 62 }) {
  const reducedMotion = useReducedMotion();
  const rotation = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      rotation.value = 0;
      return;
    }
    rotation.value = withRepeat(
      withTiming(360, { duration: 20000, easing: Easing.linear }),
      -1,
      false
    );
  }, [reducedMotion, rotation]);

  const rotatingRingStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const rayDots = Array.from({ length: 14 }, (_, idx) => {
    const angle = (idx * 2 * Math.PI) / 14;
    return {
      cx: 32 + Math.cos(angle) * 26,
      cy: 32 + Math.sin(angle) * 26,
    };
  });

  return (
    <View
      style={[styles.container, { width: size, height: size }]}
      accessible
      accessibilityRole="image"
      accessibilityLabel="SunTock morning sun clock emblem"
    >
      <Animated.View
        style={[
          styles.ringOverlay,
          { width: size, height: size },
          rotatingRingStyle,
        ]}
      >
        <Svg width={size} height={size} viewBox="0 0 64 64">
          {rayDots.map((dot, idx) => (
            <Circle
              key={idx}
              cx={dot.cx}
              cy={dot.cy}
              r="1.7"
              fill={colors.sunshineAmber}
              opacity="0.85"
            />
          ))}
        </Svg>
      </Animated.View>

      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Circle cx="32" cy="32" r="19" fill={colors.sunshineYellow} />
        <Circle cx="32" cy="32" r="15.5" fill="#FFD452" opacity="0.5" />
        {/* Tiny Cloud Puff at Bottom Left */}
        <Path
          d="M 11 45 C 11 41.8 13.7 39.4 16.9 39.8 C 18.2 37.3 21.3 36.4 23.8 37.8 C 25.5 38.7 26.6 40.4 26.7 42.2 C 28.4 42.5 29.5 43.9 29.5 45.4 C 29.5 47.2 28.1 48.5 26.2 48.5 L 14.3 48.5 C 12.4 48.5 11 47 11 45 Z"
          fill={colors.white}
        />
        {/* Clock Hands */}
        <G stroke={colors.primaryText} strokeWidth="2.6" strokeLinecap="round">
          <Line x1="32" y1="32" x2="32" y2="21.5" />
          <Line x1="32" y1="32" x2="39.5" y2="36.5" />
        </G>
        <Circle cx="32" cy="32" r="2.2" fill={colors.primaryText} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});

export default SunClockEmblem;

