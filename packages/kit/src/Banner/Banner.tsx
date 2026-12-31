import { Pressable, StyleSheet, View } from 'react-native';

import { press, radius, space } from '@lab/tokens';

import { Icon, type IconName } from '../Icon/Icon';
import { useTheme } from '../internal/theme';
import { softOf, type Category } from '../internal/tones';
import { Text } from '../Text/Text';

export interface BannerProps {
  title: string;
  children: string;
  icon: IconName;
  tone: 'app' | Category;
  onPress: () => void;
}

const HEIGHT = 112;

/** A tinted card that invites somewhere. The whole card is the button. Several go in an HScroll. */
export function Banner({ title, children, icon, tone, onPress }: BannerProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${children}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, { backgroundColor: tone === 'app' ? colors.appSoft : softOf(colors, tone) }, pressed && styles.pressed]}
    >
      <View style={styles.words}>
        <Text variant="titleMd" lines={2}>{title}</Text>
        <Text variant="bodySm" tone="body" lines={2}>{children}</Text>
      </View>
      <View style={[styles.disc, { backgroundColor: colors.canvas }]}>
        <Icon name={icon} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // It grows only when the phone uses larger text.
  card: { minHeight: HEIGHT, flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: space.base, paddingVertical: space.base, paddingLeft: space.lg, paddingRight: space.base, borderRadius: radius.md },
  pressed: { transform: [{ scale: press.card }] },
  words: { flex: 1, minWidth: 0, gap: space.xs },
  disc: { width: space.size48, height: space.size48, flexShrink: 0, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
});
