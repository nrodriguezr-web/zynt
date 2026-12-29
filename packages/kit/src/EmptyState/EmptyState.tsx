import { StyleSheet, View } from 'react-native';

import { space } from '@lab/tokens';

import { AppCard } from '../AppCard/AppCard';
import { Text } from '../Text/Text';

export interface EmptyStateProps {
  title: string;
  text: string;
}

/** What a list says when nothing matches. Put the button that fixes it right under it. */
export function EmptyState({ title, text }: EmptyStateProps) {
  return (
    <AppCard>
      <View style={styles.words}>
        <Text variant="displaySm" heading>{title}</Text>
        <Text variant="titleSm" weight="regular" tone="muted">{text}</Text>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  words: { gap: space.base, padding: space.sm },
});
