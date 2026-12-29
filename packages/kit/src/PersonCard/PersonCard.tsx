import { Image, StyleSheet, View } from 'react-native';

import { radius, space } from '@lab/tokens';

import { AppCard } from '../AppCard/AppCard';
import { useTheme } from '../internal/theme';
import { softOf, textToneOf, type Category } from '../internal/tones';
import { Row } from '../Row/Row';
import { Stack } from '../Stack/Stack';
import { Tag } from '../Tag/Tag';
import { Text } from '../Text/Text';

export interface PersonTag {
  label: string;
  matched?: boolean;
}

export interface PersonCardProps {
  name: string;
  role: string;
  org: string;
  meta: string;
  price: string;
  priceNote: string;
  label: string;
  onPress: () => void;
  tone?: Category;
  photo?: string;
  tags?: PersonTag[];
}

/** First and last name: "Ana María Ruiz" is AR. */
const initialsOf = (name: string) => {
  const words = name.trim().split(/\s+/);
  const ends = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return ends.map((word = '') => word.charAt(0)).join('').toUpperCase();
};

/** A person in a list. Without a photo it shows their initials. meta is place and years; send one or two tags; matched marks the ones that fit a filter. label reads the whole card to screen readers. */
export function PersonCard({ name, role, org, meta, price, priceNote, label, onPress, tone = 'green', photo, tags = [] }: PersonCardProps) {
  const { colors } = useTheme();
  return (
    <AppCard outline label={label} onPress={onPress}>
      <View style={styles.row}>
        <View style={[styles.thumb, { backgroundColor: softOf(colors, tone) }]}>
          <Text variant="displayLg" weight="strong" tone={textToneOf(tone)}>{initialsOf(name)}</Text>
          {photo ? <Image source={{ uri: photo }} accessible={false} testID="person-photo" style={styles.photo} /> : null}
        </View>
        <View style={styles.words}>
          <Stack gap="sm">
            <Stack gap="xs">
              <Text variant="titleMd">{name}</Text>
              <Text variant="bodySm" tone="body">{role}</Text>
              <Text variant="bodySm" weight="strong">{org}</Text>
              <Text variant="bodySm" tone="muted">{meta}</Text>
              <Text variant="bodySm" tone="muted">
                <Text variant="bodySm" weight="strong" tabular>{price}</Text>
                {` · ${priceNote}`}
              </Text>
            </Stack>
            {tags.length ? (
              <Row gap="xs" wrap>
                {tags.map((tag) => (
                  <Tag key={tag.label} variant={tag.matched ? 'outline' : 'neutral'}>{tag.label}</Tag>
                ))}
              </Row>
            ) : null}
          </Stack>
        </View>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.base },
  thumb: { width: 96, height: 96, flexShrink: 0, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: radius.sm },
  photo: { position: 'absolute', top: 0, left: 0, width: 96, height: 96 },
  words: { flex: 1, minWidth: 0 },
});
