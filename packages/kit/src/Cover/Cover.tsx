import { useState, type ReactNode } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { useFade } from '../internal/motion';

export interface CoverProps {
  show: boolean;
  cover: ReactNode;
  children: ReactNode;
}

/** A whole screen in front of another, like a welcome before the app. children are not there until show is false; then cover fades away over them. */
export function Cover({ show, cover, children }: CoverProps) {
  const [gone, setGone] = useState(!show);
  if (show && gone) setGone(false);
  const opacity = useFade(show, () => setGone(!show));
  return (
    <View style={styles.fill}>
      {show ? null : children}
      {show || !gone ? <Animated.View aria-hidden={!show} style={[styles.over, { opacity, pointerEvents: show ? 'auto' : 'none' }]}>{cover}</Animated.View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  over: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
});
