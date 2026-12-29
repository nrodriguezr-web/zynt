import { formatMoney } from '../../shared/money';
import type { Category, HomeData, Movement } from './home.source';

export type Tone = 'good' | 'bad';
export interface HomeRow {
  id: string;
  title: string;
  category: Category;
  categoryName: string;
  when: string;
  end: string;
  incoming: boolean;
}
export interface HomeView {
  worth: { value: string; change: string };
  income: string;
  spent: string;
  free: { value: string; meta: string; tone: Tone };
  recent: HomeRow[];
}

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const CATEGORY: Record<Category, string> = { food: 'Comida', transport: 'Transporte', coffee: 'Café', housing: 'Vivienda', salary: 'Ingreso' };
const DAY = 86400000;
const total = (list: Movement[]) => list.reduce((sum, m) => sum + Math.abs(m.amount), 0);

function whenText(date: string, today: string): string {
  const days = Math.round((Date.parse(today) - Date.parse(date)) / DAY);
  if (days === 0) return 'Hoy';
  if (days === 1) return 'Ayer';
  return `${Number(date.slice(8))} ${MONTHS[Number(date.slice(5, 7)) - 1]}`;
}

function daysLeft(today: string): number {
  const [year = 0, month = 0, day = 0] = today.split('-').map(Number);
  return new Date(Date.UTC(year, month, 0)).getUTCDate() - day;
}

function freeToSpend(free: number, days: number): HomeView['free'] {
  if (free < 0) return { value: formatMoney(free), meta: 'Ya tocaste tu ahorro', tone: 'bad' };
  const meta = days > 0 ? `${formatMoney(free / days)} al día por ${days} ${days === 1 ? 'día' : 'días'}` : 'Hoy cierra el mes';
  return { value: formatMoney(free), meta, tone: 'good' };
}

/** What is free to spend = income - spent - fixed bills still to pay - the savings goal. */
export function toHomeView(data: HomeData): HomeView {
  const month = data.movements.filter((m) => m.date.startsWith(data.today.slice(0, 7)));
  const income = total(month.filter((m) => m.amount > 0));
  const spent = total(month.filter((m) => m.amount < 0));
  const change = data.worth - data.worthLastMonth;
  const newest = [...data.movements].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  return {
    worth: { value: formatMoney(data.worth), change: `${change >= 0 ? '+' : ''}${formatMoney(change)} este mes` },
    income: formatMoney(income),
    spent: formatMoney(spent),
    free: freeToSpend(income - spent - data.fixedPending - data.savingGoal, daysLeft(data.today)),
    recent: newest.map((m) => ({
      id: m.id,
      title: m.name,
      category: m.category,
      categoryName: CATEGORY[m.category],
      when: whenText(m.date, data.today),
      end: formatMoney(m.amount),
      incoming: m.amount > 0,
    })),
  };
}
