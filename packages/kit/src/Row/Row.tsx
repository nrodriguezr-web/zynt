import { Children, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { space } from '@lab/tokens';

import type { Gap } from '../Stack/Stack';

export interface RowProps {
  children: ReactNode;
  gap?: Gap;
  between?: boolean;
  wrap?: boolean;
  equal?: boolean;
}

/** Puts things side by side. between pushes them to the edges; equal gives each the same width. */
export function Row({ children, gap = 'md', between, wrap, equal }: RowProps) {
  return (
    <View style={[styles.row, { gap: space[gap] }, between && styles.between, wrap && styles.wrap, equal && styles.stretch]}>
      {equal ? Children.toArray(children).map((child, i) => <View key={i} style={styles.equal}>{child}</View>) : children}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  between: { justifyContent: 'space-between' },
  wrap: { flexWrap: 'wrap' },
  stretch: { alignItems: 'stretch' },
  equal: { flex: 1, minWidth: 0 },
});
