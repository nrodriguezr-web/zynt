import { StyleSheet, View } from 'react-native';

import { space } from '@lab/tokens';

import { AppCard } from '../AppCard/AppCard';
import { Icon } from '../Icon/Icon';
import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';

export interface ReviewCardProps {
  author: string;
  about: string;
  date: string;
  stars: number;
  starsLabel: string;
  children: string;
}

const STAR = 12;

/** What someone said, with their stars out of 5. about is who they are. Several go in an HScroll. starsLabel says the stars to screen readers. */
export function ReviewCard({ author, about, date, stars, starsLabel, children }: ReviewCardProps) {
  return (
    <AppCard outline>
      <Stack gap="sm">
        <Stack gap="xs">
          <Text variant="titleSm">{author}</Text>
          <Text variant="captionSm" tone="muted">{about}</Text>
        </Stack>
        <View style={styles.line}>
          <View accessible accessibilityRole="image" accessibilityLabel={starsLabel} style={styles.stars}>
            {[1, 2, 3, 4, 5].map((n) => <Icon key={n} name="star" size={STAR} filled={n <= stars} />)}
          </View>
          <Text variant="captionSm" tone="muted">{`· ${date}`}</Text>
        </View>
        <Text variant="bodySm" tone="body">{children}</Text>
      </Stack>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  stars: { flexDirection: 'row', gap: space.xxs },
});
