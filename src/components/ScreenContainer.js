import React from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import colors from '../theme/colors';
import { spacing } from '../theme/spacing';

export function ScreenContainer({
  children,
  footer,
  header,
  scrollable = true,
  contentStyle,
  backgroundColor = colors.background,
}) {
  const { width } = useWindowDimensions();
  const horizontalPadding = width < 360 ? spacing.md : spacing.lg;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor }]} edges={['top', 'bottom']}>
      <StatusBar style="dark" backgroundColor={backgroundColor} />
      {header ? (
        <View style={[styles.headerWrapper, { paddingHorizontal: horizontalPadding }]}>
          {header}
        </View>
      ) : null}

      {scrollable ? (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingHorizontal: horizontalPadding },
            contentStyle,
          ]}
          showsVerticalScrollIndicator={false}
          bounces={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View
          style={[
            styles.flex,
            styles.staticContent,
            { paddingHorizontal: horizontalPadding },
            contentStyle,
          ]}
        >
          {children}
        </View>
      )}

      {footer ? (
        <View
          style={[
            styles.footerWrapper,
            { paddingHorizontal: horizontalPadding, backgroundColor },
          ]}
        >
          {footer}
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  headerWrapper: {
    paddingTop: spacing.xs,
    paddingBottom: spacing.xs,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.md,
  },
  staticContent: {
    paddingBottom: spacing.md,
  },
  footerWrapper: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
    backgroundColor: colors.background,
  },
});

export default ScreenContainer;

