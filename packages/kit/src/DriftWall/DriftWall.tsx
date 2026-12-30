import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { radius, space } from '@lab/tokens';

import { COLUMN } from '../internal/layout';
import { nativeDriver, useReducedMotion } from '../internal/motion';
import { useTheme } from '../internal/theme';
import { softOf, textToneOf, type Category } from '../internal/tones';
import { Text } from '../Text/Text';

export interface DriftCard {
  text: string;
  mark?: string;
  tone?: Category;
}

export interface DriftWallProps {
  cards: DriftCard[];
}

const GAP = space.md;
const SHAPE = 3.7 / 3;
// The wall is tilted, so it is larger than its place. Otherwise the corners would be empty.
// Its height is fixed, not the lanes': it turns around its center, and that has to be the center of its place.
const SPILL = { x: 0.1, y: 0.14 };
/** How long each lane takes to pass one card, in ms. Different, so they never line up. */
const PACE = [11500, 14500, 13000, 11500];

/** A wall of cards that drifts slowly, for AuthLayout's stage. A card with mark shows it large over its text, in its tone; a card without mark is text on the app color. It is decoration: screen readers skip it, and it stays still when the phone asks for less motion. */
export function DriftWall({ cards }: DriftWallProps) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const count = size.width < COLUMN ? 3 : 4;
  const lanes = PACE.slice(0, count).map((pace, lane) => ({ pace, cards: cards.filter((_, i) => i % count === lane) }));
  const fill = size.height * (1 + SPILL.y * 2);
  const width = (size.width * (1 + SPILL.x * 2) - GAP * (count - 1)) / count;
  return (
    <View aria-hidden testID="drift-wall" onLayout={(e) => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })} style={styles.place}>
      {size.width ? (
        <View style={[styles.wall, { height: fill, top: -size.height * SPILL.y, left: -size.width * SPILL.x }]}>
          {lanes.map((lane, i) => (lane.cards.length ? <Lane key={i} {...lane} down={i === 1} width={width} fill={fill} /> : null))}
        </View>
      ) : null}
    </View>
  );
}

function Lane({ cards, pace, down, width, fill }: { cards: DriftCard[]; pace: number; down: boolean; width: number; fill: number }) {
  const reduced = useReducedMotion();
  const [turn] = useState(() => new Animated.Value(0));
  const duration = cards.length * pace;
  useEffect(() => {
    if (reduced) return;
    turn.setValue(0);
    const drift = Animated.loop(Animated.timing(turn, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: nativeDriver }));
    drift.start();
    return () => drift.stop();
  }, [turn, duration, reduced]);

  // One turn moves the lane by all its cards. The copies below look the same, so nobody sees it start again.
  const loop = cards.length * (width * SHAPE + GAP);
  const copies = 1 + Math.ceil(fill / loop);
  const move = turn.interpolate({ inputRange: [0, 1], outputRange: down ? [-loop, 0] : [0, -loop] });
  return (
    <Animated.View testID="drift-lane" style={{ width, transform: [{ translateY: reduced ? 0 : move }] }}>
      {Array.from({ length: copies }, (_, copy) => cards.map((card, i) => <Tile key={`${copy}-${i}`} {...card} height={width * SHAPE} />))}
    </Animated.View>
  );
}

function Tile({ text, mark, tone = 'neutral', height }: DriftCard & { height: number }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.tile, mark ? styles.spread : styles.low, { height, backgroundColor: mark ? softOf(colors, tone) : colors.app }]}>
      {mark ? <Text variant="displayFigure" tone={textToneOf(tone)} lines={1}>{mark}</Text> : null}
      <Text variant={mark ? 'caption' : 'titleLg'} tone={mark ? 'ink' : 'onTide'}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  place: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden', pointerEvents: 'none' },
  wall: { position: 'absolute', flexDirection: 'row', alignItems: 'flex-start', gap: GAP, transform: [{ rotate: '-7deg' }] },
  spread: { justifyContent: 'space-between' },
  low: { justifyContent: 'flex-end' },
  tile: { marginBottom: GAP, padding: space.md, borderRadius: radius.md, overflow: 'hidden' },
});
