import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { line, radius, space, type } from '@lab/tokens';

import { useTheme } from '../internal/theme';
import { Text } from '../Text/Text';

export interface CodeInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  focusOnOpen?: boolean;
}

const LENGTH = 6;
/** Only digits, six at most. When they no longer fit, what is new replaces what was there: that is someone correcting a wrong code. */
const read = (text: string, before: string) => {
  const digits = text.replace(/\D/g, '');
  const fresh = digits.length > LENGTH && digits.startsWith(before) ? digits.slice(before.length) : digits;
  return fresh.slice(0, LENGTH);
};
const BOXES = Array.from({ length: LENGTH }, (_, i) => i);

/** The field for a one-time code: six boxes that are one real field, so the phone can suggest the code and people can paste it. It keeps only digits; when value has six, check it. Typing or pasting over a full code starts a new one. error says what to do next. */
export function CodeInput({ label, value, onChange, error, focusOnOpen }: CodeInputProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const next = Math.min(value.length, LENGTH - 1);
  return (
    <View style={styles.field}>
      <View>
        <View aria-hidden style={styles.boxes}>
          {BOXES.map((i) => {
            const strong = error ? colors.error : focused && i === next ? colors.ink : undefined;
            return (
              <View key={i} testID="code-box" style={[styles.box, { backgroundColor: colors.surfaceCard, borderColor: strong ?? colors.borderStrong }, strong ? { boxShadow: `inset 0 0 0 ${line.thin}px ${strong}` } : null]}>
                <Text variant="displayXl" tabular>{value.charAt(i)}</Text>
              </View>
            );
          })}
        </View>
        {/* The real field, over the boxes and almost clear. At 0 an iPhone would stop giving it the taps. No maxLength: it would cut a pasted "123 456". */}
        <TextInput
          accessibilityLabel={label}
          accessibilityHint={error}
          autoComplete="one-time-code"
          autoFocus={focusOnOpen}
          caretHidden
          inputMode="numeric"
          onBlur={() => setFocused(false)}
          onChangeText={(text) => onChange(read(text, value))}
          onFocus={() => setFocused(true)}
          style={styles.real}
          value={value}
        />
      </View>
      {error ? <Text variant="captionSm" tone="bad">{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: space.sm },
  boxes: { flexDirection: 'row', gap: space.sm },
  box: { flex: 1, minWidth: 0, minHeight: space.size56, alignItems: 'center', justifyContent: 'center', borderWidth: line.thin, borderRadius: radius.sm },
  real: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: 0.02, color: 'transparent', fontSize: type.titleSm.fontSize },
});
