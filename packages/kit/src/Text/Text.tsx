import type { ReactNode } from 'react';
import { Text as NativeText } from 'react-native';

import { type } from '@lab/tokens';

import { fontFor } from '../internal/fonts';
import { useTheme } from '../internal/theme';

export type TextVariant = keyof typeof type;
export type TextTone = 'ink' | 'body' | 'muted' | 'good' | 'bad' | 'link' | 'onTide' | 'mutedSoft';

export interface TextProps {
  children: ReactNode;
  variant?: TextVariant;
  tone?: TextTone;
  align?: 'left' | 'center' | 'right';
  heading?: boolean;
  tabular?: boolean;
  lines?: number;
}

/** All words on screen. heading marks a title for screen readers; tabular lines up digits. */
export function Text({ children, variant = 'bodyMd', tone = 'ink', align = 'left', heading, tabular, lines }: TextProps) {
  const { colors } = useTheme();
  const { fontWeight, ...size } = type[variant];
  return (
    <NativeText
      accessibilityRole={heading ? 'header' : undefined}
      numberOfLines={lines}
      style={[size, { fontFamily: fontFor(fontWeight), color: colors[tone], textAlign: align }, tabular && { fontVariant: ['tabular-nums'] }]}
    >
      {children}
    </NativeText>
  );
}
