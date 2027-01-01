import { BottomSheet, Text } from '@lab/kit';

import type { LoginUser } from './flow';
import { headOf, placeOf } from './head';
import { LoginStep } from './LoginStep';
import type { AuthPort, LoginSwitches } from './port';
import { useLogin } from './use-login';
import { LOGIN_WORDS, type LoginLang } from './words';

export interface LoginSheetProps {
  open: boolean;
  auth: AuthPort;
  switches: LoginSwitches;
  lang: LoginLang;
  /** What the login is for, like "Log in to book with Ana". */
  title: string;
  onDone: (user: LoginUser) => void;
  /** They closed it. With a user when they were already in and only left out an optional step. */
  onClose: (user: LoginUser | null) => void;
}

/** The login as a sheet, over what someone was doing. Give it a new key each time it opens, so it starts from the beginning. */
export function LoginSheet({ open, auth, switches, lang, title, onDone, onClose }: LoginSheetProps) {
  const words = LOGIN_WORDS[lang];
  const { state, send, user } = useLogin(auth, switches, onDone);
  const head = headOf(state, words);
  const close = () => {
    send({ type: 'cancelled' }); // nothing that is still loading may log them in after they left
    onClose(user);
  };
  return (
    <BottomSheet
      open={open}
      title={state.step === 'welcome' ? title : head.title}
      onClose={close}
      closeLabel={words.close}
      onBack={head.back ? () => send({ type: 'back' }) : undefined}
      backLabel={head.back}
      step={placeOf(state)}
    >
      {head.text ? <Text tone="muted">{head.text}</Text> : null}
      <LoginStep state={state} send={send} words={words} google={switches.google} leave={{ label: words.notNow, onPress: close }} />
    </BottomSheet>
  );
}
