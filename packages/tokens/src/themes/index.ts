import { lab } from './lab';
import { plata } from './plata';
import { mentu } from './mentu';

// pnpm new-product adds one line per brand.
export const themes = {
  lab,
  plata,
  mentu,
};
export type ThemeName = keyof typeof themes;
