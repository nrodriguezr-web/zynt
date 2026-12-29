import { useSyncExternalStore } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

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
