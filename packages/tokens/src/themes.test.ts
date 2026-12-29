import type { Palette } from './create-theme';
import { themes } from './themes';

const channel = (hex: string, i: number) => {
  const v = Number.parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const light = (hex: string) => 0.2126 * channel(hex, 0) + 0.7152 * channel(hex, 1) + 0.0722 * channel(hex, 2);
const contrast = (a: string, b: string) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);

const pairs: [keyof Palette, keyof Palette][] = [
  ['onTide', 'tide'],
  ['onTide', 'tideActive'],
  ['tide', 'page'],
  ['good', 'surfaceCard'],
  ['bad', 'surfaceCard'],
  ['muted', 'page'],
];

describe.each(Object.entries(themes))('theme %s', (_name, theme) => {
  it.each(pairs)('%s is readable on %s in light and dark', (text, floor) => {
    expect(contrast(theme.light[text], theme.light[floor])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(theme.dark[text], theme.dark[floor])).toBeGreaterThanOrEqual(4.5);
  });
});
