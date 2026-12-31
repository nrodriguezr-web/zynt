import { pretendAuth, type LoginSwitches } from '@zynt/blocks';
import type { Category } from '@lab/kit';

import type { Lang } from '../../shared/text';
import wall from './wall.json';

/** Someone with their initials and job, or a question when there is no mark. Never a name or a photo. */
export type WallCard = Record<Lang, string> & { mark?: string; tone?: Category };

export const loadWall = () => wall as WallCard[];

// Pretend: it lets anyone in and sends no email. Phase 3 of the login puts the real one here.
export const auth = pretendAuth();
/** Both are pretend too. Turn them off before real people use Mentu, until phases 4 and 5 make them real. */
export const switches: LoginSwitches = { google: true, device: true };
