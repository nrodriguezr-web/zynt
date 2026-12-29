import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { radius, space, type } from '@lab/tokens';

import { fontFor } from '../internal/fonts';
import { useTheme } from '../internal/theme';
import { Text } from '../Text/Text';

export interface InputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  error?: string;
  suffix?: string;
  kind?: 'text' | 'amount' | 'email' | 'password';
}

/** One field with its label. kind amount is large with a number keyboard. error replaces hint and says what to do next. */
export function Input({ label, value, onChange, placeholder, hint, error, suffix, kind = 'text' }: InputProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const amount = kind === 'amount';
  const border = error ? colors.error : focused ? colors.ink : colors.borderStrong;
  return (
    <View style={styles.field}>
      <Text variant="caption">{label}</Text>
      <View style={[styles.box, amount && styles.tall, { backgroundColor: colors.surfaceCard, borderColor: border }]}>
        <TextInput
          accessibilityLabel={label}
          accessibilityHint={error ?? hint}
          autoCapitalize={kind === 'text' ? 'sentences' : 'none'}
          keyboardType={amount ? 'numeric' : kind === 'email' ? 'email-address' : 'default'}
          onBlur={() => setFocused(false)}
          onChangeText={onChange}
          onFocus={() => setFocused(true)}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          secureTextEntry={kind === 'password'}
          style={[styles.text, { color: colors.ink, fontFamily: fontFor(amount ? '600' : '400'), fontSize: amount ? 26 : type.titleSm.fontSize }]}
          value={value}
        />
        {suffix ? <Text tone="muted">{suffix}</Text> : null}
      </View>
      {error || hint ? <Text variant="captionSm" tone={error ? 'bad' : 'muted'}>{error ?? hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: space.sm },
  box: { flexDirection: 'row', alignItems: 'center', gap: space.sm, height: 48, paddingHorizontal: space.base, borderWidth: 1, borderRadius: radius.sm },
  tall: { height: 56 },
  text: { flex: 1, minWidth: 0, height: '100%' },
});
