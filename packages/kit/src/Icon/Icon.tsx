import Svg, { Path } from 'react-native-svg';

import { iconSize } from '@lab/tokens';

import { useTheme } from '../internal/theme';
import type { TextTone } from '../Text/Text';
import { glyphs } from './glyphs';

export type IconName = keyof typeof glyphs;

export interface IconProps {
  name: IconName;
  size?: number;
  tone?: TextTone;
  filled?: boolean;
  stroke?: number;
}

/** A LAB glyph. It is decoration: the words beside it carry the meaning. Below 24 a thicker stroke keeps the line visible. */
export function Icon({ name, size = iconSize.lg, tone = 'ink', filled, stroke = 1.75 }: IconProps) {
  const { colors } = useTheme();
  const color = colors[tone];
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <Path d={glyphs[name]} stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" fill={filled ? color : 'none'} />
    </Svg>
  );
}
