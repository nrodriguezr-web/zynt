import { lab } from './lab';
import { plata } from './plata';

// pnpm new-product adds one line per brand.
export const themes = {
  lab,
  plata,
};
export type ThemeName = keyof typeof themes;
