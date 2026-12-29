import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { space } from '@lab/tokens';

import { useTheme } from '../internal/theme';

export interface ScreenProps {
  children: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
}

/** The frame of every screen: safe areas, gutters, scroll. header stays on top, footer stays at the bottom. */
export function Screen({ children, header, footer }: ScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.page, { backgroundColor: colors.page, paddingTop: insets.top }]}>
      {header ? <View style={styles.column}>{header}</View> : null}
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.column, styles.content, { paddingBottom: space.section + insets.bottom }]}>
        {children}
      </ScrollView>
      {footer ? <View style={[styles.column, styles.footer, { paddingBottom: space.base + insets.bottom }]}>{footer}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  column: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: space.base },
  content: { gap: space.lg, paddingTop: space.sm },
  footer: { paddingTop: space.base },
});
