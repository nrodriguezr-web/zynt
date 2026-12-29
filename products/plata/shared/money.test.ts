import { formatMoney } from './money';

it.each([
  [0, '$ 0'],
  [950, '$ 950'],
  [45000, '$ 45.000'],
  [5200000, '$ 5.200.000'],
  [-84000, '−$ 84.000'],
])('%d is written %s', (amount, text) => {
  expect(formatMoney(amount)).toBe(text);
});
