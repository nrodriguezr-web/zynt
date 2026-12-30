import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '../Button/Button';
import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';

export interface MoreTextProps {
  children: string;
  moreLabel: string;
}

/** A long text cut at three lines, with a button that shows the rest. A text that fits has no button. */
export function MoreText({ children, moreLabel }: MoreTextProps) {
  const [open, setOpen] = useState(false);
  const [whole, setWhole] = useState(0);
  const [cut, setCut] = useState(0);
  const text = (lines?: number) => <Text tone="body" lines={lines}>{children}</Text>;
  if (open) return text();
  return (
    <Stack gap="sm">
      <View>
        <View testID="more-cut" onLayout={(e) => setCut(e.nativeEvent.layout.height)}>{text(3)}</View>
        {/* The same text without the cut, only to know if something is missing. */}
        <View aria-hidden testID="more-whole" onLayout={(e) => setWhole(e.nativeEvent.layout.height)} style={styles.ruler}>{text()}</View>
      </View>
      {whole > cut + 1 ? <Button variant="outline" size="sm" onPress={() => setOpen(true)}>{moreLabel}</Button> : null}
    </Stack>
  );
}

const styles = StyleSheet.create({
  ruler: { position: 'absolute', top: 0, right: 0, left: 0, opacity: 0, pointerEvents: 'none' },
});
