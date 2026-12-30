import { createContext, useContext, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from 'react';
import { Animated, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { space } from '@lab/tokens';

import { GlowBackground } from '../GlowBackground/GlowBackground';
import { BAR_ROOM } from '../internal/bar';
import type { Flight } from '../internal/flight';
import { COLUMN } from '../internal/layout';
import { nativeDriver, useReducedMotion } from '../internal/motion';
import { ScrollContext } from '../internal/scroll';
import { useTheme } from '../internal/theme';

/** What a Screen's ref can do. */
export interface ScreenHandle {
  scrollToTop: () => void;
  scrollToMark: (name: string) => void;
}

export interface ScreenProps {
  children: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  glow?: boolean;
  soft?: boolean;
  tabBar?: boolean;
  lead?: ReactNode;
  flight?: Flight;
  ref?: Ref<ScreenHandle>;
}

const MarkContext = createContext<(name: string, y: number) => void>(() => undefined);
const GLOW_GONE = 200;
const FOOTER_DROP = 96;

/** The frame of every screen: safe areas, gutters, scroll. header stays on top, footer stays at the bottom. soft makes the page light grey, and the glow fades to it; tabBar leaves room for a floating TabBar. ref gives scrollToTop() and scrollToMark(name), for a ScreenMark. lead goes first and is the card that flies here from a list: give the PersonCard of the list a flight key, this Screen flight={useFlight(key, goBack)}, the back arrow flight.leave, and the route the options flightRoute. */
export function Screen({ children, header, footer, glow, soft, tabBar, lead, flight, ref }: ScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const scroll = useRef<ScrollViewInstance>(null);
  const marks = useRef(new Map<string, number>());
  const [mark] = useState(() => (name: string, y: number) => void marks.current.set(name, y));
  const [y] = useState(() => new Animated.Value(0));
  useImperativeHandle(ref, () => {
    const go = (to: number) => scroll.current?.scrollTo({ y: to, animated: !reduced });
    return {
      scrollToTop: () => go(0),
      scrollToMark: (name) => {
        const at = marks.current.get(name);
        if (at !== undefined) go(Math.max(0, at - space.sm));
      },
    };
  }, [reduced]);
  // The glow leaves with the content, so the header ends up over a plain page.
  const leave = y.interpolate({ inputRange: [0, GLOW_GONE], outputRange: [0, -GLOW_GONE], extrapolate: 'clamp' });
  const page = soft ? colors.surfaceSoft : colors.page;
  const fade = flight && { opacity: flight.arrived };
  const rise = flight && { opacity: flight.arrived, transform: [{ translateY: flight.arrived.interpolate({ inputRange: [0, 1], outputRange: [space.xxl, 0] }) }] };
  const drop = flight && { opacity: flight.arrived, transform: [{ translateY: flight.arrived.interpolate({ inputRange: [0, 1], outputRange: [FOOTER_DROP, 0] }) }] };
  return (
    <View testID="screen" style={[styles.page, { backgroundColor: flight?.seeThrough ? 'transparent' : page, paddingTop: insets.top }]}>
      {flight?.seeThrough ? <Animated.View style={[styles.behind, { backgroundColor: page }, fade]} /> : null}
      {glow ? <Animated.View style={[styles.glow, { transform: [{ translateY: leave }] }]}><GlowBackground soft={soft} /></Animated.View> : null}
      {header ? <Animated.View style={[styles.column, fade]}><ScrollContext.Provider value={y}>{header}</ScrollContext.Provider></Animated.View> : null}
      <Animated.ScrollView
        ref={scroll}
        testID="screen-scroll"
        keyboardShouldPersistTaps="handled"
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y } } }], { useNativeDriver: nativeDriver })}
        scrollEventThrottle={16}
        contentContainerStyle={[styles.column, styles.content, { paddingBottom: (tabBar ? BAR_ROOM : space.section) + insets.bottom }]}
      >
        {lead ? <Animated.View ref={flight?.lead} testID="screen-lead" style={[styles.lead, flight && { transform: [{ translateY: flight.shift }] }]}>{lead}</Animated.View> : null}
        <MarkContext.Provider value={mark}>{flight ? <Animated.View style={[styles.body, rise]}>{children}</Animated.View> : children}</MarkContext.Provider>
      </Animated.ScrollView>
      {footer ? <Animated.View style={[styles.column, styles.footer, { paddingBottom: space.base + insets.bottom }, drop]}>{footer}</Animated.View> : null}
    </View>
  );
}

export interface ScreenMarkProps {
  name: string;
  children: ReactNode;
}

/** A section the Screen can scroll to by name. Goes straight inside Screen. */
export function ScreenMark({ name, children }: ScreenMarkProps) {
  const mark = useContext(MarkContext);
  return <View testID={`mark-${name}`} onLayout={(e) => mark(name, e.nativeEvent.layout.y)}>{children}</View>;
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  column: { width: '100%', maxWidth: COLUMN, alignSelf: 'center', paddingHorizontal: space.base },
  content: { gap: space.lg, paddingTop: space.sm },
  lead: { zIndex: 1 },
  body: { gap: space.lg },
  behind: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  footer: { paddingTop: space.base },
  glow: { position: 'absolute', top: 0, right: 0, left: 0, pointerEvents: 'none' },
});
