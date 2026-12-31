import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { line, space } from '@lab/tokens';

import { Icon, type IconName } from '../Icon/Icon';
import { CountDot } from '../internal/CountDot';
import { useTheme } from '../internal/theme';
import { Text } from '../Text/Text';

export interface CategoryItem {
  key: string;
  label: string;
  icon: IconName;
}

export interface CategoryFilters {
  text: string;
  label: string;
  count: number;
  onPress: () => void;
}

export interface CategoryStripProps {
  items: CategoryItem[];
  current: string;
  onChange: (key: string) => void;
  label: string;
  filters?: CategoryFilters;
}

const ITEM_WIDTH = 64;
const DIVIDER_HEIGHT = 40;

function Words({ icon, text, on, count = 0 }: { icon: IconName; text: string; on: boolean; count?: number }) {
  return (
    <>
      <View>
        <Icon name={icon} tone={on ? 'ink' : 'muted'} stroke={1.5} />
        {count > 0 ? <View style={styles.count}><CountDot count={count} small /></View> : null}
      </View>
      <Text variant="buttonSm" weight={on ? 'strong' : undefined} tone={on ? 'ink' : 'muted'} lines={1}>{text}</Text>
    </>
  );
}

/** Browse a list by category: a sideways row of icons over words that reaches both edges of the phone. filters adds the first button: text is its word, label what screen readers say, count how many are on. Goes straight inside Screen. */
export function CategoryStrip({ items, current, onChange, label, filters }: CategoryStripProps) {
  const { colors } = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={styles.bleed} contentContainerStyle={styles.content}>
      {filters ? (
        <>
          <Pressable accessibilityRole="button" accessibilityLabel={filters.label} onPress={filters.onPress} style={[styles.item, styles.off]}>
            <Words icon="sliders" text={filters.text} on={filters.count > 0} count={filters.count} />
          </Pressable>
          <View style={[styles.divider, { backgroundColor: colors.hairline }]} />
        </>
      ) : null}
      <View role="tablist" aria-label={label} style={styles.items}>
        {items.map((item) => {
          const on = item.key === current;
          return (
            <Pressable key={item.key} role="tab" aria-label={item.label} aria-selected={on} onPress={() => onChange(item.key)} style={[styles.item, on ? { borderBottomColor: colors.ink } : styles.off]}>
              <Words icon={item.icon} text={item.label} on={on} />
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  bleed: { flexGrow: 0, marginHorizontal: -space.base },
  content: { alignItems: 'center', gap: space.base, paddingHorizontal: space.base },
  items: { flexDirection: 'row', gap: space.lg },
  item: { minWidth: ITEM_WIDTH, alignItems: 'center', gap: space.sm, paddingVertical: space.sm, borderBottomWidth: line.strong },
  off: { borderBottomColor: 'transparent' },
  divider: { width: line.thin, height: DIVIDER_HEIGHT },
  count: { position: 'absolute', top: -space.xs, right: -space.sm },
});
