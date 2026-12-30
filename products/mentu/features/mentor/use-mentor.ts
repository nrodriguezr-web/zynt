import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';

import { useFlight } from '@lab/kit';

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
  // Someone who opened this address directly has nothing to go back to.
  const flight = useFlight(id, () => (router.canGoBack() ? router.back() : router.replace('/')));
  return {
    view,
    words: WORDS[lang],
    flight,
    openSaved: () => router.push('/saved' as never),
    openBook: () => router.push('/book' as never),
    openHome: () => router.replace('/'),
  };
}
