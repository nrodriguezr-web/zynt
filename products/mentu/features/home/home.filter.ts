import { INDUSTRIES, labelOf, plain, PRICES } from '../../shared/text';
import type { Mentor } from './home.source';

export const PAGE = 30;

export interface Filters {
  help: string[];
  level: string[];
  price: number | null;
  free: boolean;
  english: boolean;
}
export interface HomeState {
  query: string;
  industry: string;
  filters: Filters;
  shown: number;
}

export const NO_FILTERS: Filters = { help: [], level: [], price: null, free: false, english: false };
export const START: HomeState = { query: '', industry: 'foryou', filters: NO_FILTERS, shown: PAGE };

export const countOn = (f: Filters) => f.help.length + f.level.length + (f.price === null ? 0 : 1) + (f.free ? 1 : 0) + (f.english ? 1 : 0);

const flip = (list: string[], item: string) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

/** Turns one option of one area on or off. Price picks one: tapping it again turns it off. */
export function toggle(f: Filters, area: string, option: string): Filters {
  if (area === 'help') return { ...f, help: flip(f.help, option) };
  if (area === 'level') return { ...f, level: flip(f.level, option) };
  if (area === 'free') return { ...f, free: !f.free };
  if (area === 'english') return { ...f, english: !f.english };
  const max = option === 'any' ? null : Number(option);
  return { ...f, price: max === f.price ? null : max };
}

const haystacks = new WeakMap<Mentor, string>();

/** Everything a search can find in a mentor, in both languages. Prepared once per mentor. */
function haystackOf(m: Mentor): string {
  const known = haystacks.get(m);
  if (known !== undefined) return known;
  const industry = INDUSTRIES.find((i) => i.id === m.industry);
  const text = [
    m.name, m.org, m.role.en, m.role.es, m.city.en, m.city.es, m.industry, industry?.en, industry?.es,
    m.level, labelOf(m.level, 'es'), ...m.helps, ...m.helps.map((h) => labelOf(h, 'es')), ...m.keywords,
  ];
  const hay = plain(text.filter(Boolean).join(' | '));
  haystacks.set(m, hay);
  return hay;
}

/** Every word of the search must be somewhere in the mentor. */
function found(m: Mentor, query: string): boolean {
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = haystackOf(m);
  return words.every((w) => hay.includes(w));
}

/** Filters add up across areas (narrow) and widen inside one area (either one). */
export function matches(m: Mentor, s: HomeState): boolean {
  const f = s.filters;
  return (
    found(m, s.query) &&
    (s.industry === 'foryou' || m.industry === s.industry) &&
    (!f.help.length || m.helps.some((h) => f.help.includes(h))) &&
    (!f.level.length || f.level.includes(m.level)) &&
    (f.price === null || m.price <= f.price) &&
    (!f.free || m.freeTomorrow) &&
    (!f.english || m.english)
  );
}

/** How many mentors an option would show, with the other areas as they are. */
export function resultsWith(mentors: Mentor[], s: HomeState, area: string, option: string): number {
  const f = s.filters;
  const alone: Filters = {
    ...f,
    ...(area === 'help' ? { help: [option] } : area === 'level' ? { level: [option] } : {}),
    ...(area === 'free' ? { free: true } : area === 'english' ? { english: true } : {}),
    ...(area === 'price' ? { price: option === 'any' ? null : Number(option) } : {}),
  };
  return mentors.filter((m) => matches(m, { ...s, filters: alone })).length;
}

export const priceText = (max: number | null, lang: 'es' | 'en') => PRICES.find((p) => p.max === max)?.[lang] ?? '';
