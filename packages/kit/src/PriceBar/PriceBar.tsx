import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { line, space } from '@lab/tokens';

import { useTheme } from '../internal/theme';
import { Text } from '../Text/Text';

export interface PriceBarProps {
  price: string;
  note: string;
  label: string;
  onPress: () => void;
  action: ReactNode;
}

/** The footer of something people pay for: the price opens its details, action is the button to go on. label says the price button to screen readers. Goes in Screen's footer. */
export function PriceBar({ price, note, label, onPress, action }: PriceBarProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <View style={[styles.line, { backgroundColor: colors.hairline }]} />
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.price}>
        <View style={[styles.underline, { borderBottomColor: colors.ink }]}><Text variant="titleMd" tabular>{price}</Text></View>
        <Text variant="captionSm" tone="muted" lines={1}>{note}</Text>
      </Pressable>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.base },
  line: { position: 'absolute', top: -space.base, right: -space.base, left: -space.base, height: line.thin },
  price: { flex: 1, minWidth: 0, alignItems: 'flex-start', gap: space.xs },
  underline: { borderBottomWidth: line.thin },
});
