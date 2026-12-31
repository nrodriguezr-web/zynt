import { Children, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { iconSize, line, radius, space } from '@lab/tokens';

import { Icon, type IconName } from '../Icon/Icon';
import { useTheme } from '../internal/theme';
import { Text, type TextTone } from '../Text/Text';

export interface ListProps {
  children: ReactNode;
}

/** Rows with a thin line between them. */
export function List({ children }: ListProps) {
  const { colors } = useTheme();
  return (
    <View>
      {Children.toArray(children).map((child, i) => (
        <View key={i} style={i > 0 && { borderTopWidth: line.thin, borderTopColor: colors.hairline }}>
          {child}
        </View>
      ))}
    </View>
  );
}

export interface ListRowProps {
  title: string;
  subtitle?: string;
  icon?: IconName;
  end?: string;
  endTone?: TextTone;
  meta?: string;
  onPress?: () => void;
}

/** One line of a List. end is the value on the right, meta the small text under it. */
export function ListRow({ title, subtitle, icon, end, endTone = 'ink', meta, onPress }: ListRowProps) {
  const { colors } = useTheme();
  const body = (
    <>
      {icon ? (
        <View style={[styles.disc, { backgroundColor: colors.surfaceStrong }]}>
          <Icon name={icon} size={iconSize.md} />
        </View>
      ) : null}
      <View style={styles.words}>
        <Text variant="titleSm" lines={1}>{title}</Text>
        {subtitle ? <Text variant="captionSm" tone="muted" lines={1}>{subtitle}</Text> : null}
      </View>
      {end || meta ? (
        <View style={styles.end}>
          {end ? <Text variant="titleMd" tone={endTone} tabular>{end}</Text> : null}
          {meta ? <Text variant="captionSm" tone="muted">{meta}</Text> : null}
        </View>
      ) : null}
    </>
  );
  if (!onPress) return <View style={styles.row}>{body}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={[title, subtitle, end].filter(Boolean).join(', ')} onPress={onPress} style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surfaceSoft }]}>
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: space.size56, paddingVertical: space.sm, borderRadius: radius.sm },
  disc: { width: space.size40, height: space.size40, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  words: { flex: 1, minWidth: 0, gap: space.xs },
  end: { alignItems: 'flex-end', gap: space.xxs },
});
