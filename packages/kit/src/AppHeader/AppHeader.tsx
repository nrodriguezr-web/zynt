import { useContext, type ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';

import { iconSize, line, radius, space } from '@lab/tokens';

import { Icon } from '../Icon/Icon';
import { Arch } from '../internal/Arch';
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
const MARK = 22;

/** The top of a screen. brand shows the arch and the app name on the first screen; title and onBack are for the rest. titleOnScroll keeps the title out of sight until what it repeats has scrolled away. */
export function AppHeader({ brand, title, titleOnScroll, onBack, backLabel = 'Back', actions }: AppHeaderProps) {
  const { colors } = useTheme();
  const y = useContext(ScrollContext);
  const late = titleOnScroll && y ? { opacity: y.interpolate({ inputRange: [LATE - 32, LATE], outputRange: [0, 1], extrapolate: 'clamp' }) } : undefined;
  return (
    <View style={styles.row}>
      {onBack ? (
        <Pressable accessibilityRole="button" accessibilityLabel={backLabel} onPress={onBack} style={[styles.back, { backgroundColor: colors.surfaceStrong }]}>
          <Icon name="chevronLeft" size={iconSize.md} />
        </Pressable>
      ) : null}
      {brand ? <Arch size={MARK} /> : null}
      <Animated.View testID="header-title" style={[styles.title, late]}>
        <Text variant={titleOnScroll ? 'titleMd' : 'displaySm'} heading lines={1}>{brand ?? title ?? ''}</Text>
      </Animated.View>
      {actions}
      {late ? <Animated.View style={[styles.line, { backgroundColor: colors.hairline }, late]} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: space.size40, paddingTop: space.base, paddingBottom: space.sm },
  back: { width: space.size40, height: space.size40, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, minWidth: 0 },
  line: { position: 'absolute', right: -space.base, bottom: 0, left: -space.base, height: line.thin },
});
