import raw from './mentors.json';
import type { Lang } from './text';

type Both = Record<Lang, string>;

export interface Mentor {
  id: string;
  name: string;
  org: string;
  role: Both;
  city: Both;
  years: number;
  price: number;
  minutes: number;
  industry: string;
  level: string;
  helps: string[];
  tone: 'green' | 'purple' | 'blue' | 'orange' | 'red' | 'aqua';
  english: boolean;
  freeTomorrow: boolean;
  keywords: string[];
}

/** Sample mentors, until real ones exist. */
export const MENTORS = raw as Mentor[];
