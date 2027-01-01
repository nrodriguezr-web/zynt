import { useId, useState, type ReactNode } from 'react';
import { Animated, ScrollView, StatusBar, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { radius, space, type } from '@lab/tokens';

import { Arch } from '../internal/Arch';
import { clip } from '../internal/clip';
import { useKeyboardOver } from '../internal/keyboard';
import { useFade, useGlide } from '../internal/motion';
import { Swap } from '../internal/Swap';
import { useTheme } from '../internal/theme';
import { Text } from '../Text/Text';

export interface AuthLayoutProps {
  children: ReactNode;
  stage: ReactNode;
  brand: string;
  headline?: string;
  small?: boolean;
  step?: number;
}

const MARK = 18;
/** From this width both halves fit side by side. */
const WIDE = 900;
// Height left above the keyboard: up to SHORT the form gets tighter, up to TINY only the form stays.
const SHORT = 540;
const TINY = 415;
// Height the visual needs to carry its headline, and its brand.
const FITS_HEADLINE = 260;
const FITS_BRAND = 118;
/** How far up the visual darkens, so the headline reads over it. */
const SHADE = 320;

/** The frame of a login: stage is the visual on top, with brand and headline over it, and children go in the panel below, straight inside. The panel glides to make room for the keyboard and for each step, over a visual that does not move. small calms the headline and tightens the form, for the steps after the first. Change step to go from one to the next: higher comes from the right, lower from the left. It also colors the phone's status bar, so it reads over the visual. */
export function AuthLayout({ children, stage, brand, headline, small = false, step = 0 }: AuthLayoutProps) {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const [room, setRoom] = useState({ width: window.width, height: window.height });
  const [panel, setPanel] = useState<number | null>(null);
  const fade = useId().replace(/\W/g, '');

  const wide = room.width >= WIDE;
  const covered = useKeyboardOver(room.height);
  const free = room.height - insets.top - covered;
  const tight = !wide && (small || free <= SHORT);
  const staged = wide || free > TINY;
  // The panel ends in the room for the phone's home bar. With the keyboard open that part stays behind it.
  const lift = Math.max(0, covered - insets.bottom);
  const most = room.height - insets.top - lift;
  const top = panel === null ? null : room.height - panel - lift;
  const tall = top === null ? room.height : top + radius.xl - insets.top;
  const edge = wide ? space.xl : space.lg;
  const y = wide ? space.xxl : tight ? space.base : edge;
  const side = Math.min(room.width * 0.44, space.column);

  const place = useGlide(wide ? null : top, window.height);
  const saysIt = wide || (staged && tall > FITS_HEADLINE);
  const branded = wide || (staged && tall > FITS_BRAND);
  const said = useFade(saysIt);
  const signed = useFade(branded);
  const calm = useFade(small);

  const big = type[wide ? 'displayFigure' : 'displayXl'].fontSize;
  const scale = calm.interpolate({ inputRange: [0, 1], outputRange: [1, type[wide ? 'displayXl' : 'displaySm'].fontSize / big] });
  const words = headline ? (
    <Animated.View aria-hidden={!saysIt} style={[styles.shade, wide ? styles.half : styles.above, { opacity: said }]}>
      <View aria-hidden style={styles.fill}>
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id={fade} x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0" stopColor={colors.tide} stopOpacity={0} />
              <Stop offset="0.62" stopColor={colors.tide} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${fade})`} />
        </Svg>
      </View>
      <Animated.View style={[styles.words, { maxWidth: big * 12, right: edge, bottom: wide ? edge : radius.xl + space.lg, left: edge, transform: [{ scale }] }]}>
        <Text variant={wide ? 'displayFigure' : 'displayXl'} tone="onTide">{headline}</Text>
      </Animated.View>
    </Animated.View>
  ) : null;

  return (
    <View testID="auth-room" onLayout={(e) => setRoom({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })} style={[styles.fill, clip, { backgroundColor: colors.page }]}>
      {/* Dark words on the light half, light words on the dark one: the stage is the opposite of the page. */}
      <StatusBar barStyle={scheme === 'light' ? 'light-content' : 'dark-content'} />
      <View testID="auth-stage" aria-hidden={!staged} style={[styles.stage, { right: wide ? side : 0, backgroundColor: colors.tide }]}>
        {stage}
        {wide ? words : null}
      </View>
      <Animated.View testID="auth-lift" style={[styles.lift, wide ? { bottom: 0, width: side } : [styles.below, { transform: [{ translateY: place }] }]]}>
        {wide ? null : words}
        {wide ? null : <View style={[styles.under, { height: room.height, backgroundColor: colors.page }]} />}
        <ScrollView
          testID="auth-panel"
          onLayout={(e) => setPanel(e.nativeEvent.layout.height)}
          keyboardShouldPersistTaps="handled"
          style={[{ backgroundColor: colors.page }, wide ? styles.column : [styles.panel, styles.round, { minHeight: staged ? 0 : most, maxHeight: most }]]}
          contentContainerStyle={[
            wide && styles.middle,
            { paddingTop: y + (wide ? insets.top : 0), paddingBottom: y + (wide ? covered : 0) + insets.bottom, paddingHorizontal: wide ? space.xxl : edge },
          ]}
        >
          <View style={styles.form}>
            <Swap step={step} style={{ gap: tight ? space.base : space.lg }}>{children}</Swap>
          </View>
        </ScrollView>
      </Animated.View>
      <Animated.View aria-hidden={!branded} style={[styles.brand, { top: insets.top + edge, left: edge, backgroundColor: colors.canvas, opacity: signed }]}>
        <Arch size={MARK} />
        <Text variant="titleLg">{brand}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  stage: { position: 'absolute', top: 0, bottom: 0, left: 0, overflow: 'hidden' },
  shade: { position: 'absolute', right: 0, bottom: 0, left: 0, height: SHADE, pointerEvents: 'none' },
  half: { height: '62%' },
  // On top of the panel, and a little behind its round corners.
  above: { bottom: '100%', marginBottom: -radius.xl },
  words: { position: 'absolute', transformOrigin: 'left bottom' },
  brand: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.sm, paddingHorizontal: space.base, borderRadius: radius.full, pointerEvents: 'none' },
  lift: { position: 'absolute', top: 0, right: 0 },
  below: { bottom: 'auto', left: 0 },
  // More page under the panel: while it glides, its end can be above the end of the screen.
  under: { position: 'absolute', top: '50%', right: 0, left: 0 },
  panel: { flexGrow: 0 },
  column: { flexGrow: 1, flexBasis: 0 },
  round: { borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl },
  middle: { flexGrow: 1, justifyContent: 'center' },
  form: { width: '100%', maxWidth: space.column, alignSelf: 'center' },
});
