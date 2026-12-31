import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { line, radius, space, type Palette } from '@lab/tokens';

import { Text, type TextTone } from '../Text/Text';
import { useTheme } from './theme';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'text' | 'danger';

export interface ButtonFrameProps {
  children: string;
  onPress: () => void;
  variant: ButtonVariant;
  small?: boolean;
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  label?: string;
  /** What goes before the words. While loading, the spinner takes its place. */
  lead?: (tone: TextTone) => ReactNode;
}

const look = (variant: ButtonVariant, colors: Palette, pressed: boolean, disabled: boolean): { fill: string; border: string; tone: TextTone } => {
  const clear = 'transparent';
  if (variant === 'primary') return { fill: disabled ? colors.tideDisabled : pressed ? colors.tideActive : colors.tide, border: clear, tone: 'onTide' };
  const tone: TextTone = disabled ? 'mutedSoft' : variant === 'danger' ? 'bad' : 'ink';
  const quiet = variant === 'text' || variant === 'danger';
  const pressedFill = variant === 'danger' ? colors.errorSoft : colors.surfaceSoft;
  const border = quiet ? clear : disabled ? colors.hairline : variant === 'secondary' ? colors.ink : colors.borderStrong;
  return { fill: pressed ? pressedFill : quiet ? clear : colors.canvas, border, tone };
};

/** The shape, colors and states that every button shares. */
export function ButtonFrame({ children, onPress, variant, small, fullWidth, disabled = false, loading = false, label, lead }: ButtonFrameProps) {
  const { colors } = useTheme();
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? children}
      accessibilityState={{ disabled: off, busy: loading }}
      disabled={off}
      hitSlop={small ? space.sm : undefined}
      onPress={onPress}
      style={({ pressed }) => {
        const { fill, border } = look(variant, colors, pressed, off);
        return [styles.base, small ? styles.small : styles.medium, fullWidth && styles.full, { backgroundColor: fill, borderColor: border }];
      }}
    >
      {({ pressed }) => {
        const { tone } = look(variant, colors, pressed, off);
        return (
          <>
            {loading ? <ActivityIndicator testID="spinner" size="small" color={colors[tone]} /> : lead?.(tone)}
            <Text variant={small ? 'buttonSm' : 'buttonMd'} tone={tone} lines={1}>
              {children}
            </Text>
          </>
        );
      }}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, borderWidth: line.thin, alignSelf: 'flex-start' },
  medium: { height: space.size48, paddingHorizontal: space.lg, borderRadius: radius.sm },
  small: { height: space.size32, paddingHorizontal: space.base, borderRadius: radius.full },
  full: { alignSelf: 'stretch' },
});
