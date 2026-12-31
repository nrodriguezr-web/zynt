import { useState } from 'react';
import { StyleSheet, Text as NativeText, TextInput, View } from 'react-native';

import { iconSize, line, radius, shadow, space, type } from '@lab/tokens';

import { Icon } from '../Icon/Icon';
import { IconButton } from '../IconButton/IconButton';
import { fontFor } from '../internal/fonts';
import { useTheme } from '../internal/theme';

export interface SearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  clearLabel: string;
}

/** The one search field. It sits centered and opens to the left while someone types. label says what can be searched, for screen readers. */
export function Search({ value, onChange, placeholder, label, clearLabel }: SearchProps) {
  const { colors, scheme } = useTheme();
  const [focused, setFocused] = useState(false);
  const open = focused || value !== '';
  return (
    <View style={[styles.pill, { backgroundColor: colors.canvas, borderColor: focused ? colors.ink : 'transparent', boxShadow: shadow.float[scheme] }]}>
      {/* The kit writes the placeholder itself: a field cannot size itself to its words, so it would cut them off or lose the center. With very large text they shrink to fit. */}
      <View aria-hidden style={[styles.hint, !open && styles.centered]}>
        <Icon name="search" size={iconSize.md} stroke={2} tone="muted" />
        <View style={styles.words}>
          {value === '' ? <NativeText adjustsFontSizeToFit numberOfLines={1} style={[styles.type, { color: colors.muted }]}>{placeholder}</NativeText> : null}
        </View>
      </View>
      <TextInput
        accessibilityLabel={label}
        autoCapitalize="none"
        autoCorrect={false}
        onBlur={() => setFocused(false)}
        onChangeText={onChange}
        onFocus={() => setFocused(true)}
        returnKeyType="search"
        style={[styles.type, styles.field, { color: colors.ink }]}
        value={value}
      />
      {value !== '' ? <IconButton icon="close" label={clearLabel} variant="circle" onPress={() => onChange('')} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { height: space.size48, flexDirection: 'row', alignItems: 'center', paddingRight: space.xxs, borderWidth: line.strong, borderRadius: radius.full },
  hint: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.base, pointerEvents: 'none' },
  centered: { justifyContent: 'center' },
  words: { flexShrink: 1, minWidth: 0 },
  field: { flex: 1, minWidth: 0, height: '100%', paddingVertical: 0, paddingLeft: space.base + iconSize.md + space.sm, paddingRight: space.sm, borderRadius: radius.full, outlineStyle: 'solid', outlineWidth: 0 },
  type: { fontFamily: fontFor('400'), fontSize: type.titleSm.fontSize },
});
