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
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  Line,
  LinearGradient as SvgLinearGradient,
  Path,
  Polygon,
  Rect,
  Stop,
} from 'react-native-svg';
import colors from '../theme/colors';
import shadows from '../theme/shadows';
import useReducedMotion from '../hooks/useReducedMotion';

export function SunriseWindowIllustration({ width = 320 }) {
  const height = Math.round(width * 0.66);
  const reducedMotion = useReducedMotion();
  const glowProgress = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      glowProgress.value = 0.5;
      return;
    }
    glowProgress.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2800, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 2800, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
  }, [reducedMotion, glowProgress]);

  const sunBeamStyle = useAnimatedStyle(() => ({
    opacity: 0.72 + glowProgress.value * 0.28,
    transform: [{ scale: 0.98 + glowProgress.value * 0.035 }],
  }));

  return (
    <View
      style={[styles.card, shadows.card, { width: '100%', maxWidth: width, height }]}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Sunbeams streaming into a peaceful bedroom through an open wooden window at sunrise"
    >
      <Svg width="100%" height="100%" viewBox="0 0 340 224" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <SvgLinearGradient id="wallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#FBF8F1" />
            <Stop offset="100%" stopColor="#F3EFE6" />
          </SvgLinearGradient>
          <SvgLinearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#F59E3F" />
            <Stop offset="48%" stopColor="#FFC857" />
            <Stop offset="100%" stopColor="#FFE9A3" />
          </SvgLinearGradient>
          <SvgLinearGradient id="beamGrad" x1="50%" y1="0%" x2="50%" y2="100%">
            <Stop offset="0%" stopColor="#FFE082" stopOpacity="0.45" />
            <Stop offset="100%" stopColor="#FFF7D6" stopOpacity="0" />
          </SvgLinearGradient>
          <SvgLinearGradient id="curtainGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor="#DCEAFF" />
            <Stop offset="60%" stopColor="#EEF5FF" />
            <Stop offset="100%" stopColor="#F7FAFF" />
          </SvgLinearGradient>
          <ClipPath id="windowSkyClip">
            <Rect x="78" y="28" width="184" height="148" rx="2" />
          </ClipPath>
        </Defs>

        {/* Bedroom Wall */}
        <Rect x="0" y="0" width="340" height="224" fill="url(#wallGrad)" />

        {/* Outside Sunrise Sky behind window */}
        <Rect x="78" y="28" width="184" height="148" fill="url(#skyGrad)" />

        {/* Distant golden hills & soft clouds inside window */}
        <Path
          d="M 78 148 Q 112 138 148 145 T 218 142 Q 242 138 262 146 L 262 176 L 78 176 Z"
          fill="#F9D58B"
          opacity="0.7"
          clipPath="url(#windowSkyClip)"
        />

        {/* Rising Sun */}
        <Circle cx="182" cy="126" r="36" fill="#FFE07D" opacity="0.45" clipPath="url(#windowSkyClip)" />
        <Circle cx="182" cy="126" r="24" fill="#FFD13B" clipPath="url(#windowSkyClip)" />

        {/* Sun rays radiating in sky */}
        <Polygon points="182,118 112,28 146,28" fill="#FFF3B0" opacity="0.32" clipPath="url(#windowSkyClip)" />
        <Polygon points="182,118 172,28 198,28" fill="#FFF3B0" opacity="0.36" clipPath="url(#windowSkyClip)" />
        <Polygon points="182,118 225,28 260,28" fill="#FFF3B0" opacity="0.32" clipPath="url(#windowSkyClip)" />

        {/* Soft Morning Clouds */}
        <Path
          d="M 76 154 C 82 134 108 130 124 142 C 134 132 156 135 164 148 C 176 144 192 148 196 158 C 210 144 236 142 252 154 L 264 156 L 264 178 L 76 178 Z"
          fill="#EBF2FC"
          opacity="0.92"
          clipPath="url(#windowSkyClip)"
        />
        <Path
          d="M 76 164 C 95 154 125 154 145 163 C 165 156 196 156 218 164 C 234 159 252 162 264 166 L 264 178 L 76 178 Z"
          fill="#F8FBFF"
          clipPath="url(#windowSkyClip)"
        />

        {/* Outer Wooden Window Frame */}
        <Rect x="72" y="22" width="196" height="158" rx="3" fill="none" stroke="#8C5832" strokeWidth="10" />
        {/* Center Divider Mullion */}
        <Rect x="166" y="24" width="8" height="152" fill="#9D653B" />
        {/* Left Inner Frame */}
        <Rect x="77" y="27" width="89" height="148" fill="none" stroke="#B57B4C" strokeWidth="4" />
        {/* Left Window Handle */}
        <Rect x="161" y="96" width="4" height="14" rx="2" fill="#D5B26E" />

        {/* Right Casement Window Swung Open Inward */}
        <Polygon
          points="262,25 224,42 224,190 262,174"
          fill="#FFFFFF"
          fillOpacity="0.18"
          stroke="#9D653B"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <Polygon
          points="258,31 228,45 228,184 258,170"
          fill="none"
          stroke="#C28857"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Open casement handle */}
        <Rect x="229" y="106" width="3.5" height="13" rx="1.5" fill="#D5B26E" />

        {/* Curtain Rod */}
        <Line x1="42" y1="16" x2="298" y2="16" stroke="#D8BE8C" strokeWidth="3.5" strokeLinecap="round" />
        <Circle cx="42" cy="16" r="4" fill="#C9A86A" />
        <Circle cx="298" cy="16" r="4" fill="#C9A86A" />

        {/* Left Sheer Curtain */}
        <Path
          d="M 46 17 L 88 17 L 82 124 Q 76 155 86 224 L 46 224 Q 56 155 50 120 Z"
          fill="url(#curtainGrad)"
          opacity="0.94"
        />
        <Path d="M 60 18 Q 62 110 56 224" stroke="#CBE0FC" strokeWidth="1.5" fill="none" />
        <Path d="M 74 18 Q 72 110 78 224" stroke="#CBE0FC" strokeWidth="1.5" fill="none" />

        {/* Right Sheer Curtain */}
        <Path
          d="M 254 17 L 294 17 L 290 120 Q 284 155 294 224 L 254 224 Q 264 155 258 124 Z"
          fill="url(#curtainGrad)"
          opacity="0.94"
        />
        <Path d="M 268 18 Q 270 110 264 224" stroke="#CBE0FC" strokeWidth="1.5" fill="none" />
        <Path d="M 281 18 Q 279 110 285 224" stroke="#CBE0FC" strokeWidth="1.5" fill="none" />

        {/* Wooden Windowsill */}
        <Rect x="62" y="176" width="216" height="11" rx="3" fill="#C88D5A" />
        <Rect x="62" y="184" width="216" height="4" rx="2" fill="#A97042" />

        {/* Radiator under window */}
        <Rect x="108" y="196" width="124" height="28" rx="4" fill="#E9E5DC" />
        {[118, 130, 142, 154, 166, 178, 190, 202, 214, 224].map((rx) => (
          <Rect key={rx} x={rx} y="200" width="5" height="24" rx="2" fill="#DBD5CA" />
        ))}

        {/* Small Potted Succulent on Windowsill */}
        <Path d="M 88 158 L 106 158 L 103 176 L 91 176 Z" fill="#D97848" />
        <Rect x="86" y="155" width="22" height="5" rx="2" fill="#E3895B" />
        <Ellipse cx="97" cy="149" rx="5" ry="8" fill="#5D8C63" />
        <Ellipse cx="91" cy="152" rx="4.5" ry="6.5" transform="rotate(-25 91 152)" fill="#75A67B" />
        <Ellipse cx="103" cy="152" rx="4.5" ry="6.5" transform="rotate(25 103 152)" fill="#75A67B" />

        {/* Morning Coffee Mug on Windowsill */}
        <Rect x="115" y="162" width="13" height="14" rx="2.5" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
        <Path d="M 128 165 C 133 165 133 173 128 173" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
        <Ellipse cx="121.5" cy="163" rx="5" ry="1.5" fill="#B68052" />

        {/* Bed edge & Nightstand with Book (Bottom Left Foreground) */}
        <Path d="M 0 182 Q 26 178 44 202 L 44 224 L 0 224 Z" fill="#D5E4FA" />
        <Rect x="24" y="210" width="52" height="14" rx="2" fill="#B98253" />
        <Rect x="34" y="203" width="26" height="7" rx="1.5" fill="#4D7C5D" />
        <Rect x="36" y="205" width="22" height="2.5" rx="1" fill="#F1F5F9" />
      </Svg>

      {/* Soft Animated Sunlight Rays Overlay */}
      <Animated.View pointerEvents="none" style={[styles.beamOverlay, sunBeamStyle]}>
        <Svg width="100%" height="100%" viewBox="0 0 340 224" preserveAspectRatio="xMidYMid slice">
          <Defs>
            <SvgLinearGradient id="warmGlowOverlay" x1="55%" y1="35%" x2="35%" y2="100%">
              <Stop offset="0%" stopColor="#FFE17A" stopOpacity="0.28" />
              <Stop offset="100%" stopColor="#FFF7D6" stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Polygon points="150,82 225,82 252,224 95,224" fill="url(#warmGlowOverlay)" />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'relative',
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#FAF7F0',
    borderWidth: 1,
    borderColor: colors.subtleBorder,
    alignSelf: 'center',
  },
  beamOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});

export default SunriseWindowIllustration;

