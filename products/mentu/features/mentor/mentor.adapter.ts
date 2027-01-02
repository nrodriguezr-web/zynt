import { money, say, WORDS, type Lang, type Words } from '../../shared/text';
import { dayName, firstFree, monthName } from './mentor.agenda';
import type { MentorData } from './mentor.source';

export interface MentorView {
  words: Words;
  name: string;
  firstName: string;
  role: string;
  org: string;
  meta: string;
  tone: MentorData['mentor']['tone'];
  rating: string;
  sessions: string;
  when: string;
  call: string;
  change: string;
  languages: string;
  reschedule: string;
  aboutTitle: string;
  bio: string;
  path: string[];
  reviewsTitle: string;
  reviews: { author: string; about: string; date: string; text: string }[];
  price: string;
  priceNote: string;
}

/** "Ana María Salazar" is Ana María. */
const firstNameOf = (name: string) => name.split(' ').slice(0, -1).join(' ') || name;

function listOf(items: string[], or: string): string {
  const last = items.at(-1) ?? '';
  return items.length > 1 ? `${items.slice(0, -1).join(', ')} ${or} ${last}` : last;
}

/** Turns a mentor, the phone's language and the time into what the profile shows. Pure. */
export function toMentorView({ mentor, profile, reviews, seat }: MentorData, lang: Lang, now: Date): MentorView {
  const words = WORDS[lang] ?? {};
  const w = (key: string, values?: Record<string, string | number>) => say(words[key] ?? '', values);
  const first = firstNameOf(mentor.name);
  const { minutes } = mentor;
  const slot = firstFree(seat, now);
  const day = slot && (slot.day === 0 ? w('today') : slot.day === 1 ? w('tomorrow') : dayName(slot.day, now, lang));
  const when = slot ? `${day} · ${slot.time}` : '';
  const language: Record<string, string> = { es: w('langEs'), en: w('langEn'), pt: w('langPt') };
  return {
    words,
    name: mentor.name,
    firstName: first,
    role: mentor.role[lang],
    org: mentor.org,
    meta: `${mentor.city[lang]} · ${w('years', { n: mentor.years })}`,
    tone: mentor.tone,
    rating: profile.rating,
    sessions: w('sessionsDone', { n: profile.done }),
    when,
    call: w('videoCall', { minutes }),
    change: w('changeSession', { minutes, when }),
    languages: `${w('callIn', { languages: listOf(profile.langs.map((l) => language[l] ?? l), w('or')) })} · ${w('bogotaTime')}`,
    reschedule: slot?.soon ? w('lateReschedule') : w('freeReschedule'),
    aboutTitle: w('about', { name: first }),
    bio: profile.bio[lang],
    path: profile.path[lang],
    reviewsTitle: `★ ${profile.rating} · ${w('reviews', { n: profile.reviews })}`,
    reviews: reviews.map((r) => ({ author: r.author, about: r.about[lang], date: monthName(now, lang), text: say(r.text[lang], { first, org: mentor.org }) })),
    price: `${money(mentor.price)} COP`,
    priceNote: `${w('minutes', { n: minutes })} · ${when}`,
  };
}
