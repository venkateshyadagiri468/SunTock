import { Platform } from 'react-native';
import colors from './colors';

export const fontFamilies = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extraBold: 'Inter_800ExtraBold',
  fallback: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    default: 'System',
  }),
};

export const typography = {
  displayTime: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 48,
    lineHeight: 54,
    letterSpacing: -1.5,
    color: colors.primaryText,
    fontVariant: ['tabular-nums'],
  },
  displayPeriod: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: 0.2,
    color: colors.secondaryText,
  },
  headingLarge: {
    fontFamily: fontFamilies.bold,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.6,
    color: colors.primaryText,
  },
  headingMedium: {
    fontFamily: fontFamilies.bold,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.5,
    color: colors.primaryText,
  },
  heroTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.4,
    color: colors.primaryText,
  },
  body: {
    fontFamily: fontFamilies.regular,
    fontSize: 15,
    lineHeight: 22,
    color: colors.secondaryText,
  },
  bodySmall: {
    fontFamily: fontFamilies.regular,
    fontSize: 13.5,
    lineHeight: 19,
    color: colors.secondaryText,
  },
  cardTitle: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.primaryText,
  },
  sectionLabel: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.primaryText,
  },
  optionLabel: {
    fontFamily: fontFamilies.medium,
    fontSize: 15,
    lineHeight: 20,
    color: colors.primaryText,
  },
  chipLabel: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 13.5,
    lineHeight: 18,
    color: colors.primaryText,
  },
  badge: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: colors.primaryText,
  },
  button: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 20,
    color: colors.white,
  },
  skipAction: {
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.secondaryText,
  },
};

export default typography;

