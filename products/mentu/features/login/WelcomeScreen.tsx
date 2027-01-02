import type { ReactNode } from 'react';

import { Cover, DriftWall } from '@lab/kit';
import { LoginWelcome } from '@zynt/blocks';

import { useWelcome } from './use-login';

export interface WelcomeScreenProps {
  children: ReactNode;
  /** Nobody sees what is inside without an account. */
  needsAccount?: boolean;
}

/** The welcome, until they log in or choose to look around. Then, what is inside. */
export function WelcomeScreen({ children, needsAccount = false }: WelcomeScreenProps) {
  const { show, login, headline, cards, browse } = useWelcome(needsAccount);
  const welcome = <LoginWelcome {...login} brand="Mentu" headline={headline} stage={<DriftWall cards={cards} />} onBrowse={browse} />;
  return <Cover show={show} cover={welcome}>{children}</Cover>;
}
