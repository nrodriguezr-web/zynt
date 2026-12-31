import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radius, space } from '@lab/tokens';

import { Icon, type IconName } from '../Icon/Icon';
import { BAR_HEIGHT, BarSurface } from '../internal/bar';
import { nativeDriver, useReducedMotion } from '../internal/motion';
import { useTheme } from '../internal/theme';
import { Orb, type OrbProps } from '../Orb/Orb';
import { Text } from '../Text/Text';

export interface TabItem {
  key: string;
  label: string;
  icon: IconName;
}

export interface TabBarProps {
  items: TabItem[];
  current: string;
  onPress: (key: string) => void;
  label: string;
  orb?: OrbProps;
}

const SWELL_MS = 150;
const SETTLE_MS = 270;

/** The pill behind the current tab. It slides to the new one and swells on the way. */
function Pill({ at, width }: { at: number; width: number }) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const [slide] = useState(() => new Animated.Value(at));
  const [swell] = useState(() => new Animated.Value(0));
  const last = useRef(at);
  useEffect(() => {
    if (last.current === at) return;
    last.current = at;
    if (reduced) {
      slide.setValue(at);
      return;
    }
    Animated.parallel([
      Animated.spring(slide, { toValue: at, stiffness: 260, damping: 22, mass: 1, useNativeDriver: nativeDriver }),
      Animated.sequence([
        Animated.timing(swell, { toValue: 1, duration: SWELL_MS, useNativeDriver: nativeDriver }),
        Animated.timing(swell, { toValue: 0, duration: SETTLE_MS, useNativeDriver: nativeDriver }),
      ]),
    ]).start();
  }, [at, reduced, slide, swell]);
  const transform = [
    { translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [0, width] }) },
    { scale: swell.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) },
  ];
  return <Animated.View testID="tab-pill" style={[styles.pill, { width, backgroundColor: colors.ink, transform }]} />;
}

/** The floating bar at the bottom, with 3 or 4 sections of one short word and an optional Orb. onPress also runs for the current tab. Give Screen tabBar so nothing hides under it. */
export function TabBar({ items, current, onPress, label, orb }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const [row, setRow] = useState(0);
  const at = Math.max(0, items.findIndex((item) => item.key === current));
  return (
    <View style={[styles.float, { bottom: space.lg + insets.bottom }]}>
      <View style={styles.wrap}>
        <View style={styles.bar}>
          <BarSurface />
          <View role="tablist" aria-label={label} onLayout={(e) => setRow(e.nativeEvent.layout.width)} style={styles.row}>
            {row ? <Pill at={at} width={row / items.length} /> : null}
            {items.map((item) => {
              const on = item.key === current;
              return (
                <Pressable key={item.key} role="tab" aria-label={item.label} aria-selected={on} onPress={() => onPress(item.key)} style={styles.tab}>
                  <Icon name={item.icon} tone={on ? 'ink' : 'muted'} stroke={on ? 2 : 1.75} />
                  <Text variant="badge" weight={on ? 'strong' : 'regular'} tone={on ? 'ink' : 'muted'} lines={1}>{item.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        {orb ? <Orb {...orb} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  float: { position: 'absolute', right: 0, left: 0, alignItems: 'center', pointerEvents: 'box-none' },
  wrap: { width: '100%', maxWidth: space.column, flexDirection: 'row', gap: space.sm, paddingHorizontal: space.base, pointerEvents: 'box-none' },
  bar: { flex: 1, minWidth: 0, height: BAR_HEIGHT, padding: space.xs },
  row: { flex: 1, flexDirection: 'row' },
  pill: { position: 'absolute', top: 0, bottom: 0, left: 0, borderRadius: radius.full, opacity: 0.1 },
  tab: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', gap: space.xs, paddingHorizontal: space.xs },
});
