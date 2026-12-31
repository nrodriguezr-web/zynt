import { Pressable, StyleSheet, View } from 'react-native';

import { iconSize, line, radius, space } from '@lab/tokens';

import { Icon } from '../Icon/Icon';
import { useTheme } from '../internal/theme';
import { Text } from '../Text/Text';

export interface CheckboxProps {
  children: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  kind?: 'many' | 'one';
  count?: number;
  disabled?: boolean;
}

const DOT = 8;

/** A choice and its words; the whole line is the button. kind one is round, for picking a single option. count is the muted number on the right. */
export function Checkbox({ children, checked, onChange, kind = 'many', count, disabled = false }: CheckboxProps) {
  const { colors } = useTheme();
  const round = kind === 'one';
  const fill = checked ? { backgroundColor: colors.ink, borderColor: colors.ink } : { backgroundColor: colors.surfaceCard, borderColor: disabled ? colors.hairline : colors.borderStrong };
  return (
    <Pressable
      role={round ? 'radio' : 'checkbox'}
      aria-label={count === undefined ? children : `${children}, ${count}`}
      aria-checked={checked}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={() => onChange(round || !checked)}
      style={styles.line}
    >
      <View style={[styles.box, round && styles.round, fill]}>
        {checked && round ? <View style={[styles.dot, { backgroundColor: colors.canvas }]} /> : null}
        {checked && !round ? <Icon name="check" size={iconSize.md} stroke={2.4} tone="canvas" /> : null}
      </View>
      <View style={styles.words}>
        <Text variant="titleSm" weight="regular" tone={disabled ? 'muted' : 'ink'}>{children}</Text>
      </View>
      {count === undefined ? null : <Text tone="muted" tabular>{count}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', gap: space.base, minHeight: space.size56, paddingVertical: space.sm },
  box: { width: space.size24, height: space.size24, flexShrink: 0, alignItems: 'center', justifyContent: 'center', borderWidth: line.thin, borderRadius: radius.xs },
  round: { borderRadius: radius.full },
  dot: { width: DOT, height: DOT, borderRadius: radius.full },
  words: { flex: 1, minWidth: 0 },
});
