import { useId, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StatusBar, StyleSheet, Text as NativeText, useWindowDimensions, View, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { radius, space } from '@lab/tokens';

import { Arch } from '../internal/Arch';
import { fontFor } from '../internal/fonts';
import { useTheme } from '../internal/theme';
import { Text } from '../Text/Text';

export interface AuthLayoutProps {
  children: ReactNode;
  stage: ReactNode;
  brand: string;
  headline?: string;
  small?: boolean;
}

// The heights that matter. The panel keeps its full height and the top half gives up space.
const TIGHT = 540;
const NO_STAGE = 415;
const NO_HEADLINE = 260;
const NO_BRAND = 118;
// The widths: a tablet, and a screen with room for both halves side by side.
const MEDIUM = 560;
const WIDE = 900;

const headlineSize = (width: number, small?: boolean) => (width >= WIDE ? 52 : width >= MEDIUM ? (small ? 36 : 44) : small ? 24 : 32);

/** The frame of a login: stage is the visual on top, with brand and headline over it, and children go in the panel below, straight inside. The keyboard lifts the panel and the visual gives up its space, so the form is never covered. small calms the headline, for the steps after the first. It also colors the phone's status bar, so it reads over the visual. */
export function AuthLayout({ children, stage, brand, headline, small }: AuthLayoutProps) {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const [full, setFull] = useState(window.height);
  const [room, setRoom] = useState({ width: window.width, height: window.height });
  const [top, setTop] = useState(window.height);
  const fade = useId().replace(/\W/g, '');

  const wide = room.width >= WIDE;
  const phone = room.width < MEDIUM;
  const free = room.height - insets.top;
  const tight = phone && free <= TIGHT;
  const staged = !phone || free > NO_STAGE;
  const typing = full - room.height > 1;
  const tall = top - insets.top;
  const edge = phone ? space.lg : space.xl;
  const size = headlineSize(room.width, small);
  const y = wide ? space.xxl : tight ? space.base : edge;
  // Dark words on the light half, light words on the dark one: the stage is the opposite of the page.
  const lightBar = staged === (scheme === 'light');

  return (
    <View testID="auth" onLayout={(e) => setFull(e.nativeEvent.layout.height)} style={[styles.fill, { backgroundColor: colors.page }]}>
      <StatusBar barStyle={lightBar ? 'light-content' : 'dark-content'} />
      {/* padding on Android too: its window no longer shrinks for the keyboard. Where it still does, this adds nothing. */}
      <KeyboardAvoidingView behavior="padding" testID="auth-lift" style={styles.fill}>
        <View testID="auth-room" onLayout={(e: LayoutChangeEvent) => setRoom({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })} style={[styles.fill, wide && styles.side]}>
          {staged ? (
            <View testID="auth-stage" onLayout={(e) => setTop(e.nativeEvent.layout.height)} style={[styles.stage, { backgroundColor: colors.tide }]}>
              {stage}
              {headline && tall > NO_HEADLINE ? (
                <>
                  <View aria-hidden style={styles.fade}>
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
                  <View style={[styles.words, { right: edge, bottom: wide ? edge : radius.xl + space.lg, left: edge }]}>
                    <NativeText style={{ maxWidth: size * 12, fontFamily: fontFor('600'), fontSize: size, lineHeight: Math.round(size * 1.12), letterSpacing: size * -0.03, color: colors.onTide }}>{headline}</NativeText>
                  </View>
                </>
              ) : null}
              {tall > NO_BRAND ? (
                <View style={[styles.brand, { top: insets.top + edge, left: edge, backgroundColor: colors.canvas }]}>
                  <Arch size={18} />
                  <Text variant="titleLg">{brand}</Text>
                </View>
              ) : null}
            </View>
          ) : null}
          <ScrollView
            testID="auth-panel"
            keyboardShouldPersistTaps="handled"
            style={[styles.panel, { backgroundColor: colors.page }, wide ? { width: Math.min(room.width * 0.44, MEDIUM) } : [styles.below, { maxHeight: staged ? free : room.height }, staged && styles.over]]}
            contentContainerStyle={[
              wide && styles.middle,
              { paddingTop: y + (wide || !staged ? insets.top : 0), paddingBottom: y + (typing ? 0 : insets.bottom), paddingHorizontal: wide ? space.xxl : edge },
            ]}
          >
            <View style={[styles.form, { gap: tight ? space.base : space.lg }]}>{children}</View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  side: { flexDirection: 'row' },
  stage: { flexGrow: 1, flexShrink: 1, flexBasis: 0, minHeight: 0, minWidth: 0, overflow: 'hidden' },
  fade: { position: 'absolute', right: 0, bottom: 0, left: 0, height: '62%', pointerEvents: 'none' },
  words: { position: 'absolute' },
  brand: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.sm, paddingHorizontal: space.base, borderRadius: radius.full },
  panel: { flexGrow: 0 },
  below: { flexShrink: 1 },
  over: { marginTop: -radius.xl, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl },
  middle: { flexGrow: 1, justifyContent: 'center' },
  form: { width: '100%', maxWidth: 400, alignSelf: 'center' },
});
