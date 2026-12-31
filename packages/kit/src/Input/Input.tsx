import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { line, radius, space, type } from '@lab/tokens';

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
  focusOnOpen?: boolean;
  onSubmit?: () => void;
}

/** One field with its label. kind amount is large with a number keyboard. error replaces hint and says what to do next. kind email lets the phone fill it in. focusOnOpen opens the keyboard with the screen; onSubmit runs from the keyboard's own button, and the keyboard stays open. */
export function Input({ label, value, onChange, placeholder, hint, error, suffix, kind = 'text', focusOnOpen, onSubmit }: InputProps) {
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
          autoComplete={kind === 'email' ? 'email' : undefined}
          autoCorrect={kind === 'email' ? false : undefined}
          autoFocus={focusOnOpen}
          blurOnSubmit={onSubmit ? false : undefined}
          keyboardType={amount ? 'numeric' : kind === 'email' ? 'email-address' : 'default'}
          onBlur={() => setFocused(false)}
          onChangeText={onChange}
          onFocus={() => setFocused(true)}
          onSubmitEditing={onSubmit}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          returnKeyType={onSubmit ? 'go' : undefined}
          secureTextEntry={kind === 'password'}
          style={[styles.text, { color: colors.ink, fontFamily: fontFor(amount ? '600' : '400'), fontSize: (amount ? type.displayXl : type.titleSm).fontSize }]}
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
  box: { flexDirection: 'row', alignItems: 'center', gap: space.sm, height: space.size48, paddingHorizontal: space.base, borderWidth: line.thin, borderRadius: radius.sm },
  tall: { height: space.size56 },
  text: { flex: 1, minWidth: 0, height: '100%', outlineStyle: 'solid', outlineWidth: 0 },
});
