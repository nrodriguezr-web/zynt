import { Children, useState, type ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, useWindowDimensions, View, type ViewStyle } from 'react-native';

import { radius, space } from '@lab/tokens';

import { COLUMN } from '../internal/layout';
import { useTheme } from '../internal/theme';

export interface HScrollProps {
  children: ReactNode;
  label: string;
}

const GAP = space.sm;
// The web ignores snapToInterval, so there the browser does the stopping.
const web = Platform.OS === 'web';
const webRow = { flexGrow: 0, scrollSnapType: 'x mandatory', scrollPaddingLeft: space.base } as ViewStyle;
const webCard = { flexGrow: 0, scrollSnapAlign: 'start' } as ViewStyle;

/** Cards in a sideways row that stops card by card, with dots under it and the next card peeking in. It reaches both edges of the phone. Goes straight inside Screen. */
export function HScroll({ children, label }: HScrollProps) {
  const { colors } = useTheme();
  const phone = useWindowDimensions().width;
  const [measured, setMeasured] = useState(0);
  const [scrolledTo, setScrolledTo] = useState(0);
  const cards = Children.toArray(children);
  // The margin, the card, the gap, and a peek of the next one.
  const card = (measured || Math.min(phone, COLUMN)) - space.xl * 2;
  const at = Math.min(scrolledTo, cards.length - 1);
  return (
    <View style={styles.stack}>
      <ScrollView
        aria-label={label}
        contentContainerStyle={styles.content}
        decelerationRate="fast"
        disableIntervalMomentum
        horizontal
        onLayout={(e) => setMeasured(e.nativeEvent.layout.width)}
        onScroll={(e) => setScrolledTo(Math.max(0, Math.round(e.nativeEvent.contentOffset.x / (card + GAP))))}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        snapToInterval={card + GAP}
        style={[styles.bleed, web && webRow]}
      >
        {cards.map((child, i) => (
          <View key={i} style={[{ width: card }, web && webCard]}>{child}</View>
        ))}
      </ScrollView>
      {cards.length > 1 ? (
        <View aria-hidden style={styles.dots}>
          {cards.map((_, i) => (
            <View key={i} testID={i === at ? 'dot-on' : 'dot'} style={[styles.dot, i === at ? [styles.on, { backgroundColor: colors.muted }] : { backgroundColor: colors.borderStrong }]} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: space.sm },
  bleed: { flexGrow: 0, marginHorizontal: -space.base },
  content: { gap: GAP, paddingHorizontal: space.base },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: space.xs },
  dot: { width: 8, height: 8, borderRadius: radius.full },
  on: { width: 16 },
});
