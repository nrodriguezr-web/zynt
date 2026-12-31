import { Pressable, StyleSheet, View } from 'react-native';

import { iconSize, radius, space } from '@lab/tokens';

import { Icon } from '../Icon/Icon';
import { useTheme } from '../internal/theme';
import { Text } from '../Text/Text';

export interface FilterChipProps {
  children: string;
  label: string;
  onRemove: () => void;
}

/** A filter that is on, above a list. Tapping it removes it; label says so for screen readers. */
export function FilterChip({ children, label, onRemove }: FilterChipProps) {
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onRemove} style={styles.target}>
      {({ pressed }) => (
        <View style={[styles.chip, { backgroundColor: pressed ? colors.surfaceSoft : colors.surfaceStrong }]}>
          <View style={styles.words}>
            <Text variant="buttonSm" lines={1}>{children}</Text>
          </View>
          <Icon name="close" size={iconSize.sm} stroke={2.2} tone="muted" />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // The chip looks 32 tall but the finger still gets 40.
  target: { maxWidth: '100%', height: space.size40, alignSelf: 'flex-start', justifyContent: 'center' },
  chip: { height: space.size32, flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingLeft: space.base, paddingRight: space.sm, borderRadius: radius.full },
  words: { flexShrink: 1, minWidth: 0 },
});
