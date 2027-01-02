import type { ReactNode } from 'react';

import { AuthLayout, IconButton, Row, Stack, Text } from '@lab/kit';

import type { LoginUser } from './flow';
import { headOf, placeOf } from './head';
import { LoginStep } from './LoginStep';
import type { AuthPort, LoginSwitches } from './port';
import { useLogin } from './use-login';
import { LOGIN_WORDS, type LoginLang } from './words';

export interface LoginWelcomeProps {
  auth: AuthPort;
  switches: LoginSwitches;
  lang: LoginLang;
  /** The product's name and its idea in one line, over the visual. */
  brand: string;
  headline: string;
  /** The product's visual. Decoration: it goes away when the keyboard needs the space. */
  stage: ReactNode;
  onDone: (user: LoginUser) => void;
  /** For products that let people look around first. */
  onBrowse?: () => void;
}

/** The whole-screen login: the first thing someone without an account sees. */
export function LoginWelcome({ auth, switches, lang, brand, headline, stage, onDone, onBrowse }: LoginWelcomeProps) {
  const words = LOGIN_WORDS[lang];
  const { state, send } = useLogin(auth, switches, onDone);
  const { title, text, back } = headOf(state, words);
  const leave = onBrowse && {
    label: words.browse,
    onPress: () => {
      send({ type: 'cancelled' }); // nothing that is still loading may log them in while the welcome fades
      onBrowse();
    },
  };
  return (
    <AuthLayout brand={brand} headline={headline} stage={stage} small={state.step !== 'welcome'} step={placeOf(state)}>
      {back ? <Row><IconButton icon="chevronLeft" label={back} onPress={() => send({ type: 'back' })} /></Row> : null}
      <Stack gap="sm">
        <Text variant="displayLg" heading>{title}</Text>
        {text ? <Text tone="muted">{text}</Text> : null}
      </Stack>
      <LoginStep state={state} send={send} words={words} google={switches.google} leave={leave} />
    </AuthLayout>
  );
}
