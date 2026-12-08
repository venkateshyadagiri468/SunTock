import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, G, Line, Rect } from 'react-native-svg';
import colors from '../theme/colors';
import shadows from '../theme/shadows';
import useReducedMotion from '../hooks/useReducedMotion';

export function SplashSunEmblem({ cardSize = 108 }) {
  const iconSize = Math.round(cardSize * 0.78);
  const reducedMotion = useReducedMotion();
  const rotation = useSharedValue(0);
  const glow = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      rotation.value = 0;
      glow.value = 0.5;
      return;
    }

    rotation.value = withRepeat(
      withTiming(360, { duration: 22000, easing: Easing.linear }),
      -1,
      false
    );

    glow.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 2400, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
  }, [reducedMotion, rotation, glow]);

  const rotatingRingStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.55 + glow.value * 0.4,
    transform: [{ scale: 0.96 + glow.value * 0.06 }],
  }));

  const rayTicks = Array.from({ length: 18 }, (_, idx) => {
    const angle = (idx * 2 * Math.PI) / 18;
    const rInner = 27.5;
    const rOuter = 30.2;
    return {
      x1: 42 + Math.cos(angle) * rInner,
      y1: 42 + Math.sin(angle) * rInner,
      x2: 42 + Math.cos(angle) * rOuter,
      y2: 42 + Math.sin(angle) * rOuter,
    };
  });

  return (
    <View
      style={[
        styles.card,
        shadows.card,
        {
          width: cardSize,
          height: cardSize,
          borderRadius: Math.round(cardSize * 0.24),
        },
      ]}
      accessible
      accessibilityRole="image"
      accessibilityLabel="SunTock rising sun clock emblem"
    >
      <View style={[styles.iconBox, { width: iconSize, height: iconSize }]}>
        <Animated.View
          style={[styles.overlayLayer, { width: iconSize, height: iconSize }, glowStyle]}
        >
          <Svg width={iconSize} height={iconSize} viewBox="0 0 84 84">
            <Circle cx="42" cy="42" r="26" fill={colors.softYellow} opacity="0.65" />
          </Svg>
        </Animated.View>

        <Animated.View
          style={[
            styles.overlayLayer,
            { width: iconSize, height: iconSize },
            rotatingRingStyle,
          ]}
        >
          <Svg width={iconSize} height={iconSize} viewBox="0 0 84 84">
            {rayTicks.map((tick, idx) => (
              <Line
                key={idx}
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
                stroke={colors.sunshineYellow}
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            ))}
          </Svg>
        </Animated.View>

        <Svg width={iconSize} height={iconSize} viewBox="0 0 84 84">
          {/* Golden Sun Body */}
          <Circle cx="42" cy="42" r="21.5" fill={colors.sunshineYellow} />
          <Circle cx="42" cy="40.5" r="17" fill="#FFD65C" opacity="0.45" />

          {/* Subtle horizon wash over lower segment of sun */}
          <Rect x="16" y="53.5" width="52" height="14" fill="#FFFFFF" opacity="0.58" />

          {/* Blue Horizon Line */}
          <Line
            x1="15"
            y1="53.5"
            x2="69"
            y2="53.5"
            stroke={colors.primaryBlue}
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Clock Hands */}
          <G stroke={colors.primaryText} strokeWidth="2.8" strokeLinecap="round">
            <Line x1="42" y1="42" x2="42" y2="29.5" />
            <Line x1="42" y1="42" x2="50.5" y2="47.2" />
          </G>
          <Circle cx="42" cy="42" r="2.3" fill={colors.primaryText} />
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: '#EDF1F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBox: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlayLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});

export default SplashSunEmblem;

