// Sample data, all invented. In V1 this file reads from Supabase and nothing else changes.
export type Category = 'food' | 'transport' | 'coffee' | 'housing' | 'salary';

export interface Movement {
  id: string;
  date: string;
  name: string;
  category: Category;
  /** Positive is money in, negative is money out. */
  amount: number;
}

export interface HomeData {
  today: string;
  worth: number;
  worthLastMonth: number;
  savingGoal: number;
  fixedPending: number;
  movements: Movement[];
}

export function loadHome(): HomeData {
  return {
    today: '2026-12-15',
    worth: 48250000,
    worthLastMonth: 46900000,
    savingGoal: 1200000,
    fixedPending: 640000,
    movements: [
      { id: '1', date: '2026-12-15', name: 'Mercado', category: 'food', amount: -184000 },
      { id: '2', date: '2026-12-15', name: 'Café', category: 'coffee', amount: -12500 },
      { id: '3', date: '2026-12-14', name: 'Taxi', category: 'transport', amount: -23800 },
      { id: '4', date: '2026-12-05', name: 'Arriendo', category: 'housing', amount: -1900000 },
      { id: '5', date: '2026-12-01', name: 'Nómina', category: 'salary', amount: 6500000 },
      { id: '6', date: '2026-11-28', name: 'Restaurante', category: 'food', amount: -96000 },
    ],
  };
}
