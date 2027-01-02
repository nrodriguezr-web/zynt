import { memo, useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { space } from '@lab/tokens';

import { nativeDriver, useReducedMotion } from './motion';

export interface SwapProps {
  /** Which step this is. A higher one comes from the right, a lower one from the left. */
  step: number;
  children: ReactNode;
  /** For each step, like the gap between its pieces. */
  style?: StyleProp<ViewStyle>;
}

const TIME = 300;
const SHIFT = space.lg;
const CURVE = Easing.out(Easing.cubic);

/** What is leaving keeps how it looked: while live is false, nothing in it changes. */
export const Pane = memo(function Pane({ children }: { live: boolean; children: ReactNode }) {
  return children;
}, (_, next) => !next.live);

/** Changes one step for the next. Both are there for a moment, so the new field takes the keyboard before the old one goes and it never closes. */
export function Swap({ step, children, style }: SwapProps) {
  const reduced = useReducedMotion();
  const [at, setAt] = useState(() => ({ step, before: null as number | null, way: 1, turn: new Animated.Value(1) }));
  if (step !== at.step) setAt({ step, before: reduced ? null : at.step, way: step > at.step ? 1 : -1, turn: new Animated.Value(reduced ? 1 : 0) });

  const { turn, before, way } = at;
  useEffect(() => {
    const move = Animated.timing(turn, { toValue: 1, duration: TIME, easing: CURVE, useNativeDriver: nativeDriver });
    move.start(({ finished }) => finished && setAt((now) => (now.turn === turn && now.before !== null ? { ...now, before: null } : now)));
    return () => move.stop();
  }, [turn]);

  const arrive = {
    opacity: turn.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 0, 1] }),
    transform: [{ translateX: turn.interpolate({ inputRange: [0, 1], outputRange: [way * SHIFT, 0] }) }],
  };
  const leave = {
    opacity: turn.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0, 0] }),
    transform: [{ translateX: turn.interpolate({ inputRange: [0, 1], outputRange: [0, -way * SHIFT] }) }],
  };
  return (
    <View>
      {(before === null ? [at.step] : [before, at.step]).map((key) => {
        const live = key === at.step;
        return (
          <Animated.View key={key} aria-hidden={!live} style={[style, live ? arrive : [styles.leaving, leave]]}>
            <Pane live={live}>{children}</Pane>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  leaving: { position: 'absolute', top: 0, right: 0, left: 0, pointerEvents: 'none' },
});
