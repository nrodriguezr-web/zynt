import { Pressable, StyleSheet, View } from 'react-native';

import { radius } from '@lab/tokens';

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
          <Icon name={icon} size={outline ? 18 : 16} stroke={2} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // circle looks 32 but the finger still gets 40.
  target: { width: 40, height: 40, flexShrink: 0, alignItems: 'center', justifyContent: 'center' },
  disc: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderRadius: radius.full },
  outline: { width: 40, height: 40 },
  circle: { width: 32, height: 32 },
});
