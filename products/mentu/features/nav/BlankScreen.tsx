import { useRouter } from 'expo-router';

import { AppHeader, Screen } from '@lab/kit';

import { phoneLanguage, WORDS } from '../../shared/text';

export interface BlankScreenProps {
  title: 'tabSessions' | 'tabYou' | 'saved' | 'guidance' | 'mentor';
  /** It sits above the bar, so it needs no back arrow. */
  bar?: boolean;
}

/** A screen that is not built yet: only its title. */
export function BlankScreen({ title, bar }: BlankScreenProps) {
  const router = useRouter();
  const words = WORDS[phoneLanguage()];
  // Someone who opened this address directly has nothing to go back to.
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <Screen soft tabBar={bar} header={<AppHeader title={words[title]} onBack={bar ? undefined : back} backLabel={words.back} />}>
      {null}
    </Screen>
  );
}
