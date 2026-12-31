import { StyleSheet, View } from 'react-native';

import { iconSize, space } from '@lab/tokens';

import { Icon, type IconName } from '../Icon/Icon';
import { Text } from '../Text/Text';

export interface IconLineProps {
  icon: IconName;
  children: string;
  tone?: 'muted' | 'good';
}

/** A small fact with its icon, under what it explains. tone colors only the icon. */
export function IconLine({ icon, children, tone = 'muted' }: IconLineProps) {
  return (
    <View style={styles.row}>
      <Icon name={icon} size={iconSize.sm} stroke={2} tone={tone} />
      <View style={styles.words}>
        <Text variant="bodySm" tone="body">{children}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  words: { flex: 1, minWidth: 0 },
});
