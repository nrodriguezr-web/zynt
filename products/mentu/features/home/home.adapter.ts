import type { Category, FilterArea, IconName } from '@lab/kit';

import { BANNERS, INDUSTRIES, labelOf, LEVELS, money, PRICES, say, TOPICS, WORDS, type BannerAction, type Lang } from '../../shared/text';
import { countOn, matches, priceText, resultsWith, type HomeState } from './home.filter';
import type { HomeData, Mentor } from './home.source';

export interface CardView {
  id: string;
  name: string;
  role: string;
  org: string;
  meta: string;
  price: string;
  priceNote: string;
  label: string;
  tone: Category;
  tags: { label: string; matched: boolean }[];
}
export interface ChipView {
  key: string;
  area: string;
  option: string;
  text: string;
  label: string;
}
export interface BannerView {
  key: string;
  tone: 'app' | Category;
  icon: IconName;
  title: string;
  text: string;
  action: BannerAction;
}
export interface HomeView {
  words: Record<string, string>;
  title: string;
  count: string;
  cards: CardView[];
  more: string | null;
  empty: boolean;
  banners: BannerView[];
  industries: { key: string; label: string; icon: IconName }[];
  chips: ChipView[];
  filterCount: number;
  filtersLabel: string;
  areas: FilterArea[];
  apply: string;
}

function cardOf(m: Mentor, s: HomeState, lang: Lang, words: Record<string, string>): CardView {
  const price = money(m.price);
  const minutes = say(words.minutes ?? '', { n: m.minutes });
  const city = m.city[lang];
  const order = [...m.helps].sort((a, b) => Number(s.filters.help.includes(b)) - Number(s.filters.help.includes(a)));
  const matched = order.filter((h) => s.filters.help.includes(h)).length;
  return {
    id: m.id,
    name: m.name,
    role: m.role[lang],
    org: m.org,
    meta: `${city} · ${say(words.years ?? '', { n: m.years })}`,
    price,
    priceNote: s.filters.free ? `${minutes} · ${words.freeTomorrow ?? ''}` : minutes,
    label: say(words.cardLabel ?? '', { name: m.name, role: m.role[lang], company: m.org, city, price, minutes: m.minutes }),
    tone: m.tone,
    tags: order.slice(0, Math.max(2, matched)).map((h) => ({ label: labelOf(h, lang), matched: s.filters.help.includes(h) })),
  };
}

function chipsOf(s: HomeState, lang: Lang, words: Record<string, string>): ChipView[] {
  const f = s.filters;
  const chip = (area: string, option: string, text: string): ChipView => ({ key: `${area}:${option}`, area, option, text, label: say(words.removeFilter ?? '', { filter: text }) });
  return [
    ...f.help.map((h) => chip('help', h, labelOf(h, lang))),
    ...f.level.map((l) => chip('level', l, labelOf(l, lang))),
    ...(f.price === null ? [] : [chip('price', String(f.price), priceText(f.price, lang))]),
    ...(f.free ? [chip('free', 'free', words.freeTomorrow ?? '')] : []),
    ...(f.english ? [chip('english', 'english', words.speaksEnglish ?? '')] : []),
  ];
}

function areasOf(mentors: Mentor[], s: HomeState, lang: Lang, words: Record<string, string>): FilterArea[] {
  const f = s.filters;
  const option = (area: string, key: string, label: string, checked: boolean) => ({ key, label, checked, count: resultsWith(mentors, s, area, key) });
  return [
    { key: 'help', label: words.areaHelp ?? '', count: f.help.length, options: TOPICS.map((t) => option('help', t, labelOf(t, lang), f.help.includes(t))) },
    { key: 'level', label: words.areaLevel ?? '', count: f.level.length, options: LEVELS.map((l) => option('level', l, labelOf(l, lang), f.level.includes(l))) },
    { key: 'price', label: words.areaPrice ?? '', count: f.price === null ? 0 : 1, pickOne: true, options: PRICES.map((p) => option('price', p.max === null ? 'any' : String(p.max), p[lang], p.max === f.price)) },
    { key: 'free', label: words.areaAvailability ?? '', count: f.free ? 1 : 0, options: [option('free', 'free', words.freeTomorrow ?? '', f.free)] },
    { key: 'english', label: words.areaLanguage ?? '', count: f.english ? 1 : 0, options: [option('english', 'english', words.speaksEnglish ?? '', f.english)] },
  ]
    .map((a) => ({ ...a, options: a.options.filter((o) => o.checked || o.count > 0) }))
    .filter((a) => a.options.length);
}

/** Turns the mentors, what the person typed and picked, and the phone's language into what Home shows. Pure. */
export function toHomeView(data: HomeData, s: HomeState, lang: Lang): HomeView {
  const words = WORDS[lang] ?? {};
  const found = data.mentors.filter((m) => matches(m, s));
  const n = found.length;
  const industry = INDUSTRIES.find((i) => i.id === s.industry);
  const industryName = industry ? (lang === 'es' ? industry.es.toLowerCase() : industry.en) : '';
  const query = s.query.trim();
  const title = query
    ? say(words.titleSearch ?? '', { query })
    : s.industry === 'foryou' ? words.titleForYou ?? '' : say(words.titleIndustry ?? '', { industry: industryName });
  const filterCount = countOn(s.filters);
  const left = n - s.shown;
  return {
    words,
    title,
    count: n === 1 ? words.countOne ?? '' : say(words.countMany ?? '', { n }),
    cards: found.slice(0, s.shown).map((m) => cardOf(m, s, lang, words)),
    more: left > 0 ? say(words.showMore ?? '', { n: left }) : null,
    empty: n === 0,
    banners: query || filterCount ? [] : BANNERS.map((b, i) => ({ key: `banner-${i}`, tone: b.tone, icon: b.icon, title: b.title[lang], text: b.text[lang], action: b.action })),
    industries: INDUSTRIES.map((i) => ({ key: i.id, label: i[lang], icon: i.icon })),
    chips: chipsOf(s, lang, words),
    filterCount,
    filtersLabel: filterCount ? say(words.filtersOn ?? '', { n: filterCount }) : words.filtersNone ?? '',
    areas: areasOf(data.mentors, s, lang, words),
    apply: n === 1 ? words.showOne ?? '' : say(words.showMany ?? '', { n }),
  };
}
