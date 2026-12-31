import { useRef } from 'react';
import { Image, StyleSheet, View, type ViewInstance } from 'react-native';

import { iconSize, radius, space } from '@lab/tokens';

import { AppCard } from '../AppCard/AppCard';
import { Icon } from '../Icon/Icon';
import { takeOff } from '../internal/flight';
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
  price?: string;
  priceNote?: string;
  label?: string;
  onPress?: () => void;
  tone?: Category;
  photo?: string;
  tags?: PersonTag[];
  rating?: string;
  ratingNote?: string;
  verified?: string;
  flight?: string;
}

const PHOTO = 96;

/** First and last name: "Ana María Ruiz" is AR. */
const initialsOf = (name: string) => {
  const words = name.trim().split(/\s+/);
  const ends = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return ends.map((word = '') => word.charAt(0)).join('').toUpperCase();
};

/** A person in a list. Without a photo it shows their initials. meta is place and years; send one or two tags; matched marks the ones that fit a filter. label reads the whole card to screen readers. On the person's own screen leave out onPress and the price, and send rating, ratingNote and verified. flight is the key that lets the card fly to the next Screen. */
export function PersonCard({ name, role, org, meta, price, priceNote, label, onPress, tone = 'green', photo, tags = [], rating, ratingNote, verified, flight }: PersonCardProps) {
  const { colors } = useTheme();
  const place = useRef<ViewInstance>(null);
  const press = onPress && (() => {
    if (flight) takeOff(flight, place.current);
    onPress();
  });
  return (
    <View ref={place} collapsable={false}>
      <AppCard outline label={label} onPress={press}>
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
                {price ? (
                  <Text variant="bodySm" tone="muted">
                    <Text variant="bodySm" weight="strong" tabular>{price}</Text>
                    {priceNote ? ` · ${priceNote}` : ''}
                  </Text>
                ) : null}
              </Stack>
              {rating ? (
                <Row gap="xs" wrap>
                  <Icon name="star" size={iconSize.sm} filled />
                  <Text variant="bodySm" weight="strong" tabular>{rating}</Text>
                  {ratingNote ? <Text variant="bodySm" tone="muted">{`· ${ratingNote}`}</Text> : null}
                </Row>
              ) : null}
              {verified ? (
                <Row gap="xs">
                  <Icon name="shield" size={iconSize.sm} tone="good" />
                  <Text variant="bodySm">{verified}</Text>
                </Row>
              ) : null}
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
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.base },
  thumb: { width: PHOTO, height: PHOTO, flexShrink: 0, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: radius.sm },
  photo: { position: 'absolute', top: 0, left: 0, width: PHOTO, height: PHOTO },
  words: { flex: 1, minWidth: 0 },
});
