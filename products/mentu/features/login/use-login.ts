import type { LoginUser } from '@zynt/blocks';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';

import { closeSheet, logIn, lookAround, useSession } from '../../shared/session';
import { phoneLanguage } from '../../shared/text';
import { toSheetTitle, toWelcomeView } from './login.adapter';
import { auth, loadWall, switches } from './login.source';

/** needsAccount is for a screen nobody can see without one: looking around takes them to Home instead. */
export function useWelcome(needsAccount: boolean) {
  const router = useRouter();
  const { user, looking } = useSession();
  const lang = useMemo(phoneLanguage, []);
  const view = useMemo(() => toWelcomeView(loadWall(), lang), [lang]);
  return {
    ...view,
    show: !user && (needsAccount || !looking),
    login: { auth, switches, lang, onDone: logIn },
    browse: () => {
      lookAround();
      if (needsAccount) router.replace('/');
    },
  };
}

export function useBookSheet() {
  const { sheet } = useSession();
  const lang = useMemo(phoneLanguage, []);
  if (!sheet) return null;
  return {
    id: sheet.id,
    open: sheet.open,
    title: toSheetTitle(sheet.who, lang),
    login: { auth, switches, lang },
    onDone: (user: LoginUser) => {
      logIn(user);
      closeSheet();
      sheet.then();
    },
    onClose: (user: LoginUser | null) => {
      if (user) logIn(user);
      closeSheet();
    },
  };
}
