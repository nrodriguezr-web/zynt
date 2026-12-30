import { createContext } from 'react';
import type { Animated } from 'react-native';

/** How far the Screen around has scrolled, for what reacts to it. */
export const ScrollContext = createContext<Animated.Value | null>(null);
