import type { ReactNode } from 'react';

import { DriftWall } from '@lab/kit';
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
  if (!show) return children;
  return <LoginWelcome {...login} brand="Mentu" headline={headline} stage={<DriftWall cards={cards} />} onBrowse={browse} />;
}
