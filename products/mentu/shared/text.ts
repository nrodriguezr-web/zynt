import type { Category, IconName } from '@lab/kit';

import raw from './text.json';

export type Lang = 'es' | 'en';
type Both = Record<Lang, string>;

export type BannerAction = 'scrollToList' | 'openGuidance' | { help: string } | { level: string };
export interface BannerText {
  tone: 'app' | Category;
  icon: IconName;
  action: BannerAction;
  title: Both;
  text: Both;
}
export interface IndustryText {
  id: string;
  icon: IconName;
  en: string;
  es: string;
}
export interface PriceText {
  max: number | null;
  en: string;
  es: string;
}

const file = raw as unknown as {
  texts: Record<Lang, Record<string, string>>;
  industries: IndustryText[];
  levels: string[];
  topics: string[];
  prices: PriceText[];
  labels: Record<string, Both>;
  banners: BannerText[];
};

export type Words = Record<string, string>;
export const WORDS = file.texts;
export const INDUSTRIES = file.industries;
export const LEVELS = file.levels;
export const TOPICS = file.topics;
export const PRICES = file.prices;
export const BANNERS = file.banners;

/** Spanish phones read Spanish. Every other phone reads English. */
export function languageOf(locale: string | undefined): Lang {
  return /^es([-_]|$)/i.test(locale ?? '') ? 'es' : 'en';
}

/** The phone's language, read without a package: Hermes and every browser know Intl. */
export function phoneLanguage(): Lang {
  try {
    return languageOf(new Intl.DateTimeFormat().resolvedOptions().locale);
  } catch {
    return 'en';
  }
}

/** say(words.countMany, { n: 3 }) fills "{n}" in a text. */
export function say(text: string, values: Record<string, string | number> = {}): string {
  return text.replace(/\{(\w+)\}/g, (hole, key: string) => String(values[key] ?? hole));
}

/** A topic or a level in the reader's language. */
export function labelOf(id: string, lang: Lang): string {
  return file.labels[id]?.[lang] ?? id;
}

/** 55000 -> "$55.000", the same in both languages, done by hand so every phone agrees. */
export function money(amount: number): string {
  return `$${String(Math.round(amount)).replace(/\B(?=(\d{3})+$)/g, '.')}`;
}

/** Lowercase, without accents or apostrophes (straight or curly), so "loreal" finds "L'Oréal". */
export function plain(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['\u2018\u2019\u02bc`]/g, '').toLowerCase();
}
