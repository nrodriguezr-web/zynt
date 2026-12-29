import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { radius, space } from '@lab/tokens';

import { Icon } from '../Icon/Icon';
import { useTheme } from '../internal/theme';
import { Text } from '../Text/Text';

export interface AppHeaderProps {
  brand?: string;
  title?: string;
  onBack?: () => void;
  backLabel?: string;
  actions?: ReactNode;
}

const ARCH = 'M4 32V16a13 13 0 0 1 26 0v16h-7V17a6 6 0 0 0-12 0v15z';

/** The top of a screen. brand shows the arch and the app name on the first screen; title and onBack are for the rest. */
export function AppHeader({ brand, title, onBack, backLabel = 'Back', actions }: AppHeaderProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      {onBack ? (
        <Pressable accessibilityRole="button" accessibilityLabel={backLabel} onPress={onBack} style={[styles.back, { backgroundColor: colors.surfaceStrong }]}>
          <Icon name="chevronLeft" size={20} />
        </Pressable>
      ) : null}
      {brand ? (
        <Svg width={22} height={22} viewBox="0 0 34 34">
          <Path d={ARCH} fill={colors.app} />
        </Svg>
      ) : null}
      <View style={styles.title}>
        <Text variant="displaySm" heading lines={1}>{brand ?? title ?? ''}</Text>
      </View>
      {actions}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 40, paddingTop: space.base, paddingBottom: space.sm },
  back: { width: 40, height: 40, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, minWidth: 0 },
});
