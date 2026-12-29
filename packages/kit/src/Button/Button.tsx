import { Pressable, StyleSheet } from 'react-native';

import { radius, space, type Palette } from '@lab/tokens';

import { Icon, type IconName } from '../Icon/Icon';
import { useTheme } from '../internal/theme';
import { Text, type TextTone } from '../Text/Text';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'text' | 'danger';

export interface ButtonProps {
  children: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: 'md' | 'sm';
  icon?: IconName;
  fullWidth?: boolean;
  disabled?: boolean;
  label?: string;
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

/** Something to do. One primary per screen. Verb first, one or two words. label is for screen readers when the words are not enough. */
export function Button({ children, onPress, variant = 'primary', size = 'md', icon, fullWidth, disabled = false, label }: ButtonProps) {
  const { colors } = useTheme();
  const small = size === 'sm';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? children}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={small ? space.sm : undefined}
      onPress={onPress}
      style={({ pressed }) => {
        const { fill, border } = look(variant, colors, pressed, disabled);
        return [styles.base, small ? styles.small : styles.medium, fullWidth && styles.full, { backgroundColor: fill, borderColor: border }];
      }}
    >
      {({ pressed }) => {
        const { tone } = look(variant, colors, pressed, disabled);
        return (
          <>
            {icon ? <Icon name={icon} size={small ? 16 : 20} tone={tone} /> : null}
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
  base: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, borderWidth: 1, alignSelf: 'flex-start' },
  medium: { height: 48, paddingHorizontal: space.lg, borderRadius: radius.sm },
  small: { height: 32, paddingHorizontal: space.base, borderRadius: radius.full },
  full: { alignSelf: 'stretch' },
});
