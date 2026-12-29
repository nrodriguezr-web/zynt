import { DMSans_400Regular, DMSans_500Medium, DMSans_600SemiBold, DMSans_700Bold } from '@expo-google-fonts/dm-sans';
import { useFonts } from 'expo-font';

const families: Record<string, string> = {
  '400': 'DMSans_400Regular',
  '500': 'DMSans_500Medium',
  '600': 'DMSans_600SemiBold',
  '700': 'DMSans_700Bold',
};
export const fontFor = (weight: string) => families[weight] ?? 'DMSans_400Regular';

/** True once LAB's fonts are ready. If they fail, the app still opens with the system font. */
export function useLabFonts(): boolean {
  const [loaded, error] = useFonts({ DMSans_400Regular, DMSans_500Medium, DMSans_600SemiBold, DMSans_700Bold });
  return loaded || error !== null;
}
