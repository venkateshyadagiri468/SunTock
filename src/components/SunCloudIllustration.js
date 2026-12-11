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
import { LinearGradient } from 'expo-linear-gradient';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient as SvgGradient,
  Line,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import colors from '../theme/colors';
import shadows from '../theme/shadows';
import useReducedMotion from '../hooks/useReducedMotion';

/**
 * Smiling sun peeking behind a layered white cloud for B02 Empty Alarms.
 */
export function SunCloudIllustration({ width = 300 }) {
  const height = Math.round(width * 0.52);
  const reducedMotion = useReducedMotion();
  const floatY = useSharedValue(0);
  const sunRotate = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      floatY.value = 0;
      sunRotate.value = 0;
      return;
    }

    floatY.value = withRepeat(
      withSequence(
        withTiming(-3, { duration: 2400, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 2400, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );

    sunRotate.value = withRepeat(
      withTiming(360, { duration: 36000, easing: Easing.linear }),
      -1,
      false
    );
  }, [reducedMotion, floatY, sunRotate]);

  const cloudStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  const raysStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${sunRotate.value}deg` }],
  }));

  const rays = Array.from({ length: 12 }, (_, idx) => {
    const angle = (idx * 2 * Math.PI) / 12;
    return {
      x1: 112 + Math.cos(angle) * 38,
      y1: 68 + Math.sin(angle) * 38,
      x2: 112 + Math.cos(angle) * 47,
      y2: 68 + Math.sin(angle) * 47,
    };
  });

  return (
    <View
      style={[styles.cardFrame, shadows.card, { width, height }]}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Smiling sun peeking behind a white morning cloud"
    >
      <LinearGradient
        colors={['#DCEBFF', '#EBF3FF', '#F7FAFF']}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={[styles.canvas, { width, height }]}
      >
        <Svg width={width} height={height} viewBox="0 0 320 166">
          <Defs>
            <SvgGradient id="sunFace" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#FFD95E" />
              <Stop offset="1" stopColor="#FFB829" />
            </SvgGradient>
            <SvgGradient id="cloudGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#FFFFFF" />
              <Stop offset="1" stopColor="#F1F5FC" />
            </SvgGradient>
          </Defs>

          {/* Soft sky puffs */}
          <Circle cx="268" cy="40" r="24" fill="#FFFFFF" opacity="0.55" />
          <Circle cx="290" cy="46" r="18" fill="#FFFFFF" opacity="0.45" />
          <Circle cx="44" cy="48" r="18" fill="#FFFFFF" opacity="0.4" />
        </Svg>

        {/* Sun rays subtle rotation centered at (112, 68) */}
        <Animated.View style={[styles.overlayLayer, { width, height }, raysStyle]}>
          <Svg width={width} height={height} viewBox="0 0 320 166">
            {rays.map((ray, idx) => (
              <Line
                key={idx}
                x1={ray.x1}
                y1={ray.y1}
                x2={ray.x2}
                y2={ray.y2}
                stroke="#F5B82E"
                strokeWidth="3.2"
                strokeLinecap="round"
                opacity="0.92"
              />
            ))}
          </Svg>
        </Animated.View>

        {/* Smiling Sun */}
        <View style={[styles.overlayLayer, { width, height }]}>
          <Svg width={width} height={height} viewBox="0 0 320 166">
            <Circle cx="112" cy="68" r="36" fill={colors.softYellow} opacity="0.6" />
            <Circle cx="112" cy="68" r="29" fill="url(#sunFace)" />
            <Circle cx="101" cy="63" r="2.6" fill="#2A2E43" />
            <Circle cx="121" cy="63" r="2.6" fill="#2A2E43" />
            <Path
              d="M 103 73 Q 111 80 119 73"
              stroke="#2A2E43"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
            />
          </Svg>
        </View>

        {/* Foreground fluffy white cloud */}
        <Animated.View style={[styles.overlayLayer, { width, height }, cloudStyle]}>
          <Svg width={width} height={height} viewBox="0 0 320 166">
            <Ellipse cx="176" cy="134" rx="76" ry="12" fill="#D4E2F6" opacity="0.55" />
            <Circle cx="126" cy="108" r="22" fill="url(#cloudGrad)" />
            <Circle cx="158" cy="88" r="32" fill="url(#cloudGrad)" />
            <Circle cx="198" cy="96" r="26" fill="url(#cloudGrad)" />
            <Circle cx="226" cy="109" r="18" fill="url(#cloudGrad)" />
            <Rect x="122" y="102" width="108" height="28" rx="14" fill="url(#cloudGrad)" />
          </Svg>
        </Animated.View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  cardFrame: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E1ECFB',
    overflow: 'hidden',
    backgroundColor: colors.skyBlueSurface,
  },
  canvas: {
    position: 'relative',
  },
  overlayLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});

export default SunCloudIllustration;

