import { useContext, type ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { radius, space } from '@lab/tokens';

import { Icon } from '../Icon/Icon';
import { ScrollContext } from '../internal/scroll';
import { useTheme } from '../internal/theme';
import { Text } from '../Text/Text';

export interface AppHeaderProps {
  brand?: string;
  title?: string;
  titleOnScroll?: boolean;
  onBack?: () => void;
  backLabel?: string;
  actions?: ReactNode;
}

const LATE = 112;
const ARCH = 'M4 32V16a13 13 0 0 1 26 0v16h-7V17a6 6 0 0 0-12 0v15z';

/** The top of a screen. brand shows the arch and the app name on the first screen; title and onBack are for the rest. titleOnScroll keeps the title out of sight until what it repeats has scrolled away. */
export function AppHeader({ brand, title, titleOnScroll, onBack, backLabel = 'Back', actions }: AppHeaderProps) {
  const { colors } = useTheme();
  const y = useContext(ScrollContext);
  const late = titleOnScroll && y ? { opacity: y.interpolate({ inputRange: [LATE - 32, LATE], outputRange: [0, 1], extrapolate: 'clamp' }) } : undefined;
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
      <Animated.View testID="header-title" style={[styles.title, late]}>
        <Text variant={titleOnScroll ? 'titleMd' : 'displaySm'} heading lines={1}>{brand ?? title ?? ''}</Text>
      </Animated.View>
      {actions}
      {late ? <Animated.View style={[styles.line, { backgroundColor: colors.hairline }, late]} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 40, paddingTop: space.base, paddingBottom: space.sm },
  back: { width: 40, height: 40, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, minWidth: 0 },
  line: { position: 'absolute', right: -space.base, bottom: 0, left: -space.base, height: 1 },
});
