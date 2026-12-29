import type { ReactNode } from 'react';
import { Text as NativeText } from 'react-native';

import { type } from '@lab/tokens';

import { fontFor } from '../internal/fonts';
import { useTheme } from '../internal/theme';
import type { CategoryText } from '../internal/tones';

export type TextVariant = keyof typeof type;
export type TextTone = 'ink' | 'body' | 'muted' | 'good' | 'bad' | 'link' | 'onTide' | 'mutedSoft' | 'canvas' | CategoryText;

export interface TextProps {
  children: ReactNode;
  variant?: TextVariant;
  tone?: TextTone;
  weight?: 'regular' | 'strong';
  align?: 'left' | 'center' | 'right';
  heading?: boolean;
  tabular?: boolean;
  lines?: number;
}

const WEIGHT = { regular: '400', strong: '600' };

/** All words on screen. heading marks a title for screen readers; tabular lines up digits. weight changes the variant's own, to stress a word or to calm it. */
export function Text({ children, variant = 'bodyMd', tone = 'ink', weight, align = 'left', heading, tabular, lines }: TextProps) {
  const { colors } = useTheme();
  const { fontWeight, ...size } = type[variant];
  return (
    <NativeText
      accessibilityRole={heading ? 'header' : undefined}
      numberOfLines={lines}
      style={[size, { fontFamily: fontFor(weight ? WEIGHT[weight] : fontWeight), color: colors[tone], textAlign: align }, tabular && { fontVariant: ['tabular-nums'] }]}
    >
      {children}
    </NativeText>
  );
}
