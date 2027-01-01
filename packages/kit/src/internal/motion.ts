import { useEffect, useEffectEvent, useState, useSyncExternalStore } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform } from 'react-native';

/** The web has no native driver and warns if asked for it. */
export const nativeDriver = Platform.OS !== 'web';

let reduced = false;
let started = false;
const watchers = new Set<() => void>();
const set = (value: boolean) => {
  if (value === reduced) return;
  reduced = value;
  watchers.forEach((tell) => tell());
};
const watch = (tell: () => void) => {
  if (!started) {
    started = true;
    AccessibilityInfo.isReduceMotionEnabled().then(set, () => undefined);
    AccessibilityInfo.addEventListener('reduceMotionChanged', set);
  }
  watchers.add(tell);
  return () => void watchers.delete(tell);
};

/** True when the phone asks for less motion. Everything that moves in the kit checks it. */
export const useReducedMotion = () => useSyncExternalStore(watch, () => reduced, () => false);

/** The curve of the iPhone's own keyboard, so what the keyboard pushes moves with it. */
const GLIDE = { stiffness: 1000, damping: 500, mass: 3, overshootClamping: true, restDisplacementThreshold: 0.5, restSpeedThreshold: 10, useNativeDriver: nativeDriver };
const FADE_MS = 220;
const FADE = { duration: FADE_MS, easing: Easing.out(Easing.quad), useNativeDriver: nativeDriver };

/** A place on the screen that glides to where it has to be, from wherever it is. Null waits. onRest runs when it gets there. */
export function useGlide(to: number | null, from: number, onRest?: () => void) {
  const reduced = useReducedMotion();
  const [place] = useState(() => new Animated.Value(from));
  const rest = useEffectEvent(() => onRest?.());
  useEffect(() => {
    if (to === null) return;
    if (reduced) {
      place.setValue(to);
      rest();
    } else Animated.spring(place, { ...GLIDE, toValue: to }).start(({ finished }) => finished && rest());
  }, [place, to, reduced]);
  return place;
}

/** 1 while on, 0 while off, and a short fade between them. onRest runs when it ends. */
export function useFade(on: boolean, onRest?: () => void) {
  const reduced = useReducedMotion();
  const [value] = useState(() => new Animated.Value(on ? 1 : 0));
  const rest = useEffectEvent(() => onRest?.());
  useEffect(() => {
    const toValue = on ? 1 : 0;
    if (reduced) {
      value.setValue(toValue);
      rest();
    } else Animated.timing(value, { ...FADE, toValue }).start(({ finished }) => finished && rest());
  }, [value, on, reduced]);
  return value;
}
