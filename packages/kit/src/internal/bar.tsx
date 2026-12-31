import { StyleSheet, View } from 'react-native';

import { line, radius, shadow, space } from '@lab/tokens';

import { useTheme } from './theme';

export const BAR_HEIGHT = space.section;
/** What Screen leaves free at the bottom: the bar, its distance to the edge and some air above it. */
export const BAR_ROOM = BAR_HEIGHT + space.lg * 2;

/** The almost solid surface that TabBar and Orb share. It goes first inside them. */
export function BarSurface() {
  const { colors, scheme } = useTheme();
  return <View style={[styles.surface, { backgroundColor: scheme === 'dark' ? colors.surfaceSoft : colors.canvas, borderColor: colors.hairline, boxShadow: shadow.float[scheme] }]} />;
}

const styles = StyleSheet.create({
  surface: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderWidth: line.thin, borderRadius: radius.full, opacity: 0.96 },
});
