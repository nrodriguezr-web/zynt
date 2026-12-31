import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { line, press, radius, shadow, space } from '@lab/tokens';

import { useTheme } from '../internal/theme';
import { Row } from '../Row/Row';
import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';

export interface AppCardProps {
  children: ReactNode;
  title?: string;
  note?: string;
  action?: ReactNode;
  onPress?: () => void;
  label?: string;
  outline?: boolean;
}

/** A floating surface for one idea. With onPress the whole card is a button; give it a label. outline swaps the shadow for a thin line, for long lists of cards. */
export function AppCard({ children, title, note, action, onPress, label, outline }: AppCardProps) {
  const { colors, scheme } = useTheme();
  const surface = [styles.card, { backgroundColor: colors.surfaceCard }, outline ? { borderWidth: line.thin, borderColor: colors.hairline } : { boxShadow: shadow.float[scheme] }];
  const side = action ?? (note ? <Text variant="captionSm" tone="muted">{note}</Text> : null);
  const body = (
    <Stack>
      {title || side ? (
        <Row between>
          {title ? <Text variant="titleMd" heading>{title}</Text> : null}
          {side}
        </Row>
      ) : null}
      {children}
    </Stack>
  );
  if (!onPress) return <View style={surface}>{body}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label ?? title} onPress={onPress} style={({ pressed }) => [surface, pressed && styles.pressed]}>
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { padding: space.base, borderRadius: radius.md },
  pressed: { transform: [{ scale: press.card }] },
});
