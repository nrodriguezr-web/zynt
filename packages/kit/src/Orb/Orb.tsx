import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '../Icon/Icon';
import { BAR_HEIGHT, BarSurface } from '../internal/bar';

export interface OrbProps {
  label: string;
  onPress: () => void;
}

/** Rounder than a card, so it shrinks a little more. */
const PRESSED = 0.95;

/** The one floating round action of a screen: it opens the assistant. It lives in the TabBar. */
export function Orb({ label, onPress }: OrbProps) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.orb, pressed && styles.pressed]}>
      <BarSurface />
      {/* On the web an icon with no box of its own would paint under the surface. */}
      <View>
        <Icon name="sparkle" tone="good" filled />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  orb: { width: BAR_HEIGHT, height: BAR_HEIGHT, flexShrink: 0, alignItems: 'center', justifyContent: 'center' },
  pressed: { transform: [{ scale: PRESSED }] },
});
