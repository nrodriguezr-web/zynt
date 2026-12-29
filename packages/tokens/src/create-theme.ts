import { colors } from './generated';

export type Scheme = 'light' | 'dark';
export type ColorName = keyof typeof colors.light;
export type Palette = Record<ColorName, string>;

/** The only colors a brand may change. Everything else is LAB. */
export type BrandColor = 'tide' | 'tideActive' | 'tideDisabled' | 'tideSoft' | 'onTide' | 'app' | 'appSoft' | 'appText' | 'appBorder';
export type Brand = Record<Scheme, Partial<Record<BrandColor, string>>>;
export type Theme = Record<Scheme, Palette>;

const paint = (scheme: Scheme, brand: Brand): Palette => {
  const p: Palette = { ...colors[scheme], ...brand[scheme] };
  return { ...p, link: p.tide, good: p.appText, goodBar: p.app };
};

export function createTheme(brand: Brand = { light: {}, dark: {} }): Theme {
  return { light: paint('light', brand), dark: paint('dark', brand) };
}
