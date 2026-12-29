import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Ellipse, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useTheme } from '../internal/theme';

const HEIGHT = 200;
// LAB's four spots, in percent of the band, grown by the 28px that LAB blurs them.
// FADE is that blur: a phone cannot blur them, so they melt away in steps.
const SPOTS = [
  { color: 'glowA', cx: 16, cy: 17, rx: 51, ry: 45 },
  { color: 'glowB', cx: 84, cy: 23, rx: 53, ry: 47 },
  { color: 'glowC', cx: 52, cy: 57, rx: 55, ry: 41 },
  { color: 'glowD', cx: 83, cy: 75, rx: 42, ry: 37 },
] as const;
const FADE = [[0, 1], [0.25, 0.9], [0.5, 0.5], [0.75, 0.14], [1, 0]] as const;

/** The soft color behind the top of a screen: solid for 70px, gone by 200. Screen draws it with glow; use that. soft fades it to the light grey page. */
export function GlowBackground({ soft }: { soft?: boolean }) {
  const { colors, scheme } = useTheme();
  const id = useId().replace(/\W/g, '');
  const dark = scheme === 'dark';
  const floor = soft ? colors.surfaceSoft : colors.page;
  return (
    <View aria-hidden testID="glow" style={styles.band}>
      <Svg width="100%" height={HEIGHT} viewBox="0 0 100 100" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={`${id}wash`} x1="31%" y1="-28%" x2="69%" y2="128%">
            <Stop offset="0" stopColor={colors.glowA} />
            <Stop offset="0.48" stopColor={colors.glowC} />
            <Stop offset="1" stopColor={colors.glowB} />
          </LinearGradient>
          {SPOTS.map(({ color }) => (
            <RadialGradient key={color} id={id + color} cx="50%" cy="50%" rx="50%" ry="50%">
              {FADE.map(([offset, opacity]) => (
                <Stop key={offset} offset={offset} stopColor={colors[color]} stopOpacity={opacity} />
              ))}
            </RadialGradient>
          ))}
          <LinearGradient id={`${id}fade`} x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0.35" stopColor={floor} stopOpacity={0} />
            <Stop offset="1" stopColor={floor} />
          </LinearGradient>
        </Defs>
        <Rect width="100" height="100" fill={`url(#${id}wash)`} opacity={dark ? 0.13 : 0.52} />
        {SPOTS.map(({ color, ...place }) => (
          <Ellipse key={color} {...place} fill={`url(#${id}${color})`} opacity={dark ? 0.3 : 0.61} />
        ))}
        <Rect width="100" height="100" fill={`url(#${id}fade)`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  band: { position: 'absolute', top: 0, right: 0, left: 0, height: HEIGHT, overflow: 'hidden', pointerEvents: 'none' },
});
