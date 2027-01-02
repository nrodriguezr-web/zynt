import type { DriftCard } from '@lab/kit';

import { say, WORDS, type Lang } from '../../shared/text';
import type { WallCard } from './login.source';

/** What Mentu puts over the shared login, in the reader's language. Pure. */
export function toWelcomeView(wall: WallCard[], lang: Lang): { headline: string; cards: DriftCard[] } {
  return {
    headline: WORDS[lang].loginHeadline ?? '',
    cards: wall.map((card) => ({ text: card[lang], mark: card.mark, tone: card.tone })),
  };
}

/** The title of the sheet: who they want to book with. */
export const toSheetTitle = (who: string, lang: Lang) => say(WORDS[lang].loginToBook ?? '', { name: who });
