import { MENTORS, type Mentor } from '../../shared/mentors';
import type { Lang } from '../../shared/text';
import profiles from './profiles.json';
import reviews from './reviews.json';

type Both = Record<Lang, string>;

export interface Profile {
  rating: string;
  done: number;
  reviews: number;
  langs: string[];
  path: Record<Lang, string[]>;
  bio: Both;
}
export interface Review {
  author: string;
  about: Both;
  text: Both;
}
export interface MentorData {
  mentor: Mentor;
  profile: Profile;
  reviews: Review[];
  /** Their place in the sample. The sample agenda comes from it. */
  seat: number;
}

// Where the data comes from. Sample data until real mentors exist.
export function loadMentor(id: string): MentorData | null {
  const seat = MENTORS.findIndex((m) => m.id === id);
  const mentor = MENTORS[seat];
  const profile = (profiles as Record<string, Profile>)[id];
  if (!mentor || !profile) return null;
  return { mentor, profile, seat, reviews: [0, 1].flatMap((n) => reviews[(seat + n) % reviews.length] ?? []) };
}
