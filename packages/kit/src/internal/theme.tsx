import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { themes, type Palette, type Scheme, type ThemeName } from '@lab/tokens';

interface ThemeValue {
  colors: Palette;
  scheme: Scheme;
}
const ThemeContext = createContext<ThemeValue>({ colors: themes.lab.light, scheme: 'light' });

export interface LabProviderProps {
  theme: ThemeName;
  /** Forces light or dark. Without it, the phone decides. */
  scheme?: Scheme;
  children: ReactNode;
}

export function LabProvider({ theme, scheme, children }: LabProviderProps) {
  const device = useColorScheme();
  const active: Scheme = scheme ?? (device === 'dark' ? 'dark' : 'light');
  const value = useMemo(() => ({ colors: themes[theme][active], scheme: active }), [theme, active]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** Kit only. It is not exported, so products cannot read colors. */
export const useTheme = () => useContext(ThemeContext);
