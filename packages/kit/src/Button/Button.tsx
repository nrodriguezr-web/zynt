import { iconSize } from '@lab/tokens';

import { Icon, type IconName } from '../Icon/Icon';
import { ButtonFrame, type ButtonVariant } from '../internal/ButtonFrame';

export type { ButtonVariant };

export interface ButtonProps {
  children: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: 'md' | 'sm';
  icon?: IconName;
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  label?: string;
}

/** Something to do. One primary per screen. Verb first, one or two words. loading shows that it is working and ignores more taps. label is for screen readers when the words are not enough. */
export function Button({ variant = 'primary', size = 'md', icon, ...rest }: ButtonProps) {
  const small = size === 'sm';
  return <ButtonFrame {...rest} variant={variant} small={small} lead={(tone) => (icon ? <Icon name={icon} size={small ? iconSize.sm : iconSize.md} tone={tone} /> : null)} />;
}
