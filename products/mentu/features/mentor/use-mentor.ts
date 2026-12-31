import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo } from 'react';

import { useFlight } from '@lab/kit';

import { lookAround, withAccount } from '../../shared/session';
import { phoneLanguage, WORDS } from '../../shared/text';
import { toMentorView } from './mentor.adapter';
import { loadMentor } from './mentor.source';

export function useMentor() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const lang = useMemo(phoneLanguage, []);
  const view = useMemo(() => {
    const data = loadMentor(id);
    return data && toMentorView(data, lang, new Date());
  }, [id, lang]);
  // A link can open a mentor before the welcome. From here Home should not ask for it.
  useEffect(lookAround, []);
  // Someone who opened this address directly has nothing to go back to.
  const flight = useFlight(id, () => (router.canGoBack() ? router.back() : router.replace('/')));
  return {
    view,
    words: WORDS[lang],
    flight,
    openSaved: () => router.push('/saved' as never),
    openBook: () => withAccount({ who: view?.firstName ?? '', then: () => router.push('/book' as never) }),
    openHome: () => router.replace('/'),
  };
}
