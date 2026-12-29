import { toHomeView } from './home.adapter';
import type { HomeData } from './home.source';

const data: HomeData = {
  today: '2026-12-21',
  worth: 1100,
  worthLastMonth: 1000,
  savingGoal: 200,
  fixedPending: 100,
  movements: [
    { id: 'a', date: '2026-12-01', name: 'Nómina', category: 'salary', amount: 2000 },
    { id: 'b', date: '2026-12-20', name: 'Mercado', category: 'food', amount: -700 },
    { id: 'c', date: '2026-11-30', name: 'Taxi', category: 'transport', amount: -999 },
  ],
};

it('R1: adds up this month only', () => {
  const view = toHomeView(data);
  expect(view.income).toBe('$ 2.000');
  expect(view.spent).toBe('$ 700');
});

it('R2: takes bills and savings out of what is free to spend', () => {
  expect(toHomeView(data).free).toEqual({ value: '$ 1.000', meta: '$ 100 al día por 10 días', tone: 'good' });
});

it('R3: warns when the savings goal is already touched', () => {
  expect(toHomeView({ ...data, savingGoal: 1500 }).free).toEqual({ value: '−$ 300', meta: 'Ya tocaste tu ahorro', tone: 'bad' });
});

it('R4: does not divide by zero on the last day', () => {
  expect(toHomeView({ ...data, today: '2026-12-31' }).free.meta).toBe('Hoy cierra el mes');
});

it('R5: lists the newest first and says when', () => {
  const { recent } = toHomeView(data);
  expect(recent.map((r) => [r.title, r.when])).toEqual([
    ['Mercado', 'Ayer'],
    ['Nómina', '1 dic'],
    ['Taxi', '30 nov'],
  ]);
});
