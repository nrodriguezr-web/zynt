import { toHomeView } from './home.adapter';

it('R1: turns each item into a row', () => {
  const view = toHomeView({ items: [{ id: '1', name: 'Uno', amount: 7 }] });
  expect(view.rows).toEqual([{ id: '1', title: 'Uno', end: '7' }]);
});

it('R2: handles no items', () => {
  expect(toHomeView({ items: [] }).rows).toEqual([]);
});
