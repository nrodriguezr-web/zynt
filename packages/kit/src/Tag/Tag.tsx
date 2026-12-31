import { StyleSheet, View } from 'react-native';

import { line, radius, space } from '@lab/tokens';

import { useTheme } from '../internal/theme';
import { lineOf, softOf } from '../internal/tones';
import { Text } from '../Text/Text';

export interface TagProps {
  children: string;
  variant?: 'neutral' | 'outline';
}

/** One small label for a topic or a category. neutral is filled; outline is the quieter one, for the topics that match a filter. */
export function Tag({ children, variant = 'neutral' }: TagProps) {
  const { colors } = useTheme();
  const outline = variant === 'outline';
  return (
    <View style={[styles.tag, outline ? { borderColor: colors.hairline } : { backgroundColor: softOf(colors, 'neutral'), borderColor: lineOf(colors, 'neutral') }]}>
      <Text variant="badge" weight="regular" tone={outline ? 'muted' : 'catNeutralText'} lines={1}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: { alignSelf: 'flex-start', maxWidth: '100%', minHeight: space.size24, justifyContent: 'center', paddingHorizontal: space.sm, borderWidth: line.thin, borderRadius: radius.full },
});
