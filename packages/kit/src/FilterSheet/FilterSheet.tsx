import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { space } from '@lab/tokens';

import { BottomSheet } from '../BottomSheet/BottomSheet';
import { Button } from '../Button/Button';
import { Checkbox } from '../Checkbox/Checkbox';
import { CountDot } from '../internal/CountDot';
import { useTheme } from '../internal/theme';
import { List } from '../List/List';
import { Text } from '../Text/Text';

export interface FilterOption {
  key: string;
  label: string;
  checked: boolean;
  count?: number;
  disabled?: boolean;
}

export interface FilterArea {
  key: string;
  label: string;
  options: FilterOption[];
  count?: number;
  pickOne?: boolean;
}

export interface FilterSheetProps {
  open: boolean;
  title: string;
  areas: FilterArea[];
  onToggle: (area: string, option: string) => void;
  onClear: () => void;
  onApply: () => void;
  onClose: () => void;
  clearLabel: string;
  applyLabel: string;
  closeLabel: string;
}

const AREAS_WIDTH = 152;
const CHOSEN_LINE = 4;

/** Filters for a long list: areas on the left with how many are on, their options with their results on the right. pickOne makes an area single choice. applyLabel says what people get, like how many results. */
export function FilterSheet({ open, title, areas, onToggle, onClear, onApply, onClose, clearLabel, applyLabel, closeLabel }: FilterSheetProps) {
  const { colors } = useTheme();
  const [picked, setPicked] = useState('');
  const area = areas.find((a) => a.key === picked) ?? areas[0];
  const actions = (
    <View style={styles.foot}>
      <Button variant="outline" onPress={onClear}>{clearLabel}</Button>
      <View style={styles.apply}>
        <Button fullWidth onPress={onApply}>{applyLabel}</Button>
      </View>
    </View>
  );
  return (
    <BottomSheet full open={open} title={title} closeLabel={closeLabel} onClose={onClose} actions={actions}>
      <View style={styles.panes}>
        <ScrollView style={[styles.areas, { backgroundColor: colors.surfaceStrong }]} contentContainerStyle={styles.areaList}>
          <View role="tablist" aria-label={title} aria-orientation="vertical">
            {areas.map((a) => {
              const on = a.key === area?.key;
              return (
                <Pressable key={a.key} role="tab" aria-label={a.count ? `${a.label}, ${a.count}` : a.label} aria-selected={on} onPress={() => setPicked(a.key)} style={[styles.area, on ? { backgroundColor: colors.page, borderLeftColor: colors.ink } : styles.off]}>
                  <View style={styles.words}>
                    <Text variant="buttonSm" weight={on ? 'strong' : undefined} tone={on ? 'ink' : 'body'}>{a.label}</Text>
                  </View>
                  {a.count ? <CountDot count={a.count} /> : null}
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
        {area ? (
          <ScrollView key={area.key} style={styles.options} contentContainerStyle={styles.optionList}>
            <View role={area.pickOne ? 'radiogroup' : 'group'} aria-label={area.label}>
              <List>
                {area.options.map((o) => (
                  <Checkbox key={o.key} kind={area.pickOne ? 'one' : 'many'} checked={o.checked} count={o.count} disabled={o.disabled} onChange={() => onToggle(area.key, o.key)}>
                    {o.label}
                  </Checkbox>
                ))}
              </List>
            </View>
          </ScrollView>
        ) : null}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  panes: { flex: 1, flexDirection: 'row' },
  // Wide enough for "Disponibilidad" with its count.
  areas: { width: AREAS_WIDTH, flexGrow: 0, flexShrink: 0 },
  areaList: { paddingVertical: space.sm },
  area: { minHeight: space.size56, flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingVertical: space.sm, paddingLeft: space.base - space.xs, paddingRight: space.sm, borderLeftWidth: CHOSEN_LINE },
  off: { borderLeftColor: 'transparent' },
  words: { flex: 1, minWidth: 0 },
  options: { flex: 1 },
  optionList: { paddingHorizontal: space.base, paddingVertical: space.sm },
  foot: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  apply: { flex: 1, minWidth: 0 },
});
