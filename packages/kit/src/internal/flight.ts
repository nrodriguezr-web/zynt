import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { Animated, Easing, Platform, type ViewInstance } from 'react-native';

import { nativeDriver, useReducedMotion } from './motion';

const web = Platform.OS === 'web';
const TIME = 440;
const CURVE = Easing.bezier(0.2, 0.9, 0.25, 1);

/** Where the last card was when someone tapped it. */
let left: { key: string; top: number | undefined } | null = null;

/** Undefined where a view cannot say its place. The page then arrives without the card moving. */
const topOf = (node: ViewInstance | null) => (typeof node?.getBoundingClientRect === 'function' ? node.getBoundingClientRect().top : undefined);

/** A card calls it when it is tapped, before the next screen opens. */
export function takeOff(key: string, node: ViewInstance | null) {
  left = { key, top: topOf(node) };
}

/** Give it to the route that a card flies to. The phone fades the two screens; the web has no fade, so there the page fades itself over the list. */
export const flightRoute = web ? ({ presentation: 'transparentModal' } as const) : ({ animation: 'fade' } as const);

export interface Flight {
  /** The card that flies. */
  lead: RefObject<ViewInstance | null>;
  shift: Animated.AnimatedInterpolation<number>;
  /** 0 while the card is in its list, 1 once it is here. */
  arrived: Animated.AnimatedInterpolation<number>;
  /** The page has to let the list show behind it. */
  seeThrough: boolean;
  leave: () => void;
}

/** Measures again each time: the page may have scrolled since the card landed. */
function fly(toValue: 0 | 1, away: Animated.Value, distance: Animated.Value, from: number | undefined, node: ViewInstance | null, then?: () => void) {
  const here = topOf(node);
  distance.setValue(from === undefined || here === undefined ? 0 : from - here);
  Animated.timing(away, { toValue, duration: TIME, easing: CURVE, useNativeDriver: nativeDriver }).start(then);
}

/** The card with this key flies from its list to the top of this screen. leave flies it back and then runs goBack. Without a card to come from, or with less motion, nothing moves. */
export function useFlight(key: string, goBack: () => void): Flight {
  const reduced = useReducedMotion();
  const [from] = useState(() => (left?.key === key && !reduced ? left : null));
  const lead = useRef<ViewInstance>(null);
  const leaving = useRef(false);
  const [away] = useState(() => new Animated.Value(from === null ? 0 : 1));
  const [distance] = useState(() => new Animated.Value(0));
  const [moves] = useState(() => ({
    shift: Animated.multiply(away, distance) as unknown as Animated.AnimatedInterpolation<number>,
    arrived: away.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
  }));

  // Before the first paint, so the card is never seen at its destination first.
  useLayoutEffect(() => {
    left = null;
    if (from !== null) fly(0, away, distance, from.top, lead.current);
  }, [away, distance, from]);

  const leave = () => {
    if (leaving.current) return;
    leaving.current = true;
    if (from === null || reduced) goBack();
    else fly(1, away, distance, from.top, lead.current, goBack);
  };

  return { lead, ...moves, seeThrough: web && from !== null, leave };
}
