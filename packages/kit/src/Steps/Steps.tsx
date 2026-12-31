import { StyleSheet, View } from 'react-native';

import { radius, space } from '@lab/tokens';

import { useTheme } from '../internal/theme';
import { softOf, textToneOf, type Category } from '../internal/tones';
import { List } from '../List/List';
import { Text } from '../Text/Text';

export interface StepsProps {
  steps: string[];
  nowLabel: string;
  tone?: Category;
}

/** How someone got somewhere, in order. The last step is where they are now: it takes the tone and says nowLabel. */
export function Steps({ steps, nowLabel, tone = 'green' }: StepsProps) {
  const { colors } = useTheme();
  return (
    <List>
      {steps.map((step, i) => {
        const now = i === steps.length - 1;
        return (
          <View key={i} style={styles.row}>
            <View style={[styles.disc, { backgroundColor: now ? softOf(colors, tone) : colors.surfaceStrong }]}>
              <Text variant="titleSm" tone={now ? textToneOf(tone) : 'ink'}>{String(i + 1)}</Text>
            </View>
            <View style={styles.words}><Text variant="titleSm">{step}</Text></View>
            {now ? <Text variant="captionSm" tone="muted">{nowLabel}</Text> : null}
          </View>
        );
      })}
    </List>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: space.size56, paddingVertical: space.sm },
  disc: { width: space.size40, height: space.size40, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  words: { flex: 1, minWidth: 0 },
});
