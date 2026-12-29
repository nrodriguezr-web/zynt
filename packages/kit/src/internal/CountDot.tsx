import { StyleSheet, View } from 'react-native';

import { radius, space } from '@lab/tokens';

import { Text } from '../Text/Text';
import { useTheme } from './theme';

/** How many are chosen, on an ink dot. small sits on the corner of an icon. */
export function CountDot({ count, small }: { count: number; small?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.dot, small ? styles.small : styles.medium, { backgroundColor: colors.ink }]}>
      <Text variant="badge" tone="canvas" align="center" tabular>{count}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  dot: { flexShrink: 0, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
  small: { minWidth: space.base, height: space.base, paddingHorizontal: space.xs },
  medium: { minWidth: space.lg, height: space.lg, paddingHorizontal: space.sm },
});
