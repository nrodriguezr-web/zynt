import Svg, { Path } from 'react-native-svg';

import { useTheme } from '../internal/theme';
import type { TextTone } from '../Text/Text';
import { glyphs } from './glyphs';

export type IconName = keyof typeof glyphs;

export interface IconProps {
  name: IconName;
  size?: number;
  tone?: TextTone;
  filled?: boolean;
}

/** A LAB glyph. It is decoration: the words beside it carry the meaning. */
export function Icon({ name, size = 24, tone = 'ink', filled }: IconProps) {
  const { colors } = useTheme();
  const color = colors[tone];
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" accessible={false}>
      <Path d={glyphs[name]} stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" fill={filled ? color : 'none'} />
    </Svg>
  );
}
