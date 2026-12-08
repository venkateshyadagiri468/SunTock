import React from 'react';

jest.mock('react-native-reanimated', () => {
  const { View, Text, Pressable } = require('react-native');
  return {
    __esModule: true,
    default: {
      View,
      Text,
      createAnimatedComponent: (Component) => Component,
    },
    View,
    Text,
    FadeInDown: {
      delay: () => ({ duration: () => undefined }),
      duration: () => undefined,
    },
    FadeInUp: {
      delay: () => ({ duration: () => undefined }),
      duration: () => undefined,
    },
    Easing: {
      linear: jest.fn(),
      sin: jest.fn(),
      inOut: () => jest.fn(),
    },
    useSharedValue: (initial) => ({ value: initial }),
    useAnimatedStyle: (fn) => {
      try {
        return fn();
      } catch {
        return {};
      }
    },
    withSpring: (val) => val,
    withTiming: (val) => val,
    withRepeat: (val) => val,
    withSequence: (...vals) => vals[vals.length - 1],
    interpolateColor: (_val, _input, output) => output[0],
    useReducedMotion: () => false,
    createAnimatedComponent: (Component) => Component,
  };
});

jest.mock('expo-haptics', () => ({
  selectionAsync: jest.fn(() => Promise.resolve()),
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light' },
  NotificationFeedbackType: { Success: 'success' },
}));

jest.mock('expo-linear-gradient', () => {
  const { View } = require('react-native');
  return {
    LinearGradient: ({ children, style, ...props }) => (
      <View style={style} {...props}>
        {children}
      </View>
    ),
  };
});

jest.mock('@expo/vector-icons', () => {
  const { Text } = require('react-native');
  return {
    Ionicons: ({ name, ...props }) => <Text {...props}>{name}</Text>,
  };
});

jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native');
  return {
    SafeAreaProvider: ({ children }) => <View>{children}</View>,
    SafeAreaView: ({ children, style }) => <View style={style}>{children}</View>,
    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
  };
});

