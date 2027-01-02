import { useRouter } from 'expo-router';
import { useEffect } from 'react';

import { AppHeader, Screen } from '@lab/kit';

import { lookAround } from '../../shared/session';
import { phoneLanguage, WORDS } from '../../shared/text';

export interface BlankScreenProps {
  title: 'tabSessions' | 'tabYou' | 'saved' | 'guidance' | 'book';
  /** It sits above the bar, so it needs no back arrow. */
  bar?: boolean;
}

/** A screen that is not built yet: only its title. */
export function BlankScreen({ title, bar }: BlankScreenProps) {
  const router = useRouter();
  const words = WORDS[phoneLanguage()];
  // A link can open this before the welcome. From here Home should not ask for it.
  useEffect(() => void (bar || lookAround()), [bar]);
  // Someone who opened this address directly has nothing to go back to.
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <Screen soft tabBar={bar} header={<AppHeader title={words[title]} onBack={bar ? undefined : back} backLabel={words.back} />}>
      {null}
    </Screen>
  );
}
