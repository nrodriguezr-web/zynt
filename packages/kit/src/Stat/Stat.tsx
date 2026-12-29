import { Stack } from '../Stack/Stack';
import { Text } from '../Text/Text';

export interface StatProps {
  label: string;
  value: string;
  meta?: string;
  tone?: 'ink' | 'good' | 'bad';
  size?: 'md' | 'lg';
}

/** One number with its label. size lg is the loud figure of a screen. tone good or bad colors the number. */
export function Stat({ label, value, meta, tone = 'ink', size = 'md' }: StatProps) {
  return (
    <Stack gap="xs">
      <Text variant="caption" tone="muted" lines={1}>{label}</Text>
      <Text variant={size === 'lg' ? 'displayXl' : 'titleLg'} tone={tone} tabular lines={1}>{value}</Text>
      {meta ? <Text variant="captionSm" tone="muted">{meta}</Text> : null}
    </Stack>
  );
}
