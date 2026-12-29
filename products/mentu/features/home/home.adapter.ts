import type { HomeData } from './home.source';

export interface HomeView {
  rows: { id: string; title: string; end: string }[];
}

/** Turns raw data into what the screen shows. Pure: same input, same output. */
export function toHomeView(data: HomeData): HomeView {
  return { rows: data.items.map((item) => ({ id: item.id, title: item.name, end: String(item.amount) })) };
}
