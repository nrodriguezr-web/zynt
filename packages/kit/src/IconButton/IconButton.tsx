import { Pressable, StyleSheet, View } from 'react-native';

import { iconSize, line, radius, space } from '@lab/tokens';

import { Icon, type IconName } from '../Icon/Icon';
import { useTheme } from '../internal/theme';

export interface IconButtonProps {
  icon: IconName;
  label: string;
  onPress: () => void;
  variant?: 'outline' | 'circle';
}

/** A round button with only an icon. label is what it does, for screen readers. outline is for the page, circle for inside another control. */
export function IconButton({ icon, label, onPress, variant = 'outline' }: IconButtonProps) {
  const { colors } = useTheme();
  const outline = variant === 'outline';
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.target}>
      {({ pressed }) => (
        <View
          style={[
            styles.disc,
            outline ? styles.outline : styles.circle,
            { backgroundColor: pressed ? colors.surfaceSoft : outline ? colors.canvas : colors.surfaceStrong, borderColor: outline ? colors.hairline : 'transparent' },
          ]}
        >
          <Icon name={icon} size={outline ? iconSize.md : iconSize.sm} stroke={2} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // circle looks 32 but the finger still gets 40.
  target: { width: space.size40, height: space.size40, flexShrink: 0, alignItems: 'center', justifyContent: 'center' },
  disc: { alignItems: 'center', justifyContent: 'center', borderWidth: line.thin, borderRadius: radius.full },
  outline: { width: space.size40, height: space.size40 },
  circle: { width: space.size32, height: space.size32 },
});
