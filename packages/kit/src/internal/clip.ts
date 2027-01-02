import { Platform } from 'react-native';

/** Hides what sticks out while it glides. On the web, "hidden" would still let the browser scroll to a field that is on its way; "clip" does not. React Native's types do not know that word. */
export const clip = { overflow: Platform.OS === 'web' ? ('clip' as 'hidden') : 'hidden' } as const;
